// 机会模块的离线校验：迁移文件必须只含一条可在线执行的语句，提示词必须存在且契约字段齐全。
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { migrationPlan } from "../../../scripts/migration-safety.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
const migrations = path.join(dir, "..", "migrations");

test("机会模块的迁移每条都只做一件可在线执行的事", () => {
  const files = readdirSync(migrations).filter((name) => name.endsWith(".sql")).sort();
  assert.ok(files.length > 0, "should have migrations");
  for (const name of files) {
    const text = readFileSync(path.join(migrations, name), "utf8");
    const plan = migrationPlan(text);
    assert.ok(plan.kind === "transaction" || plan.kind === "index", `${name}: unexpected plan ${plan.kind}`);
  }
});

test("机会提炼与验证的提示词存在，且契约键齐全", () => {
  const prompts = path.join(dir, "..", "..", "..", "industry", "prompts");
  const extract = readFileSync(path.join(prompts, "opportunity-extract.md"), "utf8");
  const validate = readFileSync(path.join(prompts, "opportunity-validate.md"), "utf8");
  for (const key of ["signals", "opportunities", "cases", "signalIndexes", "demandEvidence", "evidenceLevel"]) {
    assert.match(extract, new RegExp(key), `opportunity-extract should mention ${key}`);
  }
  for (const key of ["assumption", "uncertainty", "where", "howMany", "methods", "continueIf", "reevaluateIf"]) {
    assert.match(validate, new RegExp(key), `opportunity-validate should mention ${key}`);
  }
});

test("四大分类固定为四类，不增加第五类", async () => {
  const { CATEGORY_KEYS } = await import("../backend/schema.ts");
  assert.deepEqual(
    [...CATEGORY_KEYS].sort(),
    ["ai-practice", "growth", "opportunity", "product-case"],
  );
});
