import { PLUGINS } from "./plugins.js";

// 配置校验：对应《数据与接口约定》错误码 E3「计分规则缺失或配置不合法」
// 返回错误数组，空数组表示通过。

const RULE_TYPES = ["sum", "mean", "band", "product", "formula"];
const MODES = ["sum", "composite", "cdr_global", "none"];
const ITEM_TYPES = ["single", "number", "time", "image", "timer", "text_note"];
const CUTOFF_BY = ["education_years", "edu_level", "age_years", "total"];

export function validateSchema(schema) {
  const errors = [];
  function err(code, path, message) {
    errors.push({ code: code, path: path, message: message });
  }

  if (!schema || typeof schema !== "object") {
    err("E3", "$", "配置必须是对象");
    return errors;
  }
  if (!schema.form_id || typeof schema.form_id !== "string") err("E3", "$.form_id", "缺少 form_id");
  if (typeof schema.version !== "number") err("E3", "$.version", "缺少数字型 version");
  if (schema.respondent_type && !["self", "informant", "clinician", "dual"].includes(schema.respondent_type)) {
    err("E3", "$.respondent_type", "respondent_type 只能是 self / informant / clinician / dual");
  }

  const items = Array.isArray(schema.items) ? schema.items : null;
  if (!items || items.length === 0) {
    err("E3", "$.items", "items 必须是非空数组");
    return errors;
  }

  const itemIds = new Set();
  items.forEach(function (item, i) {
    const p = "$.items[" + i + "]";
    if (!item || typeof item !== "object") { err("E3", p, "条目必须是对象"); return; }
    if (!item.item_id || typeof item.item_id !== "string") err("E3", p + ".item_id", "缺少 item_id");
    else if (itemIds.has(item.item_id)) err("E3", p + ".item_id", "item_id 重复：" + item.item_id);
    else itemIds.add(item.item_id);
    if (!ITEM_TYPES.includes(item.type)) err("E3", p + ".type", "不支持的控件类型：" + String(item.type));
    if (typeof item.text !== "string" || item.text.length === 0) err("E3", p + ".text", "缺少题干 text");
    if (item.options !== undefined) {
      if (!Array.isArray(item.options) || item.options.length === 0) err("E3", p + ".options", "options 必须是非空数组");
      else {
        item.options.forEach(function (opt, j) {
          if (!opt || typeof opt.label !== "string") err("E3", p + ".options[" + j + "].label", "选项缺少 label");
          if (typeof opt.score !== "number" || !Number.isFinite(opt.score)) err("E3", p + ".options[" + j + "].score", "选项 score 必须是数字");
        });
      }
    }
    if (item.score_mode !== undefined && !["option", "value", "none"].includes(item.score_mode)) {
      err("E3", p + ".score_mode", "score_mode 只能是 option / value / none");
    }
    if (item.reverse !== undefined && typeof item.reverse !== "boolean") err("E3", p + ".reverse", "reverse 必须是布尔值");
    if (item.allow_na !== undefined && typeof item.allow_na !== "boolean") err("E3", p + ".allow_na", "allow_na 必须是布尔值");
    if (item.timer_seconds !== undefined && (typeof item.timer_seconds !== "number" || item.timer_seconds <= 0)) {
      err("E3", p + ".timer_seconds", "timer_seconds 必须是正数");
    }
  });

  const scoring = schema.scoring;
  if (!scoring || typeof scoring !== "object") {
    err("E3", "$.scoring", "缺少 scoring");
    return errors;
  }
  const mode = scoring.mode === undefined ? "sum" : scoring.mode;
  if (!MODES.includes(mode)) err("E3", "$.scoring.mode", "不支持的计分方式：" + String(mode));

  const known = new Set(itemIds);
  const rules = Array.isArray(scoring.rules) ? scoring.rules : [];
  if (mode !== "none" && rules.length === 0) err("E3", "$.scoring.rules", "非 none 模式至少要有一条计分规则");

  rules.forEach(function (rule, i) {
    const p = "$.scoring.rules[" + i + "]";
    if (!rule || typeof rule !== "object") { err("E3", p, "规则必须是对象"); return; }
    if (!rule.rule_id || typeof rule.rule_id !== "string") err("E3", p + ".rule_id", "缺少 rule_id");
    else if (known.has(rule.rule_id)) err("E3", p + ".rule_id", "rule_id 与已有标识重复：" + rule.rule_id);
    if (!RULE_TYPES.includes(rule.type)) { err("E3", p + ".type", "不支持的规则类型：" + String(rule.type)); return; }

    const refs = [];
    if (rule.type === "sum" || rule.type === "mean") {
      if (!Array.isArray(rule.inputs) || rule.inputs.length === 0) err("E3", p + ".inputs", "sum/mean 需要非空 inputs");
      else rule.inputs.forEach(function (r, j) {
        if (typeof r !== "string") err("E3", p + ".inputs[" + j + "]", "输入必须是字符串引用");
        else if (!known.has(r)) err("E3", p + ".inputs[" + j + "]", "引用了不存在的条目或规则：" + r);
        refs.push(r);
      });
    }
    if (rule.type === "band") {
      if (!rule.input || typeof rule.input !== "string") err("E3", p + ".input", "band 需要 input 引用");
      else if (!known.has(rule.input)) err("E3", p + ".input", "引用了不存在的条目或规则：" + rule.input);
      if (!Array.isArray(rule.bands) || rule.bands.length === 0) err("E3", p + ".bands", "band 需要非空 bands");
      else {
        rule.bands.forEach(function (b, j) {
          if (!b || typeof b.score !== "number") err("E3", p + ".bands[" + j + "].score", "band 缺少数字 score");
          if (b.max !== null && typeof b.max !== "number") err("E3", p + ".bands[" + j + "].max", "band.max 必须是数字或 null");
        });
        const last = rule.bands[rule.bands.length - 1];
        if (last.max !== null) err("E3", p + ".bands", "最后一档 max 必须为 null（无上界）");
      }
    }
    if (rule.type === "product") {
      if (!Array.isArray(rule.inputs) || rule.inputs.length !== 2) err("E3", p + ".inputs", "product 需要恰好 2 个 inputs");
      else rule.inputs.forEach(function (r, j) {
        if (typeof r !== "string" || !known.has(r)) err("E3", p + ".inputs[" + j + "]", "引用了不存在的条目或规则：" + r);
      });
    }
    if (rule.type === "formula") {
      if (!rule.fn || typeof rule.fn !== "string") err("E3", p + ".fn", "formula 需要 fn 名称");
      else if (!PLUGINS[rule.fn]) err("E3", p + ".fn", "未注册的插件函数：" + rule.fn);
      if (!Array.isArray(rule.inputs) || rule.inputs.length === 0) err("E3", p + ".inputs", "formula 需要非空 inputs");
      else rule.inputs.forEach(function (r, j) {
        if (typeof r !== "string") err("E3", p + ".inputs[" + j + "]", "输入必须是字符串引用");
        else if (!known.has(r)) err("E3", p + ".inputs[" + j + "]", "引用了不存在的条目或规则：" + r);
        else refs.push(r);
      });
      const conflict = rule.inputs.filter(function (r) { return itemIds.has(r); });
      if (conflict.length === 0) err("E3", p + ".inputs", "formula 的输入应引用条目（拿原始值）");
    }

    if (rule.rule_id && typeof rule.rule_id === "string") known.add(rule.rule_id);
  });

  const metrics = Array.isArray(scoring.metrics) ? scoring.metrics : [];
  if (mode !== "none") {
    if (metrics.length === 0) err("E3", "$.scoring.metrics", "非 none 模式至少要有一个 metrics");
    metrics.forEach(function (m, i) {
      const p = "$.scoring.metrics[" + i + "]";
      if (!m || !m.key) err("E3", p + ".key", "metrics 缺少 key");
      if (!m || !m.rule_id) err("E3", p + ".rule_id", "metrics 缺少 rule_id");
      else if (!rules.some(function (r) { return r.rule_id === m.rule_id; })) {
        err("E3", p + ".rule_id", "metrics 引用了未定义的规则：" + m.rule_id);
      }
    });
    const primary = metrics.filter(function (m) { return m.primary; });
    if (primary.length > 1) err("E3", "$.scoring.metrics", "最多只能有一个 primary 指标");
  }

  const cutoff = scoring.cutoff;
  if (cutoff) {
    if (cutoff.metric && !metrics.some(function (m) { return m.key === cutoff.metric; })) {
      err("E3", "$.scoring.cutoff.metric", "cutoff 引用了不存在的指标：" + cutoff.metric);
    }
    if (cutoff.by && !CUTOFF_BY.includes(cutoff.by)) err("E3", "$.scoring.cutoff.by", "cutoff.by 只能是 education_years 或 edu_level");
    if (!Array.isArray(cutoff.bands) || cutoff.bands.length === 0) err("E3", "$.scoring.cutoff.bands", "cutoff 需要非空 bands");
    else cutoff.bands.forEach(function (b, i) {
      const p = "$.scoring.cutoff.bands[" + i + "]";
      if (!b || typeof b !== "object") { err("E3", p, "分档必须是对象"); return; }
      if (b.node !== undefined && typeof b.node !== "number") err("E3", p + ".node", "node 必须是数字");
      if (b.node === undefined && !b.ref) err("E3", p, "分档需要 node（节点）或 ref（分级文本）");
      if (b.rule !== undefined && !["le", "ge"].includes(b.rule)) err("E3", p + ".rule", "分档 rule 只能是 le 或 ge");

    });
  }

  return errors;
}
