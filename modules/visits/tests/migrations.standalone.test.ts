// 访问统计模块的离线校验：迁移文件必须只含一条可在线执行的语句。
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { migrationPlan } from "../../../scripts/migration-safety.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
const migrations = path.join(dir, "..", "migrations");

test("访问统计的迁移每条都只做一件可在线执行的事", () => {
  const files = readdirSync(migrations).filter((name) => name.endsWith(".sql")).sort();
  assert.ok(files.length > 0, "should have migrations");
  for (const name of files) {
    const text = readFileSync(path.join(migrations, name), "utf8");
    const plan = migrationPlan(text);
    assert.ok(plan.kind === "transaction" || plan.kind === "index", `${name}: unexpected plan ${plan.kind}`);
  }
});
