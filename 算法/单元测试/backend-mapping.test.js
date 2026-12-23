import { test } from "node:test";
import assert from "node:assert/strict";
import { toBackendScore, toScoreRow, createScoring, SCHEMAS } from "../integration/index.js";
import { loadSchema, buildResponse, mmseAll, score } from "./helpers.js";

test("toBackendScore：覆盖后端 Score 模型字段（v0.2 原有 + v0.3 增量）", function () {
  const schema = loadSchema("mmse");
  const resp = buildResponse(schema, mmseAll("正确", 23));
  resp.response_uuid = "resp-mmse-1";
  const s = score(schema, mmseAll("正确", 23), { edu_years: 9 });
  s.response_uuid = "resp-mmse-1";
  const row = toBackendScore(s);
  // v0.2 原有字段
  for (const k of ["uuid", "responseUuid", "totalScore", "resultLevel", "itemScores", "scoringVersion", "calculateTime"]) {
    assert.ok(Object.prototype.hasOwnProperty.call(row, k), "缺少 " + k);
  }
  assert.equal(row.uuid, s.score_uuid);
  assert.equal(row.responseUuid, "resp-mmse-1");
  assert.equal(row.totalScore, 23);
  assert.match(row.resultLevel, /节点 24/);
  assert.equal(row.scoringVersion, "1");
  assert.ok(JSON.parse(row.itemScores).length > 0, "itemScores 存 detail 明细");
  // v0.3 增量
  for (const k of ["caseKey", "formId", "formVersion", "metricsJson", "gradeJson", "detailJson", "naCount", "skippedCount", "evaluableCount"]) {
    assert.ok(Object.prototype.hasOwnProperty.call(row, k), "缺少 " + k);
  }
  assert.equal(JSON.parse(row.metricsJson)[0].value, 23);
  assert.equal(JSON.parse(row.gradeJson).abnormal, true);
  assert.equal(row.evaluableCount, 30);
});

test("toBackendScore：CDR 三卷取整卷 response_uuid，多指标进 metricsJson", function () {
  const scoring = createScoring();
  const rating = loadSchema("cdr");
  const inf = loadSchema("cdr_informant");
  const pat = loadSchema("cdr_patient");
  const r1 = buildResponse(inf, { b1_1: "是" }); r1.response_uuid = "r-inf";
  const r2 = buildResponse(pat, { a1_1: "是" }); r2.response_uuid = "r-pat";
  const r3 = buildResponse(rating, { mem: "1 轻度", ori: "1 轻度", jud: "1 轻度", soc: "0 健康", hom: "1 轻度", self: "1 轻度" });
  r3.response_uuid = "r-rate";
  const s = scoring.scoreCase("cdr_rating", [r1, r2, r3], { edu_years: 9 });
  const row = toBackendScore(s);
  assert.equal(row.responseUuid, "r-rate");
  assert.equal(row.totalScore, 1);
  assert.equal(JSON.parse(row.metricsJson).length, 2);
  assert.deepEqual(JSON.parse(row.metricsJson).map(function (m) { return m.key; }), ["global", "sb"]);
  assert.match(row.resultLevel, /轻度痴呆/);
});

test("toScoreRow 仍是本地 SQLite v0.3 结构（回归）", function () {
  const schema = loadSchema("faq");
  const s = score(schema, {});
  const row = toScoreRow(s, "subj-1");
  assert.ok(row.metrics_json);
  assert.equal(row.na_count, 0);
});
