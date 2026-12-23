import { test } from "node:test";
import assert from "node:assert/strict";
import { loadSchema, score, ruleValue, metric, buildResponse } from "./helpers.js";
import { scoreResponse } from "../src/index.js";

test("PSQI 边界回归：条目2/条目4/成分B/E/G 的分档", function () {
  const schema = loadSchema("psqi");
  const q2 = { 15: 0, 16: 1, 30: 1, 31: 2, 60: 2, 61: 3 };
  for (const k of Object.keys(q2)) {
    assert.equal(ruleValue(score(schema, { q2: Number(k) }), "b_q2"), q2[k], "q2=" + k);
  }
  const q4 = { 5: 3, 6: 2, 7: 1, 8: 0 };
  for (const k of Object.keys(q4)) {
    assert.equal(ruleValue(score(schema, { q4: Number(k) }), "band_c"), q4[k], "q4=" + k);
  }
  // 成分B = band(条目2档 + q5a)：60 分钟→2 档 + 3 -> 和 5 -> band 3
  const b = score(schema, { q2: 60, q5a: "3 次及以上/周" });
  assert.equal(ruleValue(b, "sum_b_parts"), 5);
  assert.equal(ruleValue(b, "band_b"), 3);
  // 成分E：9 项合计 9 -> 1；10 -> 2；27 -> 3
  const e9 = { q5b: "3 次及以上/周", q5c: "3 次及以上/周", q5d: "3 次及以上/周" };
  assert.equal(ruleValue(score(schema, e9), "band_e"), 1);
  const e12 = Object.assign({}, e9, { q5e: "3 次及以上/周" });
  assert.equal(ruleValue(score(schema, e12), "band_e"), 2);
  const e27 = {};
  ["q5b", "q5c", "q5d", "q5e", "q5f", "q5g", "q5h", "q5i", "q5j"].forEach(function (k) { e27[k] = "3 次及以上/周"; });
  assert.equal(ruleValue(score(schema, e27), "band_e"), 3);
  // 成分G：q8=3(≥3次) + q9=经常有(3) -> 6 -> 3
  assert.equal(ruleValue(score(schema, { q8: "3 次及以上/周", q9: "经常有" }), "band_g"), 3);
});

test("FAQ：NA 边界与 8/9 分档边界", function () {
  const schema = loadSchema("faq");
  const lbl = ["0 没有任何困难，能独立完成，不需他人帮助", "1 有些困难，需要他人指导或监督"];
  function mk(n) {  // n 个条目取 1 分，其余 0
    const v = {};
    schema.items.forEach(function (it, i) { v[it.item_id] = i < n ? lbl[1] : lbl[0]; });
    return v;
  }
  assert.equal(metric(score(schema, mk(8)), "total"), 8);
  assert.match(score(schema, mk(8)).grade.text, /6-8/);
  assert.equal(metric(score(schema, mk(9)), "total"), 9);
  assert.match(score(schema, mk(9)).grade.text, /MCI/);

  // 全部 NA：总分 0，na_count=10，evaluable=0，分级附"仅供参考"
  const resp = buildResponse(schema, mk(0));
  resp.answers = resp.answers.map(function (a) { return { item_id: a.item_id, value: null, state: "na" }; });
  const r = scoreResponse(resp, schema, {});
  assert.equal(r.na_count, 10);
  assert.equal(r.evaluable_count, 0);
  assert.match(r.grade.caveat || "", /不适用/);
});

test("MMSE 教育年限边界：0 / 6 / 7 年分属三档", function () {
  const schema = loadSchema("mmse");
  assert.equal(score(schema, { ori_year: "正确" }, { edu_years: 0 }).grade.node, 17);
  assert.equal(score(schema, { ori_year: "正确" }, { edu_years: 6 }).grade.node, 20);
  assert.equal(score(schema, { ori_year: "正确" }, { edu_years: 7 }).grade.node, 24);
});
