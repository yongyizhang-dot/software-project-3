import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { scoreResponse } from "../src/score.js";

const here = dirname(fileURLToPath(import.meta.url));

export function loadSchema(name) {
  const p = join(here, "..", "schemas", name + ".json");
  return JSON.parse(readFileSync(p, "utf8"));
}

export function buildResponse(schema, values) {
  const answers = schema.items.map(function (item) {
    if (Object.prototype.hasOwnProperty.call(values, item.item_id)) {
      return { item_id: item.item_id, value: values[item.item_id], state: "answered" };
    }
    return { item_id: item.item_id, value: null, state: "unanswered" };
  });
  return { response_uuid: "resp-" + schema.form_id, form_id: schema.form_id, answers: answers, updated_at: "2026-12-02T10:00:00+08:00" };
}

export function score(schema, values, subject) {
  return scoreResponse(buildResponse(schema, values), schema, subject || {});
}

export function ruleValue(result, ruleId) {
  const found = result.detail.filter(function (d) { return d.rule_id === ruleId; });
  return found.length ? found[0].value : undefined;
}

export function metric(result, key) {
  const m = result.metrics.filter(function (x) { return x.key === key; });
  return m.length ? m[0].value : undefined;
}

// 构造指定正确条数的 MMSE 答卷
export function mmseAll(label, count) {
  const schema = loadSchema("mmse");
  const values = {};
  schema.items.forEach(function (item, i) {
    const ok = i < count;
    values[item.item_id] = label === "正确" ? (ok ? "正确" : "错误") : (ok ? "错误" : "正确");
  });
  return values;
}

// 按目标总分构造合法的 MoCA-B 答卷（按各计分单元上限拆解）
export function mocaValues(target) {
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
  ["orient_time", "orient_year", "orient_month", "orient_weekday", "orient_place", "orient_city"].forEach(function (id, i) {
    values[id] = i < o ? "正确" : "错误";
  });
  ["abs_train", "abs_drum", "abs_direction"].forEach(function (id, i) {
    values[id] = i < a ? "正确" : "错误";
  });
  ["naming_zebra", "naming_peacock", "naming_tiger", "naming_butterfly"].forEach(function (id, i) {
    values[id] = i < n ? "正确" : "错误";
  });
  return values;
}
