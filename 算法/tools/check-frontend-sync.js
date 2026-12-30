// 前端计分引擎拷贝一致性校验：前端 app/src/lib/scoring 与 算法 src / integration/schemas.js 是否一致
// 用法：cd 算法 && node tools/check-frontend-sync.js（或 npm run sync:check）
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const algo = join(here, "..");
const fe = join(algo, "..", "前端", "app", "src", "lib", "scoring");

const PAIRS = [
  ["score.js", join(algo, "src", "score.js")],
  ["plugins.js", join(algo, "src", "plugins.js")],
  ["validate.js", join(algo, "src", "validate.js")],
  ["education.js", join(algo, "src", "education.js")],
  ["uuid.js", join(algo, "src", "uuid.js")],
  ["schemas.js", join(algo, "integration", "schemas.js")]
];

if (!existsSync(fe)) {
  console.log("[SKIP] 未找到前端目录：" + fe);
  process.exit(0);
}

let bad = 0;
function norm(s) { return s.replace(/\r\n/g, "\n"); }
for (const [name, algoPath] of PAIRS) {
  const fePath = join(fe, name);
  if (!existsSync(fePath)) { console.log("[FAIL] 前端缺少 " + name); bad++; continue; }
  const same = norm(readFileSync(fePath, "utf8")) === norm(readFileSync(algoPath, "utf8"));
  console.log((same ? "[OK]   " : "[FAIL] ") + "前端 " + name + (same ? " == 算法侧" : " != 算法侧（需要重新拷贝）"));
  if (!same) bad++;
}

// 版本/配置数一致性
const schemasText = readFileSync(join(algo, "integration", "schemas.js"), "utf8");
const ids = [...schemasText.matchAll(/"form_id":\s*"([^"]+)"/g)].map(m => m[1]);
const uniq = [...new Set(ids)];
console.log("算法配置数：" + uniq.length + "（" + uniq.join(", ") + "）");
const feSchemas = readFileSync(join(fe, "schemas.js"), "utf8");
const feIds = [...new Set([...feSchemas.matchAll(/"form_id":\s*"([^"]+)"/g)].map(m => m[1]))];
console.log("前端配置数：" + feIds.length);
if (uniq.length !== feIds.length) { console.log("[FAIL] 配置数量不一致"); bad++; }

if (bad === 0) { console.log("\n同步校验通过：前端引擎与算法 v1.0.0 一致（" + uniq.length + " 份配置）"); process.exit(0); }
console.log("\n同步校验失败：共 " + bad + " 项不一致");
process.exit(1);
