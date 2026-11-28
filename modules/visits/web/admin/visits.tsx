import { SITE } from "@onebizradar/site";
import { monthDay } from "@onebizradar/contracts/time";
import { data, useLoaderData } from "react-router";
import { adminGet, adminPageGet, GRAY_HEADERS } from "../../../../apps/web/app/lib/admin.server";
import { AdminPage, Card, DataTable, FilterChips, Stat } from "../../../../apps/web/app/features/admin/ui";
import { num, pct } from "../../../../apps/web/app/features/admin/format";

type DayRow = { day: string; pv: number; uv: number };
type Data = {
  today: DayRow | null;
  days: DayRow[];
  topPages: Array<{ path: string; pv: number }>;
  total: { pv: number; uv: number };
};

export async function loader({ request }: { request: Request }) {
  const days = new URL(request.url).searchParams.get("days") || "30";
  await adminGet(request, "/api/admin/me");
  const summary = await adminPageGet<Data>(request, `/api/admin/visits?days=${encodeURIComponent(days)}`);
  return data(summary, { headers: GRAY_HEADERS });
}

export function meta() {
  return [{ title: `访问统计 · ${SITE.name} 后台` }];
}

export default function AdminVisits() {
  const s = useLoaderData() as Data;
  const maxPv = Math.max(...s.days.map((d) => d.pv), 1);
  return (
    <AdminPage
      title="访问统计"
      subtitle="读者打开公开页面的次数（PV）与匿名去重访客（UV）。纯浏览器信标计数：无 JS 的访客和爬虫不计，后台自己的浏览不计入。"
      actions={<FilterChips param="days" options={[{ value: "7", label: "近 7 天" }, { value: "", label: "近 30 天" }, { value: "90", label: "近 90 天" }]} />}
    >
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="今日 PV" value={num(s.today?.pv ?? 0)} />
        <Stat label="今日 UV" value={num(s.today?.uv ?? 0)} hint="匿名访客去重" />
        <Stat label="范围内 PV" value={num(s.total.pv)} />
        <Stat label="范围内访客（去重）" value={num(s.total.uv)} />
      </div>
      <div className="grid grid-cols-1 gap-5">
        <Card title="每日访问">
          <DataTable
            rows={s.days}
            rowKey={(d) => d.day}
            empty="还没有记录：有读者访问后这里会出现数据。"
            columns={[
              { key: "day", label: "日期", render: (d) => <span className="num">{monthDay(d.day, s.today?.day)}</span> },
              { key: "pv", label: "PV", align: "right", render: (d) => num(d.pv) },
              { key: "uv", label: "UV", align: "right", render: (d) => num(d.uv) },
              {
                key: "bar",
                label: "走势",
                render: (d) => (
                  <div className="h-2 w-full max-w-40 overflow-hidden rounded-full bg-bg-sunk">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round((d.pv / maxPv) * 100)}%` }} />
                  </div>
                ),
              },
            ]}
          />
        </Card>
        <Card title="热门页面">
          <DataTable
            rows={s.topPages}
            rowKey={(p) => p.path}
            empty="还没有记录。"
            columns={[
              { key: "path", label: "页面", render: (p) => <span className="font-mono text-ui-caption">{p.path}</span> },
              { key: "pv", label: "PV", align: "right", render: (p) => num(p.pv) },
              { key: "share", label: "占比", align: "right", render: (p) => pct(s.total.pv ? p.pv / s.total.pv : 0) },
            ]}
          />
        </Card>
      </div>
    </AdminPage>
  );
}
