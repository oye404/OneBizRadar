// 访问统计的读写：匿名 PV/UV 计数。一天是北京日（beijingDate，固定 +08:00），
// 与进程所在时区无关。所有函数都收显式 now，测试可以钉死时间。
// 口径：没有 JS 的访客和爬虫不计（信标只在公开页面的浏览器里发出），
// 访客清了 localStorage 或用隐私模式会重复算新访客——无 Cookie 匿名 UV 的固有限制。
import { beijingDate } from "@onebizradar/contracts/time";
import { sql } from "@onebizradar/backend/db";

export interface VisitsDayRow {
  day: string;
  pv: number;
  uv: number;
}

export interface VisitsSummary {
  today: VisitsDayRow | null;
  days: VisitsDayRow[];
  topPages: Array<{ path: string; pv: number }>;
  total: { pv: number; uv: number };
}

/** 记一次页面访问：pv 累加，访客在北京日里只占一行。路径已在上游校验过。 */
export async function recordVisit(input: { path: string; visitor: string; now: Date }): Promise<void> {
  const day = beijingDate(input.now);
  await sql`INSERT INTO visits_days (day, pv) VALUES (${day}, 1) ON CONFLICT (day) DO UPDATE SET pv = visits_days.pv + 1`;
  await sql`INSERT INTO visits_pages (day, path, pv) VALUES (${day}, ${input.path}, 1) ON CONFLICT (day, path) DO UPDATE SET pv = visits_pages.pv + 1`;
  await sql`INSERT INTO visits_visitors (day, visitor) VALUES (${day}, ${input.visitor}) ON CONFLICT DO NOTHING`;
}

/** 后台的每日访问统计：按日列表（缺失日补零）、热门页面、今日与范围合计。范围访客按编号去重。 */
export async function visitsSummary(days: number, now: Date): Promise<VisitsSummary> {
  const today = beijingDate(now);
  const since = beijingDate(new Date(now.getTime() - (days - 1) * 86_400_000));
  const [rows, pages, totals] = await Promise.all([
    sql<{ day: string; pv: string; uv: string }[]>`
      SELECT d.day::text AS day, d.pv::text AS pv, COALESCE(u.uv, '0') AS uv
      FROM visits_days d
      LEFT JOIN (SELECT day, count(*) AS uv FROM visits_visitors WHERE day >= ${since} GROUP BY day) u ON u.day = d.day
      WHERE d.day >= ${since} AND d.day <= ${today}
      ORDER BY d.day`,
    sql<{ path: string; pv: string }[]>`
      SELECT path, sum(pv)::text AS pv FROM visits_pages
      WHERE day >= ${since} AND day <= ${today}
      GROUP BY path ORDER BY sum(pv) DESC, path LIMIT 20`,
    sql<{ pv: string; uv: string }[]>`
      SELECT COALESCE(sum(pv), '0')::text AS pv FROM visits_days WHERE day >= ${since} AND day <= ${today}`,
  ]);
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const filled: VisitsDayRow[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = beijingDate(new Date(now.getTime() - i * 86_400_000));
    const row = byDay.get(day);
    filled.push({ day, pv: Number(row?.pv ?? 0), uv: Number(row?.uv ?? 0) });
  }
  const uv = await sql<{ uv: string }[]>`
    SELECT count(*)::text AS uv FROM (SELECT visitor FROM visits_visitors WHERE day >= ${since} AND day <= ${today} GROUP BY visitor) t`;
  return {
    today: filled.find((d) => d.day === today) ?? null,
    days: filled,
    topPages: pages.map((p) => ({ path: p.path, pv: Number(p.pv) })),
    total: { pv: Number(totals[0]?.pv ?? 0), uv: Number(uv[0]?.uv ?? 0) },
  };
}

/** 每日保留清理：逐页与访客明细只留 180 天，每日总量永久保留。 */
export async function pruneVisits(now: Date): Promise<Record<string, number>> {
  const cutoff = beijingDate(new Date(now.getTime() - 180 * 86_400_000));
  const pages = await sql`DELETE FROM visits_pages WHERE day < ${cutoff} RETURNING 1`;
  const visitors = await sql`DELETE FROM visits_visitors WHERE day < ${cutoff} RETURNING 1`;
  return { visitsPages: pages.length, visitsVisitors: visitors.length };
}
