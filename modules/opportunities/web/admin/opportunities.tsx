import { SITE } from "@onebizradar/site";
import { data, useLoaderData } from "react-router";
import { adminGet, adminPageGet, GRAY_HEADERS } from "../../../../apps/web/app/lib/admin.server";
import { AdminPage, Badge, Button, Card, DataTable, Empty, Time } from "../../../../apps/web/app/features/admin/ui";
import { Link, useNavigate } from "../../../../apps/web/app/lib/link";
import { EVIDENCE, SYSTEM_STATUS, categoryLabel, type Opportunity } from "../shared";
import { AdminError, adminFetch } from "./client";
import { useState } from "react";

type Row = Opportunity & { visibility: string; signalCount: number; caseCount: number };

const VISIBILITY: Record<string, { label: string; tone: "muted" | "warn" }> = {
  public: { label: "公开", tone: "muted" },
  hidden: { label: "隐藏", tone: "warn" },
};

interface Data {
  me: { name: string; csrf: string };
  entries: Row[];
}

export async function loader({ request }: { request: Request }) {
  const me = await adminGet<{ name: string; csrf: string }>(request, "/api/admin/me");
  const { entries } = await adminPageGet<{ entries: Row[] }>(request, "/api/admin/opportunities?limit=200");
  return data({ me, entries }, { headers: GRAY_HEADERS });
}

export function meta() {
  return [{ title: `机会管理 · ${SITE.name} 后台` }];
}

export default function AdminOpportunities() {
  const { me, entries } = useLoaderData() as Data;
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function extract() {
    setBusy(true);
    setNotice(null);
    try {
      const result = await adminFetch<{ created: number; cases: number; candidates: number }>("/api/admin/opportunities/extract", me.csrf, "POST");
      setNotice(`提炼完成：候选 ${result.candidates} 条，新建机会 ${result.created} 个、案例 ${result.cases} 个。`);
    } catch (error) {
      setNotice(error instanceof AdminError ? error.message : "提炼失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminPage
      title="机会管理"
      subtitle="查看和审核所有创业机会：系统状态、证据等级、可见性，以及每条机会关联的信号和案例。"
      actions={
        <Button tone="primary" onClick={extract} disabled={busy}>
          {busy ? "提炼中…" : "手动提炼一次"}
        </Button>
      }
    >
      {notice && <p className="mb-4 rounded-control bg-surface px-3 py-2 text-ui-caption text-ink-2">{notice}</p>}
      <Card pad={false} title={`全部机会（${entries.length}）`}>
        {entries.length === 0 ? (
          <Empty>还没有机会。可以点右上角手动提炼一次，或等每天 06:20 的定时任务。</Empty>
        ) : (
          <DataTable
            rows={entries}
            rowKey={(r) => r.id}
            onRowClick={(r) => navigate(`/admin/opportunities/${r.id}`)}
            columns={[
              {
                key: "name",
                label: "机会",
                render: (r) => (
                  <div className="min-w-[260px]">
                    <Link to={`/admin/opportunities/${r.id}`} className="font-medium text-ink hover:text-accent" onClick={(e) => e.stopPropagation()}>
                      {r.name}
                    </Link>
                    <div className="text-ui-caption text-ink-4">{r.sourceSummary || "来源未记录"}</div>
                  </div>
                ),
              },
              { key: "cat", label: "分类", render: (r) => <span className="whitespace-nowrap">{categoryLabel(r.category)}</span> },
              {
                key: "status",
                label: "状态",
                render: (r) => (
                  <Badge tone={r.status === "validated" ? "accent" : r.status === "abandoned" ? "warn" : "muted"}>{SYSTEM_STATUS[r.status] ?? r.status}</Badge>
                ),
              },
              {
                key: "evidence",
                label: "证据",
                render: (r) => (
                  <span className="mono whitespace-nowrap text-ui-caption" title={EVIDENCE[r.evidenceLevel]?.hint}>
                    {r.evidenceLevel}
                  </span>
                ),
              },
              {
                key: "vis",
                label: "可见",
                render: (r) => <Badge tone={VISIBILITY[r.visibility]?.tone ?? "muted"}>{VISIBILITY[r.visibility]?.label ?? r.visibility}</Badge>,
              },
              { key: "sig", label: "信号", align: "right", render: (r) => r.signalCount },
              { key: "case", label: "案例", align: "right", render: (r) => r.caseCount },
              { key: "d", label: "更新", render: (r) => <Time at={r.updatedAt} /> },
            ]}
          />
        )}
      </Card>
    </AdminPage>
  );
}
