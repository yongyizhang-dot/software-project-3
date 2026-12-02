import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSchema } from "../src/validate.js";
import { scoreResponse, scoreCase } from "../src/score.js";
import { loadSchema, buildResponse, score, ruleValue, metric, mmseAll, mocaValues } from "./helpers.js";

const SCHEMAS = ["scd_q9", "mmse", "moca_b", "cdr", "cdr_informant", "cdr_patient", "faq", "psqi"];

test("所有配置通过校验（E3）", function () {
  SCHEMAS.forEach(function (name) {
    const schema = loadSchema(name);
    const errors = validateSchema(schema);
    assert.deepEqual(errors, [], name + " 配置校验失败：" + JSON.stringify(errors));
  });
});

test("SCD-Q9：总分、0.5 分与无切点", function () {
  const schema = loadSchema("scd_q9");
  const allYes = {};
  schema.items.forEach(function (i) {
    allYes[i.item_id] = ["q4", "q5", "q7"].indexOf(i.item_id) >= 0 ? "经常" : "是";
  });
  assert.equal(metric(score(schema, allYes), "total"), 9);

  const allNo = {};
  schema.items.forEach(function (i) {
    allNo[i.item_id] = ["q4", "q5", "q7"].indexOf(i.item_id) >= 0 ? "从未" : "否";
  });
  assert.equal(metric(score(schema, allNo), "total"), 0);

  const half = { q1: "否", q2: "否", q3: "否", q4: "偶尔", q5: "偶尔", q6: "否", q7: "偶尔", q8: "否", q9: "否" };
  assert.equal(metric(score(schema, half), "total"), 1.5);

  assert.equal(score(schema, allYes).grade, null, "手册未给 SCD-Q9 切点，不应输出分级");
});

test("MMSE：30 分制与教育年限节点 17/20/24", function () {
  const schema = loadSchema("mmse");
  assert.equal(metric(score(schema, mmseAll("正确", 30), { edu_years: 15 }), "total"), 30);
  assert.equal(metric(score(schema, mmseAll("正确", 0), { edu_years: 15 }), "total"), 0);

  const at17 = score(schema, mmseAll("正确", 17), { edu_years: 0 });
  assert.equal(at17.grade.node, 17);
  assert.equal(at17.grade.abnormal, true, "文盲 17 分应提示异常（≤节点）");
  assert.equal(score(schema, mmseAll("正确", 18), { edu_years: 0 }).grade.abnormal, false);

  const at20 = score(schema, mmseAll("正确", 20), { edu_years: 6 });
  assert.equal(at20.grade.node, 20);
  assert.equal(at20.grade.abnormal, true);
  assert.equal(score(schema, mmseAll("正确", 21), { edu_years: 6 }).grade.abnormal, false);

  const at24 = score(schema, mmseAll("正确", 24), { edu_years: 7 });
  assert.equal(at24.grade.node, 24);
  assert.equal(at24.grade.abnormal, true);
  assert.equal(score(schema, mmseAll("正确", 25), { edu_years: 7 }).grade.abnormal, false);

  assert.match(score(schema, mmseAll("正确", 25), {}).grade.text, /缺少教育年限/);
});

test("MoCA-B：11 个计分单元合计 30 分与计数分档", function () {
  const schema = loadSchema("moca_b");
  assert.equal(metric(score(schema, mocaValues(30)), "total"), 30);

  // 流畅性边界：>=13 得 2，8-12 得 1，<=7 得 0
  assert.equal(ruleValue(score(schema, { fluency: 13 }), "band_fluency"), 2);
  assert.equal(ruleValue(score(schema, { fluency: 12 }), "band_fluency"), 1);
  assert.equal(ruleValue(score(schema, { fluency: 7 }), "band_fluency"), 0);
  // 视知觉边界：9-10 得 3，6-8 得 2，4-5 得 1，<=3 得 0
  assert.equal(ruleValue(score(schema, { visuo_count: 9 }), "band_visuo"), 3);
  assert.equal(ruleValue(score(schema, { visuo_count: 8 }), "band_visuo"), 2);
  assert.equal(ruleValue(score(schema, { visuo_count: 5 }), "band_visuo"), 1);
  assert.equal(ruleValue(score(schema, { visuo_count: 3 }), "band_visuo"), 0);
  // 注意边界
  assert.equal(ruleValue(score(schema, { att1_errors: 1 }), "band_att1"), 1);
  assert.equal(ruleValue(score(schema, { att1_errors: 2 }), "band_att1"), 0);
  assert.equal(ruleValue(score(schema, { att2_errors: 2 }), "band_att2"), 2);
  assert.equal(ruleValue(score(schema, { att2_errors: 3 }), "band_att2"), 1);
  assert.equal(ruleValue(score(schema, { att2_errors: 4 }), "band_att2"), 0);
});

test("MoCA-B：教育程度节点与年限映射", function () {
  const schema = loadSchema("moca_b");
  [[19, "文盲", true], [20, "文盲", false], [19, "小学", true], [20, "小学", false],
   [22, "中学", true], [23, "中学", false], [24, "大学", true], [25, "大学", false]].forEach(function (c) {
    const r = score(schema, mocaValues(c[0]), { edu_level: c[1] });
    assert.equal(metric(r, "total"), c[0]);
    assert.equal(r.grade.abnormal, c[2], c[1] + " 总分 " + c[0] + " 的异常判定错误");
  });
  assert.equal(score(schema, mocaValues(20), { edu_years: 6 }).grade.node, 19, "6 年 -> 小学节点 19");
  assert.equal(score(schema, mocaValues(20), { edu_years: 9 }).grade.node, 22, "9 年 -> 中学节点 22");
  assert.equal(score(schema, mocaValues(20), { edu_years: 15 }).grade.node, 24, "15 年 -> 大学节点 24");
  assert.match(score(schema, mocaValues(20), {}).grade.text, /缺少教育程度/);
});

test("CDR：整体评分规则（手册情形）与 CDR-SB", function () {
  const schema = loadSchema("cdr");
  function dom(m, o, j, s, h, c) { return { mem: m, ori: o, jud: j, soc: s, hom: h, self: c }; }

  const all0 = score(schema, dom("0 健康", "0 健康", "0 健康", "0 健康", "0 健康", "0 健康"));
  assert.equal(metric(all0, "global"), 0);
  assert.equal(metric(all0, "sb"), 0);
  assert.match(all0.grade.text, /健康/);

  const all3 = score(schema, dom("3 重度", "3 重度", "3 重度", "3 重度", "3 重度", "3 重度"));
  assert.equal(metric(all3, "global"), 3);
  assert.equal(metric(all3, "sb"), 18);
  assert.match(all3.grade.text, /重度/);

  const r1 = score(schema, dom("0.5 可疑", "0 健康", "0 健康", "0 健康", "0 健康", "0 健康"));
  assert.equal(metric(r1, "global"), 0.5, "规则 3.4：M=0.5 且≥3 个次要项目为 0 -> 0.5");

  const r2 = score(schema, dom("1 轻度", "0 健康", "0 健康", "0 健康", "0 健康", "0 健康"));
  assert.equal(metric(r2, "global"), 0.5, "规则 4.4：M>=1 且大多数次要项目为 0 -> 0.5");
  assert.equal(metric(r2, "sb"), 1);

  const r3 = score(schema, dom("3 重度", "3 重度", "2 中度", "2 中度", "1 轻度", "1 轻度"));
  assert.equal(metric(r3, "global"), 2, "就近联合示例：M=3 -> 2");
  assert.equal(metric(r3, "sb"), 12);

  const r4 = score(schema, dom("0 健康", "0.5 可疑", "0 健康", "0 健康", "0 健康", "0 健康"));
  assert.equal(metric(r4, "global"), 0, "规则 3.5：仅 1 个次要项目>=0.5 且 M=0 -> 0");

  const r5 = score(schema, dom("0.5 可疑", "1 轻度", "1 轻度", "1 轻度", "0 健康", "0 健康"));
  assert.equal(metric(r5, "global"), 1, "规则 4.2：M=0.5 且≥3 个次要项目>=1 -> 1");

  const r6 = score(schema, dom("0 健康", "0.5 可疑", "0.5 可疑", "0 健康", "0 健康", "0 健康"));
  assert.equal(metric(r6, "global"), 0.5, "规则 4.3：M=0 且≥2 个次要项目>=0.5 -> 0.5");

  const r7 = score(schema, dom("2 中度", "2 中度", "2 中度", "2 中度", "1 轻度", "1 轻度"));
  assert.equal(metric(r7, "global"), 2, "规则 3.1：≥3 个次要项目与 M 相同 -> M");
});

test("CDR：三卷计分与 uuid 可追溯（AC-3）", function () {
  const rating = loadSchema("cdr");
  const informant = loadSchema("cdr_informant");
  const patient = loadSchema("cdr_patient");
  const responses = [
    buildResponse(informant, { inf_mem_1: "是", inf_note: "" }),
    buildResponse(patient, { pat_mem_1: "是", pat_note: "" }),
    buildResponse(rating, { mem: "1 轻度", ori: "1 轻度", jud: "1 轻度", soc: "1 轻度", hom: "1 轻度", self: "1 轻度" })
  ];
  responses[0].response_uuid = "resp-inf";
  responses[1].response_uuid = "resp-pat";
  responses[2].response_uuid = "resp-rating";
  const r = scoreCase(responses, rating, { edu_years: 9 });
  assert.equal(metric(r, "global"), 1);
  assert.equal(metric(r, "sb"), 6);
  assert.equal(r.inputs.length, 3, "应记录三份答卷的可追溯 uuid");

  const infScore = scoreCase([responses[0]], informant, {});
  assert.deepEqual(infScore.metrics, []);
  assert.equal(infScore.grade, null);
});

test("FAQ：不适用(NA)剔除基数与界值", function () {
  const schema = loadSchema("faq");
  const zero = "0 没有任何困难，能独立完成，不需他人帮助";
  const three = "3 本人无法完成，或完全由他人代替完成";
  const one = "1 有些困难，需要他人指导或监督";

  const all0 = {};
  const all3 = {};
  schema.items.forEach(function (i) { all0[i.item_id] = zero; all3[i.item_id] = three; });
  assert.equal(metric(score(schema, all0), "total"), 0);
  assert.equal(metric(score(schema, all3), "total"), 30);
  assert.match(score(schema, all3).grade.text, /MCI/);

  const partial = {};
  schema.items.forEach(function (i, idx) { partial[i.item_id] = idx < 5 ? one : zero; });
  const resp = buildResponse(schema, partial);
  resp.answers = resp.answers.map(function (a) {
    if (a.item_id === "q9" || a.item_id === "q10") return { item_id: a.item_id, value: null, state: "na" };
    return a;
  });
  const r = scoreResponse(resp, schema, {});
  assert.equal(metric(r, "total"), 5);
  assert.equal(r.na_count, 2);
  assert.equal(r.evaluable_count, 8);
  assert.match(r.grade.caveat || "", /不适用/);
});

test("PSQI：最佳/最差、成分与睡眠效率边界", function () {
  const schema = loadSchema("psqi");
  const best = {
    q1: "23:00", q2: 10, q3: "07:00", q4: 8,
    q5a: "无", q5b: "无", q5c: "无", q5d: "无", q5e: "无", q5f: "无", q5g: "无", q5h: "无", q5i: "无", q5j: "无",
    q6: "很好", q7: "无", q8: "无", q9: "没有"
  };
  const rBest = score(schema, best);
  assert.equal(metric(rBest, "total"), 0);
  assert.match(rBest.grade.text, /很好/);

  const worst = {
    q1: "23:00", q2: 90, q3: "23:30", q4: 0,
    q5a: "3 次及以上/周", q5b: "3 次及以上/周", q5c: "3 次及以上/周", q5d: "3 次及以上/周", q5e: "3 次及以上/周",
    q5f: "3 次及以上/周", q5g: "3 次及以上/周", q5h: "3 次及以上/周", q5i: "3 次及以上/周", q5j: "3 次及以上/周",
    q6: "很差", q7: "3 次及以上/周", q8: "3 次及以上/周", q9: "经常有"
  };
  const rWorst = score(schema, worst);
  assert.equal(metric(rWorst, "total"), 21);
  assert.match(rWorst.grade.text, /很差/);

  function effCase(hours) { return Object.assign({}, best, { q1: "23:00", q3: "06:00", q4: hours }); }
  const d85 = score(schema, effCase(5.95));
  assert.equal(ruleValue(d85, "eff"), 85);
  assert.equal(ruleValue(d85, "band_d"), 1);
  assert.equal(ruleValue(score(schema, effCase(5.25)), "band_d"), 1);
  assert.equal(ruleValue(score(schema, effCase(4.55)), "band_d"), 2);
  assert.equal(ruleValue(score(schema, effCase(4.48)), "band_d"), 3);
  assert.equal(ruleValue(score(schema, Object.assign({}, best, { q1: "23:30", q3: "07:30", q4: 8 })), "eff"), 100);
});

test("配置校验能发现错误（E3）", function () {
  const bad1 = loadSchema("scd_q9");
  bad1.items.push(JSON.parse(JSON.stringify(bad1.items[0])));
  assert.ok(validateSchema(bad1).some(function (e) { return /重复/.test(e.message); }));

  const bad2 = loadSchema("psqi");
  bad2.scoring.rules.push({ rule_id: "x", type: "formula", fn: "not.exists", inputs: ["q1"] });
  assert.ok(validateSchema(bad2).some(function (e) { return /未注册/.test(e.message); }));

  const bad3 = loadSchema("mmse");
  bad3.scoring.metrics[0].rule_id = "no_such_rule";
  assert.ok(validateSchema(bad3).some(function (e) { return /未定义/.test(e.message); }));

  const bad4 = loadSchema("moca_b");
  bad4.scoring.rules.find(function (r) { return r.rule_id === "band_fluency"; }).bands.pop();
  assert.ok(validateSchema(bad4).some(function (e) { return /最后一档/.test(e.message); }));
});
