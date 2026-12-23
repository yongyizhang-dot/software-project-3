import { newId } from "./uuid.js";
import { PLUGINS } from "./plugins.js";
import { resolveEducation } from "./education.js";

// 计分引擎：输入答卷与量表配置，输出计分结果对象（Score）。
// 设计要点：
//   1. 纯函数：同一答卷 + 同一配置版本，结果稳定可复算；
//   2. 逐条留痕：detail 记录每个条目的原始值、状态、得分与规则；
//   3. 声明式规则：sum / mean / band / formula；formula 只允许白名单插件；
//   4. "不适用(na)"与"跳过(skipped)"都不计分，且不计入可评条目数。

function numOrNull(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function pickOption(item, value) {
  const options = item.options || [];
  // 1) 按 label 精确匹配
  let idx = options.findIndex(function (o) { return o.label === value; });
  if (idx >= 0) return { option: options[idx], index: idx, matchedBy: "label" };
  // 2) 按分值匹配
  const n = Number(value);
  if (Number.isFinite(n)) {
    idx = options.findIndex(function (o) { return o.score === n; });
    if (idx >= 0) return { option: options[idx], index: idx, matchedBy: "score" };
    // 3) 按 0 基下标匹配
    if (Number.isInteger(n) && n >= 0 && n < options.length) {
      return { option: options[n], index: n, matchedBy: "index" };
    }
  }
  return null;
}

function resolveItemScore(item, answer) {
  const state = answer && answer.state ? answer.state : "unanswered";
  const value = answer ? answer.value : null;
  const result = { raw: value, state: state, score: null };
  if (state !== "answered") return result;
  if (item.scored === false) { result.score = null; return result; }

  const mode = item.score_mode || (item.options && item.options.length ? "option" : "value");
  if (mode === "option") {
    const picked = pickOption(item, value);
    if (!picked) { result.invalid = true; return result; }
    let score = picked.option.score;
    if (item.reverse) {
      const scores = item.options.map(function (o) { return o.score; });
      const max = Math.max.apply(null, scores);
      const min = Math.min.apply(null, scores);
      score = max + min - score;
    }
    result.score = score;
    result.option = picked.option.label;
    return result;
  }
  if (mode === "value") {
    const n = numOrNull(value);
    if (n === null) { result.invalid = true; return result; }
    result.score = n;
    return result;
  }
  // mode none：只提供原始值给 band/formula 使用
  result.score = null;
  return result;
}

function bandScore(value, bands) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return null;
  const v = Number(value);
  for (let i = 0; i < bands.length; i++) {
    const b = bands[i];
    if (b.max === null || v <= b.max) return b.score;
  }
  return null;
}

function scoreWithSchema(response, schema, subject) {
  const answers = {};
  (response && Array.isArray(response.answers) ? response.answers : []).forEach(function (a) {
    if (a && a.item_id) answers[a.item_id] = a;
  });

  const itemMap = {};
  schema.items.forEach(function (item) { itemMap[item.item_id] = item; });

  const itemResults = {};
  const detail = [];
  let answered = 0;
  let na = 0;
  let skipped = 0;

  schema.items.forEach(function (item) {
    const res = resolveItemScore(item, answers[item.item_id]);
    itemResults[item.item_id] = res;
    if (res.state === "answered") answered++;
    else if (res.state === "na") na++;
    else if (res.state === "skipped") skipped++;
    detail.push({
      item_id: item.item_id,
      raw: res.raw === undefined ? null : res.raw,
      state: res.state,
      score: res.score,
      rule_id: "item"
    });
  });

  function refValue(ref) {
    if (Object.prototype.hasOwnProperty.call(itemResults, ref)) {
      const r = itemResults[ref];
      return { kind: "item", raw: r.raw, score: r.score, state: r.state };
    }
    if (Object.prototype.hasOwnProperty.call(ruleValues, ref)) {
      return { kind: "rule", value: ruleValues[ref] };
    }
    return null;
  }

  function refRaw(ref) {
    const r = refValue(ref);
    if (!r) return null;
    if (r.kind === "item") {
      if (r.state !== "answered") return null;
      const item = itemMap[ref];
      if (item && item.options && item.options.length) return r.score;
      return r.raw;
    }
    return r.value;
  }

  function refScored(ref) {
    const r = refValue(ref);
    if (!r) return null;
    if (r.kind === "item") return r.state === "answered" ? r.score : null;
    return r.value;
  }

  const ruleValues = {};
  const rules = schema.scoring.rules || [];
  rules.forEach(function (rule) {
    let value = null;
    if (rule.type === "sum") {
      let acc = 0;
      rule.inputs.forEach(function (ref) {
        const v = refScored(ref);
        if (v !== null && Number.isFinite(v)) acc += v;
      });
      value = acc;
    } else if (rule.type === "mean") {
      const vals = rule.inputs.map(refScored).filter(function (v) { return v !== null && Number.isFinite(v); });
      value = vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null;
    } else if (rule.type === "band") {
      value = bandScore(refRaw(rule.input), rule.bands);
    } else if (rule.type === "product") {
      const pa = refScored(rule.inputs[0]);
      const pb = refScored(rule.inputs[1]);
      value = (pa === null || pb === null) ? null : pa * pb;
    } else if (rule.type === "formula") {
      const args = {};
      rule.inputs.forEach(function (ref) { args[ref] = refRaw(ref); });
      const fn = PLUGINS[rule.fn];
      value = fn ? fn(args) : null;
    }
    ruleValues[rule.rule_id] = value;
    detail.push({ rule_id: rule.rule_id, type: rule.type, value: value, state: value === null ? "not_computable" : "computed" });
  });

  const metrics = (schema.scoring.metrics || []).map(function (m) {
    return {
      key: m.key,
      label: m.label || m.key,
      value: ruleValues[m.rule_id] === undefined ? null : ruleValues[m.rule_id],
      unit: m.unit || "",
      primary: !!m.primary
    };
  });

  const primaryMetric = metrics.find(function (m) { return m.primary; }) || metrics[0] || null;
  const grade = buildGrade(schema, subject, metrics, primaryMetric, na);

  return {
    score_uuid: newId(),
    response_uuid: response && response.response_uuid ? response.response_uuid : null,
    case_key: response && response.case_key ? response.case_key : null,
    form_id: schema.form_id,
    form_version: schema.version,
    scoring_version: schema.scoring && schema.scoring.version ? schema.scoring.version : schema.version,
    inputs: response && response.response_uuid ? [response.response_uuid] : [],
    metrics: metrics,
    grade: grade,
    detail: detail,
    na_count: na,
    skipped_count: skipped,
    evaluable_count: answered,
    computed_at: new Date().toISOString()
  };
}

function buildGrade(schema, subject, metrics, primaryMetric, naCount) {
  const cutoff = schema.scoring && schema.scoring.cutoff;
  if (!cutoff) return null;
  if (!primaryMetric || primaryMetric.value === null) {
    return { text: "指标无法计算，未给出参考分级", abnormal: null, rule_id: null };
  }
  const total = primaryMetric.value;
  const edu = resolveEducation(subject);
  let band = null;

  if (!cutoff.by || cutoff.by === "total") {
    band = (cutoff.bands || []).find(function (b) {
      const minOk = b.min === null || b.min === undefined || total >= b.min;
      const maxOk = b.max === null || b.max === undefined || total <= b.max;
      return minOk && maxOk;
    }) || null;
  } else if (cutoff.by === "age_years") {
    const age = subject && subject.age_years !== undefined ? subject.age_years : (subject ? subject.age : null);
    if (age === null || age === undefined) {
      return { text: "缺少年龄信息，未给出参考分级", abnormal: null, rule_id: null, education: edu };
    }
    band = (cutoff.bands || []).find(function (b) {
      const minOk = b.min === null || b.min === undefined || age >= b.min;
      const maxOk = b.max === null || b.max === undefined || age <= b.max;
      return minOk && maxOk;
    }) || null;
  } else if (cutoff.by === "edu_level") {
    if (!edu.level) {
      return { text: "缺少教育程度信息，未给出参考分级", abnormal: null, rule_id: null, education: edu };
    }
    band = (cutoff.bands || []).find(function (b) {
      return b.level === edu.level || (Array.isArray(b.levels) && b.levels.indexOf(edu.level) >= 0);
    }) || null;
  } else {
    if (edu.years === null || edu.years === undefined) {
      return { text: "缺少教育年限信息，未给出参考分级", abnormal: null, rule_id: null, education: edu };
    }
    band = (cutoff.bands || []).find(function (b) {
      const minOk = b.min === null || b.min === undefined || edu.years >= b.min;
      const maxOk = b.max === null || b.max === undefined || edu.years <= b.max;
      return minOk && maxOk;
    }) || null;
  }

  if (!band) {
    return { text: "该教育分层不在分档表内，未给出参考分级", abnormal: null, rule_id: null, education: edu };
  }

  const result = { rule_id: schema.form_id + ".cutoff", education: edu, band_label: band.label || null };
  if (band.node !== undefined && band.node !== null) {
    const rule = band.rule || "le";
    const abnormal = rule === "le" ? total <= band.node : total >= band.node;
    result.node = band.node;
    result.abnormal = abnormal;
    result.text = (band.label ? band.label + "：" : "") + "参考节点 " + band.node +
      (rule === "le" ? "（≤" : "（≥") + band.node + " 提示异常），当前 " + total + " 分，" +
      (abnormal ? "提示异常" : "未提示异常");
  } else {
    result.abnormal = null;
    result.text = band.ref || "";
  }
  if (naCount > 0 && cutoff.when_na === "reference_only") {
    result.caveat = "存在不适用(NA)条目，参考分级仅供参考";
  }
  return result;
}

export function scoreResponse(response, schema, subject) {
  return scoreWithSchema(response, schema, subject || {});
}

// 多卷计分（CDR：知情者卷 + 患者卷 + 医生评分卷）
// 以 form_id 匹配计分卷；若同 form_id 多份，取 updated_at 最新的一份，
// 但 inputs 记录本次参与的全部答卷 uuid，满足 AC-3 的可追溯要求。
export function scoreCase(responses, schema, subject) {
  const list = Array.isArray(responses) ? responses : [responses];
  const matched = list.filter(function (r) { return r && r.form_id === schema.form_id; });
  if (matched.length === 0) {
    throw new Error("scoreCase: 没有与 form_id=" + schema.form_id + " 匹配的答卷");
  }
  let target = matched[0];
  matched.forEach(function (r) {
    const a = r.updated_at || "";
    const b = target.updated_at || "";
    if (a > b) target = r;
  });
  const score = scoreWithSchema(target, schema, subject || {});
  score.inputs = list.map(function (r) { return r && r.response_uuid; }).filter(Boolean);
  score.case_key = target.case_key || (target.subject_uuid ? target.subject_uuid + ":" + schema.form_id : null);
  return score;
}