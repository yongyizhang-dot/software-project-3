// 计分历史（append-only）：同一份答卷/病例保留多个 scoring_version 的结果，可追溯、可重算。
// 与前端"重算即替换"的本地存储不同：这里提供的是"历史留痕"能力，供后端 scores 表/审计使用。
import { scoreResponse } from "../src/index.js";

// 历史分组键：CDR 用 case_key；单卷用 response_uuid；都没有则退回 inputs
export function historyKey(score) {
  if (score.case_key) return String(score.case_key);
  if (score.response_uuid) return String(score.response_uuid);
  if (Array.isArray(score.inputs) && score.inputs.length) return score.inputs.join("|");
  return String(score.score_uuid);
}

// 追加一条计分结果（不覆盖旧记录）
export function appendScore(records, score) {
  return (records || []).concat([score]);
}

// 某个分组键下的全部历史，按 scoring_version 升序（同版本按计算时间）
export function scoresOf(records, key) {
  return (records || []).filter(function (s) { return historyKey(s) === key; })
    .slice()
    .sort(function (a, b) {
      const av = Number(a.scoring_version), bv = Number(b.scoring_version);
      if (av !== bv) return av - bv;
      return String(a.computed_at || "").localeCompare(String(b.computed_at || ""));
    });
}

export function latestScore(records, key) {
  const list = scoresOf(records, key);
  return list.length ? list[list.length - 1] : null;
}

// 现有分数是否是用旧规则版本算的（需要重算）
export function needsRescore(score, schema) {
  const sv = schema && schema.scoring && schema.scoring.version !== undefined ? schema.scoring.version : (schema ? schema.version : null);
  return String(score.scoring_version) !== String(sv);
}

// 版本轨迹（给审计/展示用）
export function versionTrail(records, key) {
  return scoresOf(records, key).map(function (s) {
    const m = (s.metrics || []).find(function (x) { return x.primary; }) || (s.metrics || [])[0];
    return {
      scoring_version: s.scoring_version,
      score_uuid: s.score_uuid,
      value: m ? m.value : null,
      grade: s.grade ? s.grade.text : null,
      computed_at: s.computed_at || null
    };
  });
}

// 用当前配置重算一份答卷：旧记录保留，新结果追加（新的 scoring_version）
export function rescoreResponse(records, response, schema, subject) {
  const score = scoreResponse(response, schema, subject || {});
  return { score: score, records: appendScore(records, score) };
}
