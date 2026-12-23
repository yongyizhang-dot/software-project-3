// 生成「六表计分结果样例」：examples/*.json（可复现，供前端结果页/后端联调对照）
// 用法：node tools/make-examples.js
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createScoring } from "../integration/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "examples");
mkdirSync(outDir, { recursive: true });
const scoring = createScoring();
const NOW = "2026-12-23T10:00:00+08:00";

let seq = 0;
function nextId(prefix) { seq++; return prefix + "-" + String(seq).padStart(3, "0"); }

function makeResponse(formId, values, extra) {
  const schema = scoring.getSchema(formId);
  const v = extra || {};
  const answers = schema.items.map(function (item) {
    if (v.na && v.na.indexOf(item.item_id) >= 0) return { item_id: item.item_id, value: null, state: "na" };
    if (Object.prototype.hasOwnProperty.call(values, item.item_id)) {
      return { item_id: item.item_id, value: values[item.item_id], state: "answered" };
    }
    if (item.scored === false) return { item_id: item.item_id, value: null, state: "skipped" };
    return { item_id: item.item_id, value: null, state: "unanswered" };
  });
  return {
    response_uuid: v.uuid || nextId(formId),
    subject_uuid: "demo-subject-001",
    form_id: formId,
    form_version: schema.version,
    respondent_type: schema.respondent_type,
    status: "completed",
    case_key: v.case_key || null,
    answers: answers,
    updated_at: NOW
  };
}

function save(file, payload) {
  const body = Object.assign({ exported_at: NOW }, payload);
  writeFileSync(join(outDir, file), JSON.stringify(body, null, 2) + "\n", "utf8");
  const score = payload.score;
  const m = (score.metrics || []).find(function (x) { return x.primary; }) || (score.metrics || [])[0];
  console.log(file + "  ->  " + (m ? m.label + "=" + m.value : "(无指标)") + (score.grade ? "  | " + score.grade.text : ""));
  return body;
}

/* ---------- 1. SCD-Q9：6.5 分 ---------- */
const scdSchema = scoring.getSchema("scd_q9");
const scdValues = { q1: "是", q2: "否", q3: "是", q4: "经常", q5: "偶尔", q6: "是", q7: "从未", q8: "是", q9: "是" };
const scdResp = makeResponse("scd_q9", scdValues, { uuid: "demo-scd-001" });
const scdScore = scoring.score("scd_q9", scdResp, { edu_years: 9, edu_level: "中学" });
save("scd_q9.json", { form_id: "scd_q9", description: "SCD-Q9 样例：6 道是否题 + 3 道频率题，含 0.5 分（总分 6.5）", subject: { edu_years: 9, edu_level: "中学" }, responses: [scdResp], score: scdScore });

/* ---------- 2. MMSE：23 分 / 中学档节点 24 → 提示异常 ---------- */
const mmseSchema = scoring.getSchema("mmse");
const mmseValues = {};
mmseSchema.items.forEach(function (item, i) { mmseValues[item.item_id] = i < 23 ? "正确" : "错误"; });
const mmseResp = makeResponse("mmse", mmseValues, { uuid: "demo-mmse-001" });
const mmseScore = scoring.score("mmse", mmseResp, { edu_years: 9, edu_level: "中学" });
save("mmse.json", { form_id: "mmse", description: "MMSE 样例：30 条答对 23 条；9 年教育（>6 年）节点 24 → 提示异常", subject: { edu_years: 9, edu_level: "中学" }, responses: [mmseResp], score: mmseScore });

/* ---------- 3. MoCA-B：24 分 / 中学档节点 22 → 未提示异常 ---------- */
function mocaValues(target) {
  let rem = target;
  function take(max) { const x = Math.min(max, rem); rem -= x; return x; }
  const d = take(5), o = take(6), n = take(4), c = take(3), a = take(3), vv = take(3), att2 = take(2), f = take(2), e = take(1), att1 = take(1);
  const values = {
    exec_connect: e ? "正确" : "错误",
    fluency: f === 2 ? 13 : (f === 1 ? 8 : 2),
    calc_pay: c,
    recall_delayed: d,
    visuo_count: vv === 3 ? 10 : (vv === 2 ? 8 : (vv === 1 ? 5 : 3)),
    att1_errors: att1 === 1 ? 0 : 2,
    att2_errors: att2 === 2 ? 2 : (att2 === 1 ? 3 : 4)
  };
  ["orient_time", "orient_year", "orient_month", "orient_weekday", "orient_place", "orient_city"].forEach(function (id, i) { values[id] = i < o ? "正确" : "错误"; });
  ["abs_train", "abs_drum", "abs_direction"].forEach(function (id, i) { values[id] = i < a ? "正确" : "错误"; });
  ["naming_zebra", "naming_peacock", "naming_tiger", "naming_butterfly"].forEach(function (id, i) { values[id] = i < n ? "正确" : "错误"; });
  return values;
}
const mocaResp = makeResponse("moca_b", mocaValues(24), { uuid: "demo-moca-001" });
const mocaScore = scoring.score("moca_b", mocaResp, { edu_years: 9, edu_level: "中学" });
save("moca_b.json", { form_id: "moca_b", description: "MoCA-B 样例：总分 24；中学档节点 22 → 未提示异常", subject: { edu_years: 9, edu_level: "中学" }, responses: [mocaResp], score: mocaScore });

/* ---------- 4. FAQ：2 项 NA + 已评 8 项共 6 分 ---------- */
const faqOpt = ["0 没有任何困难，能独立完成，不需他人帮助", "1 有些困难，需要他人指导或监督", "2 需要帮助才能完成，部分依赖", "3 本人无法完成，或完全由他人代替完成"];
const faqValues = { q1: faqOpt[1], q2: faqOpt[1], q3: faqOpt[1], q4: faqOpt[1], q5: faqOpt[1], q6: faqOpt[1], q7: faqOpt[0], q8: faqOpt[0] };
const faqResp = makeResponse("faq", faqValues, { uuid: "demo-faq-001", na: ["q9", "q10"] });
const faqScore = scoring.score("faq", faqResp, { edu_years: 9 });
save("faq.json", { form_id: "faq", description: "FAQ 样例：q9、q10 为不适用(NA)，8 个可评条目共 6 分 → 6-8 SCD 参考范围（含 NA，仅供参考）", subject: { edu_years: 9 }, responses: [faqResp], score: faqScore });

/* ---------- 5. PSQI：中等睡眠质量样例 ---------- */
const psqiValues = {
  q1: "23:00", q2: 30, q3: "06:30", q4: 6,
  q5a: "1-2 次/周", q5b: "1-2 次/周", q5c: "小于 1 次/周", q5d: "无", q5e: "无",
  q5f: "无", q5g: "无", q5h: "无", q5i: "无", q5j: "无",
  q6: "较好", q7: "无", q8: "小于 1 次/周", q9: "偶尔有"
};
const psqiResp = makeResponse("psqi", psqiValues, { uuid: "demo-psqi-001" });
const psqiScore = scoring.score("psqi", psqiResp, { edu_years: 9 });
save("psqi.json", { form_id: "psqi", description: "PSQI 样例：23:00 上床、06:30 起床、睡 6 小时，7 个成分合成 0-21 总分", subject: { edu_years: 9 }, responses: [psqiResp], score: psqiScore });

/* ---------- 6. CDR：三卷合并（知情者卷 + 受试者卷 + 医生评分卷） ---------- */
const caseKey = "demo-subject-001:cdr:2026-12-23";
const infResp = makeResponse("cdr_informant", { b1_1: "是", b4_1: "否", b4_4: "否", b5_4: "部分丧失", b6_1: "1 有时系错扣子等" }, { uuid: "demo-cdr-inf-001", case_key: caseKey });
const patResp = makeResponse("cdr_patient", { a1_1: "是", a2_1: "正确", a2_4: "正确", a3_1: "0 蔬菜" }, { uuid: "demo-cdr-pat-001", case_key: caseKey });
const rateResp = makeResponse("cdr_rating", { mem: "1 轻度", ori: "1 轻度", jud: "1 轻度", soc: "0 健康", hom: "1 轻度", self: "1 轻度" }, { uuid: "demo-cdr-rate-001", case_key: caseKey });
const cdrScore = scoring.scoreCase("cdr_rating", [infResp, patResp, rateResp], { edu_years: 9 });
save("cdr.json", { form_id: "cdr_rating", description: "CDR 样例：知情者卷（55 条）+ 受试者卷（29 条）+ 医生评分卷（6 域：mem 1 / ori 1 / jud 1 / soc 0 / hom 1 / self 1）→ global CDR=1、CDR-SB=5、轻度痴呆", subject: { edu_years: 9 }, responses: [infResp, patResp, rateResp], score: cdrScore });

console.log("done: examples/*.json");
