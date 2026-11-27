import { SITE } from "@onebizradar/site";
import { data, useLoaderData } from "react-router";
import { adminPageGet, GRAY_HEADERS } from "../../../../apps/web/app/lib/admin.server";
import { AdminPage, Badge, Card, DataTable, Empty, Time } from "../../../../apps/web/app/features/admin/ui";
import { outcomeLabel, type ProductCase } from "../shared";

type Row = ProductCase & { opportunityName: string | null };

interface Data {
  entries: Row[];
}

export async function loader({ request }: { request: Request }) {
  const { entries } = await adminPageGet<Data>(request, "/api/admin/cases?limit=200");
  return data({ entries }, { headers: GRAY_HEADERS });
}

export function meta() {
  return [{ title: `产品案例 · ${SITE.name} 后台` }];
}

export default function AdminCases() {
  const { entries } = useLoaderData() as Data;
  return (
    <AdminPage title="产品案例" subtitle="别人已经做过的产品：成功、失败和转型，事实与推断分开写。">
      <Card pad={false} title={`全部案例（${entries.length}）`}>
        {entries.length === 0 ? (
          <Empty>还没有案例。提炼机会时会一并产出。</Empty>
        ) : (
          <DataTable
            rows={entries}
            rowKey={(r) => r.id}
            columns={[
              {
                key: "name",
                label: "产品",
                render: (r) => (
                  <div className="min-w-[240px]">
                    <span className="font-medium text-ink">{r.name}</span>
                    {r.founder && <span className="ml-1.5 text-ui-caption text-ink-4">{r.founder}</span>}
                  </div>
                ),
              },
              {
                key: "outcome",
                label: "结果",
                render: (r) => <Badge tone={r.outcome === "success" ? "accent" : r.outcome === "failure" ? "warn" : "muted"}>{outcomeLabel(r.outcome)}</Badge>,
              },
              { key: "opp", label: "关联机会", render: (r) => (r.opportunityName ? <span className="whitespace-nowrap">{r.opportunityName}</span> : <span className="text-ink-4">未关联</span>) },
              { key: "problem", label: "解决什么", render: (r) => <span className="line-clamp-1 max-w-[320px]">{r.problem || "未知"}</span> },
              { key: "d", label: "时间", render: (r) => <Time at={r.publishedAt} /> },
            ]}
          />
        )}
      </Card>
    </AdminPage>
  );
}
