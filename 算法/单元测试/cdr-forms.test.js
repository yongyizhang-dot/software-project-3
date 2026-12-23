import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSchema } from "../src/validate.js";
import { loadSchema } from "./helpers.js";

test("CDR 知情者卷：完整条目、全部不计分、含跳转", function () {
  const schema = loadSchema("cdr_informant");
  assert.deepEqual(validateSchema(schema), []);
  assert.equal(schema.version, 2);
  assert.equal(schema.items.length, 55, "知情者访谈应覆盖手册 p1-p4 的全部条目");
  assert.ok(schema.items.every(function (i) { return i.scored === false; }), "访谈条目不得参与计分");
  const sections = {};
  schema.items.forEach(function (i) { sections[i.section] = (sections[i.section] || 0) + 1; });
  assert.equal(sections["记忆"], 17);
  assert.equal(sections["定向"], 8);
  assert.equal(sections["判断"], 6);
  assert.equal(sections["社会活动"], 12);
  assert.equal(sections["家务与爱好"], 7);
  assert.equal(sections["个人自理"], 5);
  const q1 = schema.items.find(function (i) { return i.item_id === "b4_1"; });
  assert.ok(q1.goto && q1.goto.length === 2, "社会活动第 1 题应有跳转规则");
  assert.deepEqual(q1.goto.map(function (g) { return g.to; }), ["b4_3", "b4_4"]);
});

test("CDR 受试者卷：完整条目、全部不计分", function () {
  const schema = loadSchema("cdr_patient");
  assert.deepEqual(validateSchema(schema), []);
  assert.equal(schema.version, 2);
  assert.equal(schema.items.length, 29);
  assert.ok(schema.items.every(function (i) { return i.scored === false; }));
  const sections = {};
  schema.items.forEach(function (i) { sections[i.section] = (sections[i.section] || 0) + 1; });
  assert.equal(sections["记忆"], 11);
  assert.equal(sections["定向"], 8);
  assert.equal(sections["判断"], 10);
});
