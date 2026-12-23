import { test } from "node:test";
import assert from "node:assert/strict";
import { loadSchema, score, metric, ruleValue } from "./helpers.js";
import { scoreResponse } from "../src/index.js";

test("二期配置齐全且通过 E3（15 份）", function () {
  const ids = ["gds", "hamd", "hama", "ess", "rbdsq", "ecog", "adas_cog", "logic_memory", "vft", "stt", "mes", "bnt", "avlt_h", "npi", "handedness"];
  ids.forEach(function (id) {
    const s = loadSchema(id);
    assert.equal(s.form_id, id);
    assert.ok(s.items.length > 0);
  });
});

test("GDS-15：反序计分（5 条答'否'得分）", function () {
  const s = loadSchema("gds");
  const allYes = {};
  s.items.forEach(function (i) { allYes[i.item_id] = "是"; });
  const r = score(s, allYes);
  assert.equal(metric(r, "total"), 10, "10 条正序得 1 + 5 条反序得 0");
  assert.match(r.grade.text, /9-11/);
  const allNo = {};
  s.items.forEach(function (i) { allNo[i.item_id] = "否"; });
  assert.equal(metric(score(s, allNo), "total"), 5, "5 条反序答否得 1");
});

test("HAMD-17 / HAMA-14 / ESS / RBDSQ 总分与分档", function () {
  const hamd = loadSchema("hamd");
  const hv = {};
  hamd.items.forEach(function (i) { hv[i.item_id] = i.options[i.options.length - 1].label; });
  assert.equal(metric(score(hamd, hv), "total"), 52);
  assert.match(score(hamd, hv).grade.text, /严重/);

  const hama = loadSchema("hama");
  const av = {};
  hama.items.forEach(function (i) { av[i.item_id] = i.options[4].label; });
  assert.equal(metric(score(hama, av), "total"), 56);
  assert.match(score(hama, av).grade.text, /严重/);

  const ess = loadSchema("ess");
  const ev = {};
  ess.items.forEach(function (i) { ev[i.item_id] = i.options[3].label; });
  assert.equal(metric(score(ess, ev), "total"), 24);
  assert.match(score(ess, ev).grade.text, /危险/);

  const rb = loadSchema("rbdsq");
  const rv = {};
  rb.items.forEach(function (i) { rv[i.item_id] = "是"; });
  assert.equal(metric(score(rb, rv), "total"), 13);
  assert.match(score(rb, rv).grade.text, /6-13/);
});

test("Ecog：均分（NA 不计）与界值分档", function () {
  const s = loadSchema("ecog");
  const v = {};
  s.items.forEach(function (i) { v[i.item_id] = "2 好像差一点，或偶尔差一点"; });
  assert.equal(metric(score(s, v), "mean"), 2);
  assert.match(score(s, v).grade.text, /1.54-2.29/);
  // 10 项答 1、2 项 NA → 均分 1，na_count=2
  const v2 = {};
  s.items.slice(0, 10).forEach(function (i) { v2[i.item_id] = "1 比 10 年前好，或跟 10 年前差不多"; });
  const resp = {
    response_uuid: "ecog-na", form_id: "ecog",
    answers: s.items.map(function (i) {
      if (v2[i.item_id]) return { item_id: i.item_id, value: v2[i.item_id], state: "answered" };
      return { item_id: i.item_id, value: null, state: "na" };
    })
  };
  const r = scoreResponse(resp, s, {});
  assert.equal(metric(r, "mean"), 1);
  assert.equal(r.na_count, 2);
  assert.equal(r.evaluable_count, 10);
});

test("ADAS-cog：12 项合计 0-75，含平均与计数分档", function () {
  const s = loadSchema("adas_cog");
  const max = {
    wrecall_1: 10, wrecall_2: 10, wrecall_3: 10, naming_errors: 17,
    cmd_errors: 5, construction_errors: 5, praxis_errors: 5, orientation_errors: 8,
    wrecog_1: 12, wrecog_2: 12, wrecog_3: 12,
    instruction_recall: "5", spoken_language: "5", word_finding: "5", comprehension: "5", attention: "5"
  };
  assert.equal(metric(score(s, max), "total"), 75);
  assert.equal(metric(score(s, max), "total"), 75);
  const min = Object.assign({}, max, { wrecall_1: 0, wrecall_2: 0, wrecall_3: 0, naming_errors: 0, cmd_errors: 0, construction_errors: 0, praxis_errors: 0, orientation_errors: 0, wrecog_1: 0, wrecog_2: 0, wrecog_3: 0, instruction_recall: "0", spoken_language: "0", word_finding: "0", comprehension: "0", attention: "0" });
  assert.equal(metric(score(s, min), "total"), 0);
  // 命名分档边界：2→0 / 3→1 / 17→5
  assert.equal(ruleValue(score(s, { naming_errors: 2 }), "band_naming"), 0);
  assert.equal(ruleValue(score(s, { naming_errors: 3 }), "band_naming"), 1);
  assert.equal(ruleValue(score(s, { naming_errors: 17 }), "band_naming"), 5);
});

test("逻辑记忆 / VFT / MES / BNT 的教育分层与节点", function () {
  const lm = loadSchema("logic_memory");
  assert.equal(metric(score(lm, { lm_delayed: 5 }, { edu_years: 9 }), "total"), 5);
  // 9 年 → 8-15 年档 node 4：5 > 4 → 未提示异常
  assert.equal(score(lm, { lm_delayed: 5 }, { edu_years: 9 }).grade.abnormal, false);
  assert.equal(score(lm, { lm_delayed: 4 }, { edu_years: 9 }).grade.abnormal, true);
  assert.equal(score(lm, { lm_delayed: 8 }, { edu_years: 16 }).grade.abnormal, true, "≥16 年节点 8：8<=8 异常");
  assert.equal(score(lm, { lm_delayed: 2 }, { edu_years: 3 }).grade.abnormal, true, "≤7 年节点 2");

  const vft = loadSchema("vft");
  assert.equal(score(vft, { vft_animals: 12 }, { edu_years: 9 }).grade.abnormal, true);
  assert.equal(score(vft, { vft_animals: 13 }, { edu_years: 9 }).grade.abnormal, false);
  assert.equal(score(vft, { vft_animals: 13 }, { edu_years: 12 }).grade.abnormal, true, "高中节点 13");
  assert.equal(score(vft, { vft_animals: 14 }, { edu_years: 13 }).grade.abnormal, true, "大学节点 14");

  const mes = loadSchema("mes");
  const mv = {};
  mes.items.forEach(function (i, idx) { mv[i.item_id] = idx === 6 ? 20 : 10; });
  assert.equal(metric(score(mes, mv), "total"), 100);
  assert.equal(score(mes, { mes_1a: 75 }, {}).grade.abnormal, true, "界值 75：<=75 异常");
  assert.equal(score(mes, { mes_1a: 76 }, {}).grade.abnormal, false);

  const bnt = loadSchema("bnt");
  const bv = {};
  bnt.items.forEach(function (i, idx) { bv[i.item_id] = idx < 19 ? "正确" : "错误"; });
  assert.equal(metric(score(bnt, bv, { edu_years: 9 }), "total"), 19);
  assert.equal(score(bnt, bv, { edu_years: 9 }).grade.abnormal, true);
  assert.equal(score(bnt, bv, { edu_years: 12 }).grade.node, 21);
  assert.equal(score(bnt, bv, { edu_years: 13 }).grade.node, 22);
});

test("STT / AVLT-H / NPI / 爱丁堡利手", function () {
  const stt = loadSchema("stt");
  const sr = score(stt, { stt_a_time: 70, stt_b_time: 180 });
  assert.equal(metric(sr, "stt_a"), 70);
  assert.equal(metric(sr, "stt_b"), 180);
  assert.equal(sr.grade, null, "STT 未配 cutoff（年龄节点见 source）");

  const avlt = loadSchema("avlt_h");
  const av = { n1: 5, n2: 6, n3: 7, n4: 4, n5: 5, n7: 18 };
  const ar = score(avlt, av, { age: 55 });
  assert.equal(metric(ar, "delay_20min"), 5);
  assert.equal(metric(ar, "immediate_sum"), 18);
  assert.equal(metric(ar, "recognition"), 18);
  assert.equal(ar.grade.abnormal, true, "50-59 岁节点 5：5<=5 异常");
  assert.equal(score(avlt, { n5: 6 }, { age: 55 }).grade.abnormal, false);
  assert.equal(score(avlt, { n5: 4 }, { age: 65 }).grade.abnormal, true, "60-69 岁节点 4");
  assert.equal(score(avlt, { n5: 3 }, { age: 75 }).grade.abnormal, true, "70-79 岁节点 3");

  const npi = loadSchema("npi");
  const nv = { f1: 4, s1: 3, f2: 2, s2: 2, d1: 5, d2: 3 };
  const nr = score(npi, nv);
  assert.equal(ruleValue(nr, "prod_1"), 12);
  assert.equal(metric(nr, "total"), 16);
  assert.equal(metric(nr, "distress"), 8);

  const hand = loadSchema("handedness");
  const allRight = {};
  hand.items.forEach(function (i) { allRight[i.item_id] = "右手"; });
  assert.equal(metric(score(hand, allRight), "index"), 100);
  assert.match(score(hand, allRight).grade.text, /右利手/);
  const allLeft = {};
  hand.items.forEach(function (i) { allLeft[i.item_id] = "左手"; });
  assert.equal(metric(score(hand, allLeft), "index"), -100);
  assert.match(score(hand, allLeft).grade.text, /左利手/);
  const both = {};
  hand.items.forEach(function (i) { both[i.item_id] = "双手均可"; });
  assert.equal(metric(score(hand, both), "index"), 0);
  assert.match(score(hand, both).grade.text, /双利手/);
});
