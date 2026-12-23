// 具名插件：声明式规则无法表达的计算
// 只允许白名单内的函数被配置引用（validate.js 会检查），避免配置里出现可执行代码。

function toMinutes(t) {
  // "HH:MM" -> 分钟；也接受 "H:MM"
  if (typeof t !== "string") return NaN;
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return NaN;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

// PSQI 成分 D：睡眠效率 = 实际睡眠时长 / 卧床时长 x 100%
// 卧床时长 = 起床时间 - 上床时间；跨午夜时加 24 小时。
// 返回四舍五入后的整数百分比（手册按整数区间分档）。
export function psqiSleepEfficiency(v) {
  const bed = toMinutes(v.q1);
  const wake = toMinutes(v.q3);
  const hours = num(v.q4);
  if (!Number.isFinite(bed) || !Number.isFinite(wake) || !Number.isFinite(hours)) return null;
  let inBed = wake - bed;
  if (inBed <= 0) inBed += 24 * 60;
  if (inBed <= 0) return null;
  const efficiency = Math.round((hours * 60 / inBed) * 100);
  return efficiency;
}

// CDR 整体评分（global CDR）
// 手册依据：《5.CDR.pdf》p7「CDR整体评分(global CDR)」1-5 条规则
//   1. 记忆（M）为主要项目，其他 5 项为次要项目
//   2. 当 M=0.5，CDR 不等于 0，只能等于 0.5 或 1
//   3. CDR=M 的四种情形（至少 3 个次要项目与 M 相同 / 1-2 个相同且两侧各不超过 2 个 /
//      3 个在一侧另 2 个在另一侧 / 至少 3 个次要项目为 0 且 M=0.5 / 只有 1 个次要项目>=0.5 且 M=0）
//   4. CDR 不等于 M 的四种情形（3 个及以上次要项目大于或小于 M 取多数 / M=0.5 且 3 个及以上次要项目>=1 则 1 /
//      M=0 且 2 个及以上次要项目>=0.5 则 0.5 / M>=1 且大多数次要项目为 0 则 0.5）
//   5. 就近联合原则：取与 M 最接近的次要项目分数
export function cdrGlobal(v) {
  const keys = ["ori", "jud", "soc", "hom", "self"];
  const M = num(v.mem);
  const sec = keys.map(function (k) { return num(v[k]); });
  if (!Number.isFinite(M) || sec.some(function (s) { return !Number.isFinite(s); })) return null;

  const above = sec.filter(function (s) { return s > M; }).length;
  const below = sec.filter(function (s) { return s < M; }).length;
  const eq = sec.filter(function (s) { return s === M; }).length;
  const zeros = sec.filter(function (s) { return s === 0; }).length;
  const geHalf = sec.filter(function (s) { return s >= 0.5; }).length;
  const geOne = sec.filter(function (s) { return s >= 1; }).length;

  function majority() {
    const counts = {};
    sec.forEach(function (s) { counts[s] = (counts[s] || 0) + 1; });
    let best = null;
    Object.keys(counts).forEach(function (k) {
      const val = Number(k);
      const c = counts[k];
      if (best === null) { best = { val: val, c: c }; return; }
      if (c > best.c) { best = { val: val, c: c }; return; }
      if (c === best.c) {
        const dNew = Math.abs(val - M);
        const dOld = Math.abs(best.val - M);
        if (dNew < dOld) best = { val: val, c: c };
        else if (dNew === dOld && val > best.val) best = { val: val, c: c };
      }
    });
    return best === null ? null : best.val;
  }

  function closest() {
    let best = null;
    sec.forEach(function (s) {
      const d = Math.abs(s - M);
      if (best === null || d < best.d || (d === best.d && s > best.val)) best = { val: s, d: d };
    });
    return best === null ? null : best.val;
  }

  // 优先级（手册条文存在交叠，本实现固定为：M=0/0.5 的特例先于通用规则，
  // 通用规则先于多数原则，最后才是就近联合）：
  //   4.2 -> 4.3 -> 3.4 -> 3.5 -> 4.4 -> 3.1 -> 3.2 -> 3.3 -> 4.1 -> 5
  let result = null;
  if (M === 0.5 && geOne >= 3) result = 1;
  else if (M === 0 && geHalf >= 2) result = 0.5;
  else if (zeros >= 3 && M === 0.5) result = 0.5;
  else if (geHalf === 1 && M === 0) result = 0;
  else if (M >= 1 && zeros >= 3) result = 0.5;
  else if (eq >= 3) result = M;
  else if (eq >= 1 && eq <= 2 && above <= 2 && below <= 2) result = M;
  else if ((below === 3 && above === 2) || (above === 3 && below === 2)) result = M;
  else if (above >= 3 || below >= 3) result = majority();
  else result = closest();

  if (result === null) return null;
  if (M === 0.5) result = Math.max(0.5, result);
  return result;
}

// 爱丁堡利手指数：结果 = 两侧差值（右 - 左）x 5
// 条目原始分约定：左手 = -2，右手 = +2，双手均可 = 0（即每项"右得分 - 左得分"）
// 手册依据：《4.最新量表操作说明修订版》p2「结果=两侧差值（右-左）x5」
export function edinburghIndex(v) {
  let diff = 0;
  Object.keys(v).forEach(function (k) {
    const n = Number(v[k]);
    if (Number.isFinite(n)) diff += n;
  });
  return diff * 5;
}

export const PLUGINS = {
  "psqi.sleep_efficiency": psqiSleepEfficiency,
  "cdr.global": cdrGlobal,
  "edinburgh.index": edinburghIndex
};

export const PLUGIN_NAMES = Object.keys(PLUGINS);
