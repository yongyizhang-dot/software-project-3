// 计分服务门面：前端（uni-app / 浏览器）与 Node 均可直接使用。
// 完全不依赖 Node 内置模块；量表配置由 schemas.js 内联提供。
import { scoreResponse, scoreCase, validateSchema, newId } from "../src/index.js";
import { SCHEMAS } from "./schemas.js";

export { SCHEMAS, scoreResponse, scoreCase, validateSchema, newId };

// 创建计分器：可传入自定义配置集合（默认使用内置 8 份配置）
export function createScoring(options) {
  const opts = options || {};
  const source = opts.schemas || SCHEMAS;
  const registry = {};
  Object.keys(source).forEach(function (key) {
    const schema = source[key];
    if (schema && schema.form_id) registry[schema.form_id] = schema;
  });

  function getSchema(formId) {
    const schema = registry[formId];
    if (!schema) throw new Error("未注册的量表配置：" + formId);
    return schema;
  }

  return {
    listForms: function () {
      return Object.keys(registry).map(function (id) {
        const s = registry[id];
        return { form_id: id, name: s.name, version: s.version, respondent_type: s.respondent_type, items: s.items.length };
      });
    },
    getSchema: getSchema,
    // 单卷计分：SCD / MMSE / MoCA-B / FAQ / PSQI
    score: function (formId, response, subject) {
      return scoreResponse(response, getSchema(formId), subject || {});
    },
    // 多卷计分：CDR（知情者卷 + 患者卷 + 医生评分卷）
    scoreCase: function (formId, responses, subject) {
      return scoreCase(responses, getSchema(formId), subject || {});
    },
    validateAll: function () {
      return Object.keys(registry).map(function (id) {
        return { form_id: id, errors: validateSchema(registry[id]) };
      });
    },
    // 校验一份答卷是否可提交（必填未答 = 拦截；NA 只在 allow_na 条目允许）
    checkResponse: function (formId, response) {
      const schema = getSchema(formId);
      const answers = {};
      (response && Array.isArray(response.answers) ? response.answers : []).forEach(function (a) {
        if (a && a.item_id) answers[a.item_id] = a;
      });
      const missing = [];
      const invalidNa = [];
      schema.items.forEach(function (item) {
        const ans = answers[item.item_id];
        const state = ans && ans.state ? ans.state : "unanswered";
        if (state === "na" && !item.allow_na) invalidNa.push(item.item_id);
        if (item.required && state !== "answered" && state !== "na") missing.push(item.item_id);
        else if (state === "na" && !item.allow_na) {
          // 已记入 invalidNa
        }
      });
      return { ok: missing.length === 0 && invalidNa.length === 0, missing: missing, invalid_na: invalidNa };
    }
  };
}

// 把计分结果转换为可落库的一行（对应 integration/sql/scores.sql 的 scores 表）
export function toScoreRow(score, subjectUuid) {
  return {
    score_uuid: score.score_uuid,
    case_key: score.case_key,
    subject_uuid: subjectUuid || null,
    form_id: score.form_id,
    form_version: score.form_version,
    scoring_version: score.scoring_version,
    inputs_json: JSON.stringify(score.inputs || []),
    metrics_json: JSON.stringify(score.metrics || []),
    grade_json: JSON.stringify(score.grade || null),
    detail_json: JSON.stringify(score.detail || []),
    na_count: score.na_count || 0,
    skipped_count: score.skipped_count || 0,
    evaluable_count: score.evaluable_count || 0,
    computed_at: score.computed_at
  };
}

// 后端 MySQL score 表映射（对接后端 Score 模型：v0.2 原有字段 + v0.3 增量）
// 对应《后端/Score.java》与《后端/init_database.sql》的 score 表。
export function toBackendScore(score) {
  const metrics = score.metrics || [];
  const primary = metrics.find(function (m) { return m.primary; }) || metrics[0] || null;
  return {
    // —— v0.2 原有字段（后端 Score 模型 / MySQL score 表）——
    uuid: score.score_uuid,
    responseUuid: score.response_uuid || null,
    totalScore: primary && primary.value !== null && primary.value !== undefined ? primary.value : null,
    resultLevel: score.grade && score.grade.text ? score.grade.text : null,
    itemScores: JSON.stringify(score.detail || []),
    scoringVersion: String(score.scoring_version),
    calculateTime: score.computed_at || null,
    // —— v0.3 增量（后端 score 表升级后落库）——
    caseKey: score.case_key || null,
    formId: score.form_id,
    formVersion: score.form_version,
    metricsJson: JSON.stringify(score.metrics || []),
    gradeJson: JSON.stringify(score.grade || null),
    detailJson: JSON.stringify(score.detail || []),
    naCount: score.na_count || 0,
    skippedCount: score.skipped_count || 0,
    evaluableCount: score.evaluable_count || 0
  };
}

export { historyKey, appendScore, scoresOf, latestScore, needsRescore, versionTrail, rescoreResponse } from "./history.js";
