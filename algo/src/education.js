// 教育分层工具：把"教育年限"映射为"教育程度"（MoCA-B 按程度分层）
//
// 手册依据：
//   MMSE   节点按教育年限：文盲 17 / 1-6 年 20 / >6 年 24（《最新量表操作说明修订版》p2-3）
//   MoCA-B 节点按教育程度：文盲、小学 19 / 中学 22 / 大学 24（《最新量表操作说明修订版》p12）
//
// 年限 -> 程度的映射为本模块约定（手册未直接给出边界），需由组长确认后固定：
//   0 年 -> 文盲；1-6 年 -> 小学；7-12 年 -> 中学；>12 年 -> 大学

export const EDU_LEVELS = ["文盲", "小学", "中学", "大学"];

export function resolveEducation(subject) {
  const s = subject || {};
  let level = s.edu_level || null;
  const years = (typeof s.edu_years === "number") ? s.edu_years : null;
  if (!level && years !== null) {
    if (years <= 0) level = "文盲";
    else if (years <= 6) level = "小学";
    else if (years <= 12) level = "中学";
    else level = "大学";
  }
  return { years: years, level: level, source: s.edu_level ? "explicit" : (years !== null ? "derived" : "missing") };
}
