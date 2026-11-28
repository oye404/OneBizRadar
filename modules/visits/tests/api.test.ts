// 信标接口与后台读数的线上的行为：非法输入静默丢弃（不落库）、超频 429、超大 413，
// 后台读数要管理员会话，days 越界钳制。限流按注入的 remoteAddress 分开，互不影响。
import { tag } from "../../../tests/setup.ts";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { buildApp } from "../../../apps/api/src/app.ts";
import { installModules } from "@onebizradar/backend/modules";
import { passwordLogin, SESSION_COOKIE } from "@onebizradar/backend/admin/auth";
import { config } from "@onebizradar/backend/config";
import { closeDb, sql } from "@onebizradar/backend/db";
import { beijingDate } from "@onebizradar/contracts/time";
import { recordVisit, visitsSummary } from "../backend/store.ts";
import visitsServer from "../server.ts";

installModules([visitsServer]);
const app = await buildApp();
after(async () => {
  await app.close();
  await closeDb();
});

const ID = `beacon-test-visitor-${tag()}`;
const track = (payload: object, ip = `198.51.100.${tag().length % 200 + 10}`) =>
  app.inject({ method: "POST", url: "/api/site/track", payload, remoteAddress: ip });

test("合法信标落库：pv 与访客各占一行，页面进热榜", async () => {
  const status = await track({ id: ID, path: "/?from=rss#top" });
  assert.equal(status.statusCode, 204);
  const day = beijingDate(new Date());
  const [days] = await sql<{ pv: string }[]>`SELECT pv::text AS pv FROM visits_days WHERE day = ${day}`;
  assert.ok(Number(days?.pv) >= 1, "visits_days should have today's row");
  const [pages] = await sql<{ path: string; pv: string }[]>`SELECT path, pv::text AS pv FROM visits_pages WHERE day = ${day} AND path = '/'`;
  assert.equal(pages?.path, "/");
  assert.ok(Number(pages?.pv) >= 1);
});

test("非法输入静默丢弃：同样回 204，但不落库", async () => {
  const day = beijingDate(new Date());
  const before = await sql<{ n: string }[]>`SELECT count(*)::text AS n FROM visits_pages WHERE day = ${day}`;
  for (const payload of [
    { id: "short", path: "/" }, // 编号太短
    { id: ID, path: "not-a-path" }, // 不是以 / 开头
    { id: ID, path: "/api/v1/items" }, // 接口路径
    { id: ID, path: "/admin/runs" }, // 后台路径
    { id: ID, path: "/logo.png" }, // 资产
    { path: "/" }, // 缺编号
    {},
  ]) {
    const res = await track(payload);
    assert.equal(res.statusCode, 204);
  }
  const afterRows = await sql<{ n: string }[]>`SELECT count(*)::text AS n FROM visits_pages WHERE day = ${day}`;
  assert.equal(afterRows[0]?.n, before[0]?.n);
});

test("同一地址每分钟超过 60 次回 429", async () => {
  const ip = `198.51.100.${200 + (tag().length % 50)}`;
  const payload = { id: ID, path: "/rate" };
  const statuses: number[] = [];
  for (let i = 0; i < 61; i += 1) statuses.push((await track(payload, ip)).statusCode);
  assert.equal(statuses.slice(0, 60).every((s) => s === 204), true);
  assert.equal(statuses[60], 429);
});

test("超过 1KB 的信标回 413", async () => {
  const res = await track({ id: ID, path: `/${"x".repeat(2000)}` });
  assert.equal(res.statusCode, 413);
});

test("后台读数要管理员会话；days 越界钳到 90；聚合与库里的数据一致", async () => {
  const anonymous = await app.inject({ method: "GET", url: "/api/admin/visits" });
  assert.equal(anonymous.statusCode, 401);

  const now = new Date();
  await recordVisit({ path: "/seed-a", visitor: `seed-${tag()}-1`, now });
  await recordVisit({ path: "/seed-a", visitor: `seed-${tag()}-2`, now });
  await recordVisit({ path: "/seed-b", visitor: `seed-${tag()}-1`, now });

  config.adminPassword = "visits-admin-test-password";
  const { token } = await passwordLogin(config.adminPassword, "/admin", "test");
  const cookie = `${SESSION_COOKIE}=${token}`;
  const clamped = await app.inject({ method: "GET", url: "/api/admin/visits?days=500", headers: { cookie } });
  assert.equal(clamped.statusCode, 200);
  const summary = clamped.json();
  assert.equal(summary.days.length, 90);
  assert.ok(summary.total.pv >= 3);
  const paths = summary.topPages.map((p: { path: string }) => p.path);
  assert.ok(paths.includes("/seed-a"));
  const expected = await visitsSummary(90, now);
  assert.deepEqual(summary.total.uv, expected.total.uv);
});
