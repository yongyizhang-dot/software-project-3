// 二期量表配置生成器（一次生成 schemas/ 下 15 份新配置，可重复运行）
// 量表来源：《4.最新量表操作说明修订版》《1_AD临床前期SCD筛查量表》《6.ADAS-cog.pdf》
// 用法：node tools/build-phase2-schemas.js
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "schemas");
const outs = {};
function save(id, schema) { outs[id] = schema; writeFileSync(join(dir, id + ".json"), JSON.stringify(schema, null, 2) + "\n", "utf8"); }
function opts(max, labels) {
  const out = [];
  for (let i = 0; i <= max; i++) out.push({ label: (labels && labels[i]) ? labels[i] : String(i), score: i });
  return out;
}
const LEVEL_04 = ["0 无", "1 轻度", "2 中度", "3 重度", "4 极重度"];
const LEVEL_02 = ["0 无", "1 轻中度", "2 重度"];

/* ============ 1. GDS-15（老年抑郁量表，15 条，含 5 条反序） ============ */
const gdsItems = [
  ["g1", "你对你的生活基本满意吗？", true],
  ["g2", "你是否已经放弃了许多爱好与兴趣？", false],
  ["g3", "你是否觉得生活空虚？", false],
  ["g4", "你是否感到厌倦？", false],
  ["g5", "你是否大部分时间精力充沛？", true],
  ["g6", "你是否害怕会有不幸的事落到你头上？", false],
  ["g7", "你是否大部分时间感到幸福？", true],
  ["g8", "你是否经常感到孤立无援？", false],
  ["g9", "你是否愿意呆在家里而不愿去室外做些新鲜事？", false],
  ["g10", "你是否觉得记忆力比以前差？", false],
  ["g11", "你觉得现在活着很开心吗？", true],
  ["g12", "你是否觉得像现在这样活着毫无意义？", false],
  ["g13", "你觉得生活充满活力吗？", true],
  ["g14", "你是否觉得你的处境已毫无希望？", false],
  ["g15", "你是否觉得大多数人比你强得多？", false]
];
save("gds", {
  form_id: "gds", name: "老年抑郁量表（GDS-15）", version: 1, respondent_type: "self",
  source: "《4.最新量表操作说明修订版》p5：15 条，5 条反序（第 1/5/7/11/13 题答'否'得 1 分）；0-4 正常 / 5-8 轻度 / 9-11 中度 / 12-15 重度",
  note: "reverse=true 的条目：选项 是=1/否=0 经反向后答'否'得 1 分。",
  items: gdsItems.map(function (g) {
    return { item_id: g[0], text: g[1], type: "single", options: [{ label: "是", score: 1 }, { label: "否", score: 0 }], reverse: !!g[2], required: true };
  }),
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: gdsItems.map(function (g) { return g[0]; }) }],
    metrics: [{ key: "total", label: "GDS-15 总分", rule_id: "total_sum", unit: "分", primary: true }],
    cutoff: { metric: "total", by: "total", bands: [
      { min: 0, max: 4, ref: "0-4：正常" },
      { min: 5, max: 8, ref: "5-8：轻度抑郁" },
      { min: 9, max: 11, ref: "9-11：中度抑郁" },
      { min: 12, max: 15, ref: "12-15：重度抑郁" }
    ] }
  }
});

/* ============ 2. HAMD-17 ============ */
const hamdDefs = [
  ["h1", "忧郁情绪", 4], ["h2", "有罪感", 4], ["h3", "自杀", 4], ["h4", "入睡困难", 2], ["h5", "睡眠不深", 2],
  ["h6", "早醒", 2], ["h7", "工作和兴趣", 4], ["h8", "阻滞", 4], ["h9", "激越", 4], ["h10", "精神性焦虑", 4],
  ["h11", "躯体性焦虑", 4], ["h12", "胃肠道症状", 2], ["h13", "全身症状", 2], ["h14", "性症状", 2],
  ["h15", "疑病", 4], ["h16", "体重减轻", 2], ["h17", "自知力", 2]
];
save("hamd", {
  form_id: "hamd", name: "汉密尔顿抑郁量表（HAMD-17）", version: 1, respondent_type: "clinician",
  source: "《4.最新量表操作说明修订版》p1-2：17 项；多数 0-4 五级、少数 0-2 三级（0-2 项：4/5/6/12/13/14/16/17，满分 52）；<7 正常 / ≥7 可能有抑郁 / ≥17 肯定有抑郁 / ≥24 严重抑郁",
  note: "两名评定者联合检查、独立评分；评近 2 周。",
  items: hamdDefs.map(function (d) {
    return { item_id: d[0], text: d[1], type: "single", options: d[2] === 4 ? opts(4, LEVEL_04) : opts(2, LEVEL_02), required: true };
  }),
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: hamdDefs.map(function (d) { return d[0]; }) }],
    metrics: [{ key: "total", label: "HAMD-17 总分", rule_id: "total_sum", unit: "分", primary: true }],
    cutoff: { metric: "total", by: "total", bands: [
      { min: 0, max: 6, ref: "0-6：正常（<7）" },
      { min: 7, max: 16, ref: "7-16：可能有抑郁（≥7）" },
      { min: 17, max: 23, ref: "17-23：肯定有抑郁（≥17）" },
      { min: 24, max: 52, ref: "≥24：严重抑郁" }
    ] }
  }
});

/* ============ 3. HAMA-14 ============ */
const hamaDefs = ["焦虑心境", "紧张", "害怕", "失眠", "认知功能", "抑郁心境", "躯体性焦虑（肌肉系统）", "躯体性焦虑（感觉系统）", "心血管系统症状", "呼吸系统症状", "胃肠道症状", "生殖泌尿系统症状", "植物神经系统症状", "会谈时行为表现"];
save("hama", {
  form_id: "hama", name: "汉密尔顿焦虑量表（HAMA-14）", version: 1, respondent_type: "clinician",
  source: "《4.最新量表操作说明修订版》p2：14 项，0-4 五级；≥29 可能严重焦虑 / ≥21 明显焦虑 / ≥14 肯定有焦虑 / ≥7 可能有焦虑 / <7 无焦虑",
  items: hamaDefs.map(function (t, i) { return { item_id: "a" + (i + 1), text: t, type: "single", options: opts(4, LEVEL_04), required: true }; }),
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: hamaDefs.map(function (_, i) { return "a" + (i + 1); }) }],
    metrics: [{ key: "total", label: "HAMA-14 总分", rule_id: "total_sum", unit: "分", primary: true }],
    cutoff: { metric: "total", by: "total", bands: [
      { min: 0, max: 6, ref: "0-6：无焦虑（<7）" },
      { min: 7, max: 13, ref: "7-13：可能有焦虑（≥7）" },
      { min: 14, max: 20, ref: "14-20：肯定有焦虑（≥14）" },
      { min: 21, max: 28, ref: "21-28：肯定有明显焦虑（≥21）" },
      { min: 29, max: 56, ref: "≥29：可能为严重焦虑" }
    ] }
  }
});

/* ============ 4. ESS ============ */
const essTexts = ["坐着阅读书刊时", "看电视时", "在沉闷公共场所坐着不动时（如剧场、开会）", "连续乘坐汽车 1 小时无间断", "条件允许情况下，下午躺下休息时", "坐着与人谈话时", "未饮酒午餐后安静地坐着", "遇到堵车，在停车的几分钟里"];
save("ess", {
  form_id: "ess", name: "爱泼沃斯嗜睡量表（ESS）", version: 1, respondent_type: "self",
  source: "《4.最新量表操作说明修订版》p9：8 个场景 ×0-3，>6 提示日间瞌睡倾向 / >11 过度日间瞌睡 / >16 危险性日间瞌睡",
  items: essTexts.map(function (t, i) { return { item_id: "e" + (i + 1), text: t, type: "single", options: opts(3, ["0 不会打瞌睡", "1 可能性很小", "2 中等可能", "3 很可能打瞌睡"]), required: true }; }),
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: essTexts.map(function (_, i) { return "e" + (i + 1); }) }],
    metrics: [{ key: "total", label: "ESS 总分", rule_id: "total_sum", unit: "分", primary: true }],
    cutoff: { metric: "total", by: "total", bands: [
      { min: 0, max: 6, ref: "0-6：正常范围" },
      { min: 7, max: 11, ref: "7-11：提示日间瞌睡倾向（>6）" },
      { min: 12, max: 16, ref: "12-16：提示过度日间瞌睡（>11）" },
      { min: 17, max: 24, ref: "17-24：提示有危险性的日间瞌睡（>16）" }
    ] }
  }
});

/* ============ 5. RBDSQ（13 个计分点） ============ */
const rbdsqTexts = [
  ["r1", "我有时做很生动的梦"],
  ["r2", "我梦里常出现带攻击或暴力行为"],
  ["r3", "我睡着后所做的动作大部分与我的梦境一致"],
  ["r4", "我知道睡着时我的手或脚会动"],
  ["r5", "我睡着时曾发生或几乎要发生自己受伤或伤及床伴的事"],
  ["r6_1", "睡眠中：说梦话、大声哭喊、咒骂、大笑"],
  ["r6_2", "睡眠中：突发肢体大动作，如'打斗'"],
  ["r6_3", "睡眠中：没必要的复杂动作，如挥手、敬礼、拍蚊子、手伸出床外"],
  ["r6_4", "睡眠中：东西掉下床，如床头灯、书本、眼镜等"],
  ["r7", "我曾被睡觉后做出的动作惊醒"],
  ["r8", "醒后梦的大部分内容我记得很清楚"],
  ["r9", "我的睡眠常受上述情况影响"],
  ["r10", "我曾患或正患神经系统疾病（如脑卒中、脑外伤后帕金森综合征、不安腿综合征、发作性睡病、抑郁、癫痫、脑炎等）"]
];
save("rbdsq", {
  form_id: "rbdsq", name: "快速眼动睡眠期行为障碍量表（RBDSQ）", version: 1, respondent_type: "self",
  source: "《4.最新量表操作说明修订版》p9：答'是'得 1 分，总分 13 分；普通人群诊断阈值 5，帕金森病患者阈值 6",
  items: rbdsqTexts.map(function (r) { return { item_id: r[0], text: r[1], type: "single", options: [{ label: "是", score: 1 }, { label: "否", score: 0 }], required: true }; }),
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: rbdsqTexts.map(function (r) { return r[0]; }) }],
    metrics: [{ key: "total", label: "RBDSQ 总分", rule_id: "total_sum", unit: "分", primary: true }],
    cutoff: { metric: "total", by: "total", bands: [
      { min: 0, max: 4, ref: "0-4：未达阈值（普通人群阈值 5）" },
      { min: 5, max: 5, ref: "5：达到普通人群阈值 5" },
      { min: 6, max: 13, ref: "6-13：达到帕金森病患者阈值 6" }
    ] }
  }
});

/* ============ 6. Ecog（12 条，1-4，NA） ============ */
const ecogTexts = ["记得自己把东西放在哪里", "记得今天是几号或星期几", "能听懂口头的指令", "在与人交谈中能正确表达自己的想法", "能看着地图找到一个新地方", "到去过很多次的地方时，能认得路", "能预计天气的变化，并根据变化调整自己的计划", "对可能要发生的事情预先做好应对计划（未雨绸缪）", "保持工作和生活环境的整洁", "准确、有条不紊地记账而不出错", "能同时做两件事（比如一边看电视一边打毛线）", "烧饭或工作的同时能说话"];
const ecogOpts = [
  { label: "1 比 10 年前好，或跟 10 年前差不多", score: 1 },
  { label: "2 好像差一点，或偶尔差一点", score: 2 },
  { label: "3 肯定差一点", score: 3 },
  { label: "4 差多了，或明显减退", score: 4 }
];
save("ecog", {
  form_id: "ecog", name: "日常认知量表（Ecog，12 条）", version: 1, respondent_type: "informant",
  source: "《4.最新量表操作说明修订版》p7-8：12 条 1-4 级、NA；均分 1-4；最佳划界分 2.30（识痴呆，敏感性 80%/特异性 81%）、2.83（痴呆 vs 正常，特异性 95%）、1.54（MCI vs 正常，特异性 62%）",
  note: "总分 = 所有项目得分相加 ÷ 完成项目数（NA 不计）；1-4 级，越高越差。",
  items: ecogTexts.map(function (t, i) { return { item_id: "e" + (i + 1), text: t, type: "single", options: ecogOpts, allow_na: true, required: true }; }),
  scoring: {
    mode: "composite", version: 1,
    rules: [{ rule_id: "mean_score", type: "mean", inputs: ecogTexts.map(function (_, i) { return "e" + (i + 1); }) }],
    metrics: [{ key: "mean", label: "Ecog 均分", rule_id: "mean_score", unit: "分", primary: true }],
    cutoff: { metric: "mean", by: "total", bands: [
      { min: 0, max: 1.53, ref: "<1.54：未达任何界值" },
      { min: 1.54, max: 2.29, ref: "1.54-2.29：达到 MCI 鉴别界值 1.54" },
      { min: 2.3, max: 2.82, ref: "2.30-2.82：达到痴呆识别界值 2.30" },
      { min: 2.83, max: 4, ref: "≥2.83：达到痴呆 vs 正常高特异界值" }
    ] }
  }
});

/* ============ 7. ADAS-cog（12 项，0-75） ============ */
const adasItems = [
  { item_id: "wrecall_1", text: "单词回忆 第 1 次：未能回忆出的单词数（0-10）", type: "number", scored: false },
  { item_id: "wrecall_2", text: "单词回忆 第 2 次：未能回忆出的单词数（0-10）", type: "number", scored: false },
  { item_id: "wrecall_3", text: "单词回忆 第 3 次：未能回忆出的单词数（0-10）", type: "number", scored: false },
  { item_id: "naming_errors", text: "命名：12 物体 + 5 手指中命名不正确的件数（0-17）", type: "number", scored: false },
  { item_id: "cmd_errors", text: "指令：不正确操作步骤数（0-5）", type: "number", score_mode: "value" },
  { item_id: "construction_errors", text: "结构性练习：错误幅数（0-4；未作图/描图/部分/文字代替=5）", type: "number", score_mode: "value" },
  { item_id: "praxis_errors", text: "意向性练习：不正确步骤数（0-5）", type: "number", score_mode: "value" },
  { item_id: "orientation_errors", text: "定向：错误题数（0-8）", type: "number", score_mode: "value" },
  { item_id: "wrecog_1", text: "单词辨认 第 1 次：目标词答'否'的个数（0-12）", type: "number", scored: false },
  { item_id: "wrecog_2", text: "单词辨认 第 2 次：目标词答'否'的个数（0-12）", type: "number", scored: false },
  { item_id: "wrecog_3", text: "单词辨认 第 3 次：目标词答'否'的个数（0-12）", type: "number", scored: false },
  { item_id: "instruction_recall", text: "回忆测验指令（依第 7 项提醒次数：0 无 / 1 忘记 1 次 / 2 提醒 2 次 / 3 提醒 3-4 次 / 4 提醒 5-6 次 / 5 ≥7 次）", type: "single", options: opts(5), required: true },
  { item_id: "spoken_language", text: "口语能力（0 无 … 5 重度）", type: "single", options: opts(5), required: true },
  { item_id: "word_finding", text: "找词困难（0 无 … 5 重度；不包括第 2 项命名表现）", type: "single", options: opts(5), required: true },
  { item_id: "comprehension", text: "语言理解力（0 正常 … 5 重度）", type: "single", options: opts(5), required: true },
  { item_id: "attention", text: "注意力（0 无 … 5 重度）", type: "single", options: opts(5), required: true }
];
adasItems.forEach(function (it) {
  if (["wrecall_1", "wrecall_2", "wrecall_3", "naming_errors", "wrecog_1", "wrecog_2", "wrecog_3"].indexOf(it.item_id) >= 0) { it.score_mode = "value"; delete it.scored; }
});
save("adas_cog", {
  form_id: "adas_cog", name: "阿尔茨海默病评价量表—认知分表（ADAS-Cog，第 1 套，12 项）", version: 1, respondent_type: "clinician",
  source: "《6.ADAS-cog.pdf》p13-17：12 项，各项上限 10/5/5/5/5/8/12/5/5/5/5/5，合计 0-75【核算】；1-7 项现场施测，8-12 项观察者评定；无手册切点",
  note: "第 1、7 项为三次漏词/漏检数的平均数（mean 规则）；第 2 项按 17 件不正确数分 6 档；总分越高认知损害越重。",
  items: adasItems,
  scoring: {
    mode: "composite", version: 1,
    rules: [
      { rule_id: "mean_recall", type: "mean", inputs: ["wrecall_1", "wrecall_2", "wrecall_3"] },
      { rule_id: "band_naming", type: "band", input: "naming_errors", bands: [
        { max: 2, score: 0 }, { max: 5, score: 1 }, { max: 8, score: 2 }, { max: 11, score: 3 }, { max: 14, score: 4 }, { max: null, score: 5 }
      ] },
      { rule_id: "mean_recog", type: "mean", inputs: ["wrecog_1", "wrecog_2", "wrecog_3"] },
      { rule_id: "total_sum", type: "sum", inputs: ["mean_recall", "band_naming", "cmd_errors", "construction_errors", "praxis_errors", "orientation_errors", "mean_recog", "instruction_recall", "spoken_language", "word_finding", "comprehension", "attention"] }
    ],
    metrics: [{ key: "total", label: "ADAS-Cog 总分", rule_id: "total_sum", unit: "分", primary: true }]
  }
});

/* ============ 8. 逻辑记忆（延时回忆，0-25，教育分层） ============ */
save("logic_memory", {
  form_id: "logic_memory", name: "逻辑记忆测试（故事延时回忆）", version: 1, respondent_type: "clinician",
  source: "《1_AD临床前期SCD筛查量表》p21-22：只记录 30 分钟后延时回忆正确故事单元数，每单元 1 分，满分 25；≥16 年 ≤8 异常 / 8-15 年 ≤4 异常 / ≤7 年 ≤2 异常",
  items: [
    { item_id: "lm_immediate", text: "即时回忆：正确故事单元数（0-25，仅记录不计分）", type: "number", scored: false },
    { item_id: "lm_delayed", text: "30 分钟后延时回忆：正确故事单元数（0-25）", type: "number", score_mode: "value" }
  ],
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: ["lm_delayed"] }],
    metrics: [{ key: "total", label: "延时回忆得分", rule_id: "total_sum", unit: "分", primary: true }],
    cutoff: { metric: "total", by: "education_years", bands: [
      { min: 0, max: 7, label: "≤7 年", node: 2, rule: "le" },
      { min: 8, max: 15, label: "8-15 年", node: 4, rule: "le" },
      { min: 16, max: null, label: "≥16 年", node: 8, rule: "le" }
    ] }
  }
});

/* ============ 9. VFT 词语流畅性（1 分钟动物） ============ */
save("vft", {
  form_id: "vft", name: "词语流畅性测验（VFT，1 分钟动物命名）", version: 1, respondent_type: "clinician",
  source: "《4.最新量表操作说明修订版》p3：1 分钟内说动物名称；节点（≤为异常）初中 12 / 高中 13 / 大学 14",
  note: "手册按教育程度（初中/高中/大学）给节点；本配置按教育年限近似：≤9 年→初中 12、10-12 年→高中 13、≥13 年→大学 14（该映射为暂定，待组长确认）",
  items: [{ item_id: "vft_animals", text: "1 分钟内正确说出的动物名称个数", type: "number", score_mode: "value" }],
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: ["vft_animals"] }],
    metrics: [{ key: "total", label: "VFT 动物个数", rule_id: "total_sum", unit: "个", primary: true }],
    cutoff: { metric: "total", by: "education_years", bands: [
      { min: 0, max: 9, label: "初中（≤9 年）", node: 12, rule: "le" },
      { min: 10, max: 12, label: "高中（10-12 年）", node: 13, rule: "le" },
      { min: 13, max: null, label: "大学（≥13 年）", node: 14, rule: "le" }
    ] }
  }
});

/* ============ 10. STT 形状连线测验 ============ */
save("stt", {
  form_id: "stt", name: "形状连线测验（STT-A / STT-B）", version: 1, respondent_type: "clinician",
  source: "《4.最新量表操作说明修订版》p4-5：记录总耗时（秒），练习不计分；节点（≥为异常）：A 50-59 岁 70 / 60-69 岁 80 / 70-79 岁 100 秒；B 180 / 200 / 240 秒",
  note: "本配置只输出 A/B 耗时指标；按年龄节点的判定需按年龄分档（当前引擎 cutoff 仅支持单一指标，故不配置 cutoff，节点见 source）",
  items: [
    { item_id: "stt_a_practice", text: "STT-A 练习题耗时（秒，不计分）", type: "number", scored: false },
    { item_id: "stt_a_time", text: "STT-A 测验题耗时（秒）", type: "number", score_mode: "value" },
    { item_id: "stt_b_practice", text: "STT-B 练习题耗时（秒，不计分）", type: "number", scored: false },
    { item_id: "stt_b_time", text: "STT-B 测验题耗时（秒）", type: "number", score_mode: "value" }
  ],
  scoring: {
    mode: "composite", version: 1,
    rules: [{ rule_id: "a_time", type: "sum", inputs: ["stt_a_time"] }, { rule_id: "b_time", type: "sum", inputs: ["stt_b_time"] }],
    metrics: [
      { key: "stt_a", label: "STT-A 耗时", rule_id: "a_time", unit: "秒", primary: true },
      { key: "stt_b", label: "STT-B 耗时", rule_id: "b_time", unit: "秒" }
    ]
  }
});

/* ============ 11. MES 记忆与执行功能量表 ============ */
save("mes", {
  form_id: "mes", name: "记忆与执行功能量表（MES）", version: 1, respondent_type: "clinician",
  source: "《4.最新量表操作说明修订版》p5-6：7 题，满分 100（10×3+10+10+10+20+10+10）；界值 75 分（所有教育程度）",
  items: [
    { item_id: "mes_1a", text: "第 1 题 三试学习句（第 1 遍，要点数 0-10）", type: "number", score_mode: "value" },
    { item_id: "mes_1b", text: "第 1 题 三试学习句（第 2 遍，0-10）", type: "number", score_mode: "value" },
    { item_id: "mes_1c", text: "第 1 题 三试学习句（第 3 遍，0-10）", type: "number", score_mode: "value" },
    { item_id: "mes_2", text: "第 2 题 流畅性（厨房里有的东西，30 秒，0-10）", type: "number", score_mode: "value" },
    { item_id: "mes_3", text: "第 3 题 扣指（矛盾刺激，满分 10，错一个扣 1 分）", type: "number", score_mode: "value" },
    { item_id: "mes_4", text: "第 4 题 短延迟回忆（0-10）", type: "number", score_mode: "value" },
    { item_id: "mes_5", text: "第 5 题 手指结构（5 小项，满分 20）", type: "number", score_mode: "value" },
    { item_id: "mes_6", text: "第 6 题 扣指（敲-不敲，满分 10，错一个扣 1 分）", type: "number", score_mode: "value" },
    { item_id: "mes_7", text: "第 7 题 长延迟回忆（0-10）", type: "number", score_mode: "value" }
  ],
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: ["mes_1a", "mes_1b", "mes_1c", "mes_2", "mes_3", "mes_4", "mes_5", "mes_6", "mes_7"] }],
    metrics: [{ key: "total", label: "MES 总分", rule_id: "total_sum", unit: "分", primary: true }],
    cutoff: { metric: "total", by: "total", bands: [{ min: 0, max: 100, label: "所有教育程度", node: 75, rule: "le" }] }
  }
});

/* ============ 12. BNT 波士顿命名（30 词） ============ */
const bntWords = ["树", "笔", "剪刀", "花", "锯子", "扫把", "冬菇", "衣架", "轮椅", "骆驼", "羽毛球拍", "蜗牛", "海马", "飞标", "口琴", "犀牛", "冰屋", "仙人掌", "扶手电梯", "竖琴", "听诊器", "金字塔", "漏斗", "手风琴", "圆规", "三脚架", "钳", "花棚", "量角器", "算盘"];
save("bnt", {
  form_id: "bnt", name: "波士顿命名测验（BNT，30 项）", version: 1, respondent_type: "clinician",
  source: "《4.最新量表操作说明修订版》p3-4：20 秒内正确命名给分；节点（≤为异常）初中 19 / 高中 21 / 大学 22",
  note: "手册按教育程度（初中/高中/大学）给节点，本配置按教育年限近似：≤9 年→19、10-12 年→21、≥13 年→22（暂定）。条目 30 个为 SCD 册 p16-17 的 30 词。",
  items: bntWords.map(function (w, i) {
    return { item_id: "b" + (i + 1), text: "命名：" + w, type: "single", options: [{ label: "正确", score: 1 }, { label: "错误", score: 0 }], required: true };
  }),
  scoring: {
    mode: "sum", version: 1,
    rules: [{ rule_id: "total_sum", type: "sum", inputs: bntWords.map(function (_, i) { return "b" + (i + 1); }) }],
    metrics: [{ key: "total", label: "BNT 正确命名数", rule_id: "total_sum", unit: "个", primary: true }],
    cutoff: { metric: "total", by: "education_years", bands: [
      { min: 0, max: 9, label: "初中（≤9 年）", node: 19, rule: "le" },
      { min: 10, max: 12, label: "高中（10-12 年）", node: 21, rule: "le" },
      { min: 13, max: null, label: "大学（≥13 年）", node: 22, rule: "le" }
    ] }
  }
});

/* ============ 13. AVLT-H ============ */
save("avlt_h", {
  form_id: "avlt_h", name: "听觉词语学习测验（AVLT-H）", version: 1, respondent_type: "clinician",
  source: "《4.最新量表操作说明修订版》p3：每对 1 分；即刻/延迟每次满分 12；再认总分=24-错误数；节点（≤为异常）：50-59 岁 5 / 60-69 岁 4 / 70-79 岁 3；再认 20 / 19 / 18",
  note: "cutoff 以 20 分钟延迟回忆（n5）按年龄分层；再认节点 20/19/18 见 source（单一 cutoff 仅支持一个指标）。",
  items: [
    { item_id: "n1", text: "N1 即刻回忆正确数（0-12）", type: "number", score_mode: "value" },
    { item_id: "n2", text: "N2 即刻回忆正确数（0-12）", type: "number", score_mode: "value" },
    { item_id: "n3", text: "N3 即刻回忆正确数（0-12）", type: "number", score_mode: "value" },
    { item_id: "n4", text: "N4 5 分钟延迟回忆正确数（0-12）", type: "number", score_mode: "value" },
    { item_id: "n5", text: "N5 20 分钟延迟回忆正确数（0-12）", type: "number", score_mode: "value" },
    { item_id: "n7", text: "N7 再认正确数（24-错误数，0-24）", type: "number", score_mode: "value" }
  ],
  scoring: {
    mode: "composite", version: 1,
    rules: [
      { rule_id: "immediate_sum", type: "sum", inputs: ["n1", "n2", "n3"] },
      { rule_id: "delay_20min", type: "sum", inputs: ["n5"] },
      { rule_id: "recognition", type: "sum", inputs: ["n7"] }
    ],
    metrics: [
      { key: "delay_20min", label: "20 分钟延迟回忆", rule_id: "delay_20min", unit: "分", primary: true },
      { key: "immediate_sum", label: "即刻回忆 3 次合计", rule_id: "immediate_sum", unit: "分" },
      { key: "recognition", label: "再认正确数", rule_id: "recognition", unit: "分" }
    ],
    cutoff: { metric: "delay_20min", by: "age_years", bands: [
      { min: 50, max: 59, label: "50-59 岁", node: 5, rule: "le" },
      { min: 60, max: 69, label: "60-69 岁", node: 4, rule: "le" },
      { min: 70, max: 79, label: "70-79 岁", node: 3, rule: "le" }
    ] }
  }
});

/* ============ 14. NPI（12 项，频率 x 严重度） ============ */
const npiDomains = ["妄想", "幻觉", "激越/攻击性", "抑郁/心境恶劣", "焦虑", "情感高涨/欣快", "情感淡漠", "去抑制", "易激惹/不稳定", "异常运动行为", "睡眠/夜间行为", "食欲和进食障碍"];
const npiItems = [];
for (let i = 1; i <= 12; i++) {
  npiItems.push({ item_id: "f" + i, text: npiDomains[i - 1] + "：发生频率（0 无 / 1 偶尔 / 2 经常 / 3 频繁 / 4 十分频繁）", type: "number", score_mode: "value" });
  npiItems.push({ item_id: "s" + i, text: npiDomains[i - 1] + "：严重度（0 无 / 1 轻 / 2 中 / 3 重）", type: "number", score_mode: "value" });
  npiItems.push({ item_id: "d" + i, text: npiDomains[i - 1] + "：照料者苦恼程度（0-5）", type: "number", score_mode: "value" });
}
const npiRules = [];
for (let i = 1; i <= 12; i++) npiRules.push({ rule_id: "prod_" + i, type: "product", inputs: ["f" + i, "s" + i] });
npiRules.push({ rule_id: "total_sum", type: "sum", inputs: Array.from({ length: 12 }, function (_, i) { return "prod_" + (i + 1); }) });
npiRules.push({ rule_id: "distress_sum", type: "sum", inputs: Array.from({ length: 12 }, function (_, i) { return "d" + (i + 1); }) });
save("npi", {
  form_id: "npi", name: "神经精神量表（NPI，12 项）", version: 1, respondent_type: "informant",
  source: "《4.最新量表操作说明修订版》p7：频率 A(1-4) × 严重度 B(1-3) = 单项分；照料者苦恼 0-5；由知情者完成",
  note: "本配置用 频率 0-4 / 严重度 0-3 / 苦恼 0-5 的数值录入；单项分 = 频率×严重度（product），总分 0-144；苦恼总分 0-60 单独输出。",
  items: npiItems,
  scoring: {
    mode: "composite", version: 1,
    rules: npiRules,
    metrics: [
      { key: "total", label: "NPI 总分（A×B 之和）", rule_id: "total_sum", unit: "分", primary: true },
      { key: "distress", label: "照料者苦恼总分", rule_id: "distress_sum", unit: "分" }
    ]
  }
});

/* ============ 15. 爱丁堡利手量表 ============ */
const handActs = ["写字", "画画", "扔东西", "用剪子", "刷牙", "用刀子", "用勺子", "梳头", "划火柴", "打开瓶盖"];
save("handedness", {
  form_id: "handedness", name: "爱丁堡利手量表", version: 1, respondent_type: "self",
  source: "《4.最新量表操作说明修订版》p2：结果 = 两侧差值（右-左）×5；<-40 左利手 / -40~+40 双利手 / >+40 右利手",
  note: "每个动作原始分：左手=-2，右手=+2，双手均可=0（即每项=右得分-左得分）；指数=10 项之和×5（edinburgh.index 插件）。",
  items: handActs.map(function (a, i) {
    return { item_id: "h" + (i + 1), text: a, type: "single", options: [{ label: "左手", score: -2 }, { label: "右手", score: 2 }, { label: "双手均可", score: 0 }], required: true };
  }),
  scoring: {
    mode: "composite", version: 1,
    rules: [{ rule_id: "index", type: "formula", fn: "edinburgh.index", inputs: handActs.map(function (_, i) { return "h" + (i + 1); }) }],
    metrics: [{ key: "index", label: "利手指数", rule_id: "index", primary: true }],
    cutoff: { metric: "index", by: "total", bands: [
      { min: -100, max: -41, ref: "< -40：左利手" },
      { min: -40, max: 40, ref: "-40 ~ +40：双利手" },
      { min: 41, max: 100, ref: "> +40：右利手" }
    ] }
  }
});

console.log("phase2 schemas generated:", Object.keys(outs).join(", "));
