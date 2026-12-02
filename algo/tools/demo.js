// 端到端演示：SCD-Q9 与 MMSE 各算一份，并打印结果对象（可用于答辩演示）
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { scoreResponse } from "../src/index.js";

const here = dirname(fileURLToPath(import.meta.url));
function load(name) { return JSON.parse(readFileSync(join(here, "..", "schemas", name + ".json"), "utf8")); }

function build(schema, values) {
  return {
    response_uuid: "demo-" + schema.form_id,
    form_id: schema.form_id,
    answers: schema.items.map(function (item) {
      const has = Object.prototype.hasOwnProperty.call(values, item.item_id);
      return { item_id: item.item_id, value: has ? values[item.item_id] : null, state: has ? "answered" : "unanswered" };
    })
  };
}

const scd = load("scd_q9");
const scdVals = { q1: "是", q2: "是", q3: "是", q4: "偶尔", q5: "经常", q6: "是", q7: "偶尔", q8: "是", q9: "是" };
const scdScore = scoreResponse(build(scd, scdVals), scd, { edu_years: 9 });
console.log("SCD-Q9 总分 =", scdScore.metrics[0].value, "（满分 9，无手册切点）");

const mmse = load("mmse");
const mmseVals = {};
let correct = 0;
mmse.items.forEach(function (item) {
  correct++;
  mmseVals[item.item_id] = correct <= 23 ? "正确" : "错误";
});
const mmseScore = scoreResponse(build(mmse, mmseVals), mmse, { edu_years: 9 });
console.log("MMSE 总分 =", mmseScore.metrics[0].value, "分；", mmseScore.grade.text);
