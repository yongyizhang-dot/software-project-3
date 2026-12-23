import { test } from "node:test";
import assert from "node:assert/strict";
import { createScoring, toScoreRow, newId, SCHEMAS } from "../integration/index.js";
import { loadSchema } from "./helpers.js";

const scoring = createScoring();

test("门面：量表注册与配置自检（一期 8 + 二期 15 = 23）", function () {
  const forms = scoring.listForms().map(function (f) { return f.form_id; }).sort();
  ["cdr_informant", "cdr_patient", "cdr_rating", "faq", "mmse", "moca_b", "psqi", "scd_q9"].forEach(function (id) {
    assert.ok(forms.indexOf(id) >= 0, "缺少一期量表 " + id);
  });
  const errors = scoring.validateAll().filter(function (x) { return x.errors.length > 0; });
  assert.deepEqual(errors, []);
  assert.equal(Object.keys(SCHEMAS).length, 23);
});

test("门面：SCD-Q9 计分与提交前校验", function () {
  const schema = loadSchema("scd_q9");
  const allYes = {};
  schema.items.forEach(function (i) {
    allYes[i.item_id] = ["q4", "q5", "q7"].indexOf(i.item_id) >= 0 ? "经常" : "是";
  });
  const resp = {
    response_uuid: "r1", form_id: "scd_q9",
    answers: schema.items.map(function (i) { return { item_id: i.item_id, value: allYes[i.item_id], state: "answered" }; })
  };
  assert.equal(scoring.checkResponse("scd_q9", resp).ok, true);
  const score = scoring.score("scd_q9", resp, { edu_years: 9 });
  assert.equal(score.metrics[0].value, 9);
  assert.equal(score.grade, null);
});

test("门面：漏项与非法 NA 能被拦截", function () {
  const schema = loadSchema("mmse");
  const partial = {
    response_uuid: "r2", form_id: "mmse",
    answers: schema.items.slice(0, 10).map(function (i) { return { item_id: i.item_id, value: "正确", state: "answered" }; })
  };
  const check = scoring.checkResponse("mmse", partial);
  assert.equal(check.ok, false);
  assert.equal(check.missing.length, 20, "MMSE 应有 20 个漏项");

  const naResp = {
    response_uuid: "r3", form_id: "mmse",
    answers: [{ item_id: schema.items[0].item_id, value: null, state: "na" }]
  };
  const naCheck = scoring.checkResponse("mmse", naResp);
  assert.deepEqual(naCheck.invalid_na, [schema.items[0].item_id], "MMSE 不允许不适用");
});

test("门面：FAQ 的 NA 合法，且不计入基数", function () {
  const schema = loadSchema("faq");
  const answers = schema.items.map(function (i, idx) {
    return { item_id: i.item_id, value: idx < 3 ? null : i.options[0].label, state: idx < 3 ? "na" : "answered" };
  });
  const resp = { response_uuid: "r4", form_id: "faq", answers: answers };
  assert.equal(scoring.checkResponse("faq", resp).ok, true);
  const score = scoring.score("faq", resp, {});
  assert.equal(score.na_count, 3);
  assert.equal(score.evaluable_count, 7);
  assert.equal(score.metrics[0].value, 0);
});

test("落库映射：toScoreRow 覆盖 scores 表全部字段", function () {
  const schema = loadSchema("mmse");
  const values = {};
  schema.items.forEach(function (i, idx) { values[i.item_id] = idx < 23 ? "正确" : "错误"; });
  const resp = {
    response_uuid: "r5", form_id: "mmse",
    answers: schema.items.map(function (i) { return { item_id: i.item_id, value: values[i.item_id], state: "answered" }; })
  };
  const score = scoring.score("mmse", resp, { edu_years: 9 });
  const row = toScoreRow(score, "subj-1");
  ["score_uuid", "case_key", "subject_uuid", "form_id", "form_version", "scoring_version",
   "inputs_json", "metrics_json", "grade_json", "detail_json", "na_count", "skipped_count",
   "evaluable_count", "computed_at"].forEach(function (k) {
    assert.ok(Object.prototype.hasOwnProperty.call(row, k), "缺少字段 " + k);
  });
  assert.equal(JSON.parse(row.metrics_json)[0].value, 23);
  assert.match(JSON.parse(row.grade_json).text, /节点 24/);
  assert.equal(row.evaluable_count, 30);
});

test("跨环境 uuid：格式正确且不重复", function () {
  const ids = new Set();
  for (let i = 0; i < 200; i++) {
    const id = newId();
    assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    ids.add(id);
  }
  assert.equal(ids.size, 200);
});
