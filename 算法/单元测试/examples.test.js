import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createScoring } from "../integration/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "examples");
const scoring = createScoring();

test("六张量表计分结果样例：文件齐全且重算一致", function () {
  const files = readdirSync(dir).filter(function (f) { return f.endsWith(".json"); }).sort();
  assert.deepEqual(files, ["cdr.json", "faq.json", "mmse.json", "moca_b.json", "psqi.json", "scd_q9.json"]);
  files.forEach(function (f) {
    const ex = JSON.parse(readFileSync(join(dir, f), "utf8"));
    const rebuilt = scoring.scoreCase(ex.form_id, ex.responses, ex.subject);  // 单卷/多卷都走同一入口
    assert.equal(rebuilt.metrics.length, ex.score.metrics.length, f + " 指标数量");
    ex.score.metrics.forEach(function (m, i) {
      assert.equal(rebuilt.metrics[i].value, m.value, f + " " + m.key);
    });
    assert.equal(rebuilt.grade ? rebuilt.grade.text : null, ex.score.grade ? ex.score.grade.text : null, f + " 分级文本");
    assert.equal(rebuilt.na_count, ex.score.na_count);
    assert.equal(rebuilt.evaluable_count, ex.score.evaluable_count);
  });
});

test("样例要点：SCD 6.5 / MMSE 23 提示异常 / MoCA 24 未提示异常 / FAQ 含 NA / CDR 三卷", function () {
  function load(f) { return JSON.parse(readFileSync(join(dir, f), "utf8")); }
  assert.equal(load("scd_q9.json").score.metrics[0].value, 6.5);
  assert.equal(load("mmse.json").score.grade.abnormal, true);
  assert.equal(load("moca_b.json").score.grade.abnormal, false);
  const faq = load("faq.json");
  assert.equal(faq.score.na_count, 2);
  assert.equal(faq.score.evaluable_count, 8);
  assert.match(faq.score.grade.caveat || "", /不适用/);
  const cdr = load("cdr.json");
  assert.equal(cdr.responses.length, 3);
  assert.equal(cdr.score.inputs.length, 3);
});
