import { SITE } from "@onebizradar/site";
import { data, useLoaderData } from "react-router";
import { adminPageGet, GRAY_HEADERS } from "../../../../apps/web/app/lib/admin.server";
import { AdminPage, Badge, Card, DataTable, Empty, Time } from "../../../../apps/web/app/features/admin/ui";
import { type Signal } from "../shared";

type Row = Signal & { opportunityNames: string[] };

interface Data {
  entries: Row[];
}

export async function loader({ request }: { request: Request }) {
  const { entries } = await adminPageGet<Data>(request, "/api/admin/signals?limit=200");
  return data({ entries }, { headers: GRAY_HEADERS });
}

export function meta() {
  return [{ title: `需求信号 · ${SITE.name} 后台` }];
}

export default function AdminSignals() {
  const { entries } = useLoaderData() as Data;
  return (
    <AdminPage title="需求信号" subtitle="从资料里识别出的用户问题：谁遇到了什么问题、强度如何、支撑哪些机会。">
      <Card pad={false} title={`全部信号（${entries.length}）`}>
        {entries.length === 0 ? (
          <Empty>还没有需求信号。提炼机会时会一并产出。</Empty>
        ) : (
          <DataTable
            rows={entries}
            rowKey={(r) => r.id}
            columns={[
              {
                key: "problem",
                label: "问题",
                render: (r) => (
                  <div className="min-w-[300px]">
                    <div className="font-medium text-ink">{r.problem}</div>
                    {r.evidence && <div className="line-clamp-1 text-ui-caption text-ink-4">“{r.evidence}”</div>}
                  </div>
                ),
              },
              { key: "who", label: "谁", render: (r) => <span className="whitespace-nowrap">{r.userSegment || "未知"}</span> },
              {
                key: "strength",
                label: "强度",
                align: "right",
                render: (r) => <span className="mono">{r.strength}/5</span>,
              },
              { key: "src", label: "来源", render: (r) => <span className="whitespace-nowrap">{r.sourceName || "未知"}</span> },
              {
                key: "opps",
                label: "支撑机会",
                render: (r) =>
                  r.opportunityNames.length ? (
                    <span className="flex flex-wrap gap-1">
                      {r.opportunityNames.map((n) => (
                        <Badge key={n}>{n}</Badge>
                      ))}
                    </span>
                  ) : (
                    <span className="text-ink-4">未关联</span>
                  ),
              },
              { key: "d", label: "时间", render: (r) => <Time at={r.publishedAt} /> },
            ]}
          />
        )}
      </Card>
    </AdminPage>
  );
}
