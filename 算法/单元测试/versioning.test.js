import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreResponse } from "../src/index.js";
import { loadSchema, buildResponse, mmseAll } from "./helpers.js";
import { historyKey, appendScore, scoresOf, latestScore, needsRescore, versionTrail, rescoreResponse } from "../integration/history.js";

test("scoring_version：旧分数保留，新规则重算追加新版本", function () {
  const v1 = loadSchema("mmse");
  const resp = buildResponse(v1, mmseAll("正确", 24));
  resp.response_uuid = "ver-resp-1";
  const s1 = scoreResponse(resp, v1, { edu_years: 9 });
  assert.equal(s1.scoring_version, 1);
  assert.equal(s1.grade.abnormal, true, "v1 节点 24：24<=24 提示异常");

  let records = appendScore([], s1);
  assert.equal(needsRescore(s1, v1), false);

  const v2 = JSON.parse(JSON.stringify(v1));
  v2.scoring.version = 2;
  v2.scoring.cutoff.bands[2].node = 20;
  assert.equal(needsRescore(s1, v2), true, "规则版本变化后应提示重算");

  const out = rescoreResponse(records, resp, v2, { edu_years: 9 });
  records = out.records;
  assert.equal(out.score.scoring_version, 2);
  assert.equal(out.score.grade.abnormal, false, "v2 节点 20：24>20 未提示异常");
  assert.equal(records.length, 2, "历史保留两条（v1+v2）");
  assert.equal(scoresOf(records, historyKey(s1))[0].scoring_version, 1);
  assert.equal(latestScore(records, historyKey(s1)).scoring_version, 2);
  const trail = versionTrail(records, historyKey(s1));
  assert.deepEqual(trail.map(function (t) { return t.scoring_version; }), [1, 2]);
  assert.notEqual(trail[0].grade, trail[1].grade, "版本轨迹应能看出分级差异");

  const s1Again = records[0];
  assert.equal(s1Again.grade.abnormal, true, "旧版本分数未被改写");
  assert.equal(s1Again.scoring_version, 1);
});

test("历史分组：CDR 以 case_key 归组，单卷以 response_uuid 归组", function () {
  const cdr = loadSchema("cdr");
  const mk = function (mem) {
    return {
      response_uuid: "x", form_id: "cdr_rating", case_key: "subj-A:cdr:2026-12-23",
      answers: ["mem", "ori", "jud", "soc", "hom", "self"].map(function (id) {
        return { item_id: id, value: mem, state: "answered" };
      })
    };
  };
  const c1 = scoreResponse(mk("1 轻度"), cdr, {});
  assert.equal(historyKey(c1), "subj-A:cdr:2026-12-23");
  const c2 = scoreResponse(mk("2 中度"), cdr, {});
  assert.equal(historyKey(c2), historyKey(c1), "同一病例的两次评定归到同一键");
});
