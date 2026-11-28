// 计数与汇总的约定：pv 逐次累加，访客在北京日里只算一次；缺失日补零；
// 热门页面按范围内汇总；保留清理只删明细、不动每日总量。
// 全部用固定的 now，不依赖运行机器的时区，也不依赖运行时刻。
import { tag } from "../../../tests/setup.ts";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { closeDb, sql } from "@onebizradar/backend/db";
import { pruneVisits, recordVisit, visitsSummary } from "../backend/store.ts";

after(closeDb);

const V = (n: string) => `visitor-${tag()}-${n}`;

test("同一访客同一天 pv 累加、uv 只算一次", async () => {
  const now = new Date("2026-11-28T02:00:00Z");
  const visitor = V("repeat");
  await recordVisit({ path: "/opportunities", visitor, now });
  await recordVisit({ path: "/opportunities", visitor, now });
  const s = await visitsSummary(3, now);
  assert.equal(s.today?.pv, 2);
  assert.equal(s.today?.uv, 1);
  assert.equal(s.total.pv, 2);
  assert.equal(s.total.uv, 1);
});

test("访问归属北京日：UTC 17:30 属于次日的北京日", async () => {
  const now = new Date("2026-11-20T17:30:00Z");
  await recordVisit({ path: "/", visitor: V("tz"), now });
  const s = await visitsSummary(1, now);
  assert.deepEqual(s.days.map((d) => d.day), ["2026-11-21"]);
  assert.equal(s.today?.pv, 1);
});

test("范围内的缺失日期补零，不缺的如实给出", async () => {
  const now = new Date("2026-12-05T06:00:00Z");
  await recordVisit({ path: "/", visitor: V("gap"), now });
  const s = await visitsSummary(5, now);
  assert.equal(s.days.length, 5);
  assert.deepEqual(s.days.map((d) => d.pv), [0, 0, 0, 0, 1]);
});

test("热门页面按范围内汇总排序，并列时按路径稳定排序", async () => {
  const day1 = new Date("2027-01-06T01:00:00Z");
  const day2 = new Date("2027-01-07T01:00:00Z");
  await recordVisit({ path: "/a", visitor: V("top-a1"), now: day1 });
  await recordVisit({ path: "/a", visitor: V("top-a2"), now: day2 });
  await recordVisit({ path: "/b", visitor: V("top-b"), now: day1 });
  await recordVisit({ path: "/c", visitor: V("top-c1"), now: day1 });
  await recordVisit({ path: "/c", visitor: V("top-c2"), now: day2 });
  const s = await visitsSummary(3, day2);
  assert.deepEqual(s.topPages.map((p) => p.path), ["/a", "/c", "/b"]);
  assert.deepEqual(s.topPages.map((p) => p.pv), [2, 2, 1]);
});

test("跨日的访客在范围合计里去重", async () => {
  const day1 = new Date("2027-02-06T01:00:00Z");
  const day2 = new Date("2027-02-07T01:00:00Z");
  const roamer = V("roamer");
  await recordVisit({ path: "/", visitor: roamer, now: day1 });
  await recordVisit({ path: "/starred", visitor: roamer, now: day2 });
  await recordVisit({ path: "/", visitor: V("single"), now: day2 });
  const s = await visitsSummary(7, day2);
  assert.equal(s.total.uv, 2);
  const day2Row = s.days.find((d) => d.day === "2027-02-07");
  assert.equal(day2Row?.pv, 2);
  assert.equal(day2Row?.uv, 2);
});

test("保留清理删明细，每日总量原样保留", async () => {
  const now = new Date("2026-03-01T00:00:00Z");
  const old = new Date("2025-08-14T00:00:00Z"); // 比 now 早 199 天，超过 180 天的保留期
  const visitor = V("old");
  await recordVisit({ path: "/gone", visitor, now: old });
  const before = await sql<{ pv: string }[]>`SELECT pv::text AS pv FROM visits_days WHERE day = '2025-08-14'`;
  const cut = await pruneVisits(now);
  const leftPages = await sql<{ n: string }[]>`SELECT count(*)::text AS n FROM visits_pages WHERE day = '2025-08-14'`;
  const leftVisitors = await sql<{ n: string }[]>`SELECT count(*)::text AS n FROM visits_visitors WHERE day = '2025-08-14'`;
  assert.equal(Number(before[0]?.pv), 1);
  assert.equal(cut.visitsPages >= 1, true);
  assert.equal(leftPages[0]?.n, "0");
  assert.equal(leftVisitors[0]?.n, "0");
});
