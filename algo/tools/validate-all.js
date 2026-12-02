// 启动期配置自检（对应《数据与接口约定》E3）：逐份加载 schemas 并校验
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { validateSchema } from "../src/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "schemas");
let failed = 0;
readdirSync(dir).filter(function (f) { return f.endsWith(".json"); }).sort().forEach(function (f) {
  const schema = JSON.parse(readFileSync(join(dir, f), "utf8"));
  const errors = validateSchema(schema);
  if (errors.length === 0) {
    console.log("[OK]   " + f + "  (" + schema.items.length + " 条目)");
  } else {
    failed++;
    console.log("[FAIL] " + f);
    errors.forEach(function (e) { console.log("       " + e.path + "  " + e.message); });
  }
});
if (failed > 0) { console.log("\n共 " + failed + " 份配置不合法"); process.exit(1); }
console.log("\n全部配置通过校验");
