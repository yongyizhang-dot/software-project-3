// 算法模块单元测试总入口：逐个运行 *.test.js，汇总通过/失败组数并给出退出码。
// 用法：cd 算法 && node 单元测试/run-all.mjs
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const files = readdirSync(here).filter(function (f) { return f.endsWith(".test.js"); }).sort();

let totalPass = 0;
let totalFail = 0;
const rows = [];
for (const f of files) {
  const r = spawnSync(process.execPath, [join(here, f)], { encoding: "utf8" });
  const out = (r.stdout || "") + "\n" + (r.stderr || "");
  const p = Number((out.match(/^(?:ℹ|#)\s*pass\s+(\d+)/m) || [])[1] || 0);
  const fl = Number((out.match(/^(?:ℹ|#)\s*fail\s+(\d+)/m) || [])[1] || 0);
  totalPass += p;
  totalFail += fl;
  rows.push({ file: f, pass: p, fail: fl, exit: r.status });
  console.log((fl === 0 && r.status === 0 ? "[PASS] " : "[FAIL] ") + f + "  pass=" + p + " fail=" + fl);
}

console.log("\n== 汇总 ==");
console.log("测试文件数: " + files.length);
console.log("用例通过: " + totalPass + " / 失败: " + totalFail);
console.log("Node: " + process.version + "  平台: " + process.platform);
process.exit(totalFail === 0 && rows.every(function (x) { return x.exit === 0; }) ? 0 : 1);
