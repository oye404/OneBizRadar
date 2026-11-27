import { SITE } from "@onebizradar/site";
import { data, useLoaderData, useRevalidator } from "react-router";
import { adminGet, adminPageGet, GRAY_HEADERS } from "../../../../apps/web/app/lib/admin.server";
import { AdminPage, Badge, Button, Card, Empty, Field, KV, Select, Stat, Time } from "../../../../apps/web/app/features/admin/ui";
import { Link } from "../../../../apps/web/app/lib/link";
import { EVIDENCE, SYSTEM_STATUS, categoryLabel, outcomeLabel, type Opportunity, type ProductCase, type Signal, type ValidationRecord } from "../shared";
import { AdminError, adminFetch } from "./client";
import { useState } from "react";

interface Data {
  me: { name: string; csrf: string };
  opportunity: Opportunity & { visibility: string };
  signals: Signal[];
  cases: ProductCase[];
  validations: Array<{ researchStatus: string; validations: ValidationRecord[] }>;
}

export async function loader({ request, params }: { request: Request; params: { id?: string } }) {
  const me = await adminGet<{ name: string; csrf: string }>(request, "/api/admin/me");
  const page = await adminPageGet<Omit<Data, "me">>(request, `/api/admin/opportunities/${params.id ?? ""}`);
  return data({ me, ...page }, { headers: GRAY_HEADERS });
}

export function meta({ data }: { data?: Data }) {
  return [{ title: `${data?.opportunity.name ?? "机会"} · ${SITE.name} 后台` }];
}

export default function AdminOpportunity() {
  const { me, opportunity: o, signals, cases, validations } = useLoaderData() as Data;
  const revalidator = useRevalidator();
  const [status, setStatus] = useState<string>(o.status);
  const [evidence, setEvidence] = useState<string>(o.evidenceLevel);
  const [visibility, setVisibility] = useState<string>(o.visibility);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function save(patch: { status?: string; evidenceLevel?: string; visibility?: string }) {
    setBusy(true);
    setNotice(null);
    try {
      await adminFetch(`/api/admin/opportunities/${o.id}`, me.csrf, "PATCH", patch);
      setNotice("已保存");
      revalidator.revalidate();
    } catch (error) {
      setNotice(error instanceof AdminError ? error.message : "保存失败");
    } finally {
      setBusy(false);
    }
  }

  async function regenerate() {
    setBusy(true);
    setNotice(null);
    try {
      await adminFetch(`/api/admin/opportunities/${o.id}/validate`, me.csrf, "POST");
      setNotice("验证建议已重新生成");
      revalidator.revalidate();
    } catch (error) {
      setNotice(error instanceof AdminError ? error.message : "生成失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminPage title={o.name} subtitle={<span className="text-ui-caption text-ink-4">{o.oneLiner || "—"}</span>}>
      {notice && <p className="mb-4 rounded-control bg-surface px-3 py-2 text-ui-caption text-ink-2">{notice}</p>}

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <Stat label="分类" value={categoryLabel(o.category)} />
        <Stat label="证据等级" value={o.evidenceLevel} hint={EVIDENCE[o.evidenceLevel]?.hint} />
        <Stat label="发现来源" value={o.sourceSummary || "未记录"} />
      </div>

      <Card title="机会与审核">
        <div className="grid gap-4 lg:grid-cols-3">
          <Field label="系统状态">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              {Object.entries(SYSTEM_STATUS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
          </Field>
          <Field label="证据等级（证据审核）" hint="调整前先核对下方来源证据；无证据时选 E4。">
            <Select value={evidence} onChange={(e) => setEvidence(e.target.value)}>
              {Object.entries(EVIDENCE).map(([key, e]) => (
                <option key={key} value={key}>{e.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="可见性">
            <Select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
              <option value="public">公开</option>
              <option value="hidden">隐藏</option>
            </Select>
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button tone="primary" disabled={busy || (status === o.status && evidence === o.evidenceLevel && visibility === o.visibility)} onClick={() => save({ status, evidenceLevel: evidence, visibility })}>
            保存修改
          </Button>
          <Button disabled={busy} onClick={regenerate}>重新生成验证建议</Button>
        </div>
      </Card>

      <div className="mt-4">
        <Card title="机会字段">
          <KV
            items={[
              ["目标用户", o.targetUsers || "未知"],
              ["使用场景", o.scenario || "未知"],
              ["痛点", o.pain || "未知"],
              ["需求证据", o.demandEvidence || "未知"],
              ["现有方案", o.existingSolutions || "未知"],
              ["竞品", o.competitors.join("、") || "未知"],
              ["不足", o.gaps || "未知"],
              ["商业模式", o.businessModel || "未知"],
              ["付费证据", o.paidEvidence || "未知"],
              ["AI 优势", o.aiAdvantage || "未知"],
              ["一人切入", o.soloEntry || "未知"],
              ["获客渠道", o.acquisition || "未知"],
              ["第一批客户", o.firstCustomers || "未知"],
              ["机会判断", o.judgement || "未知"],
            ]}
          />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title={`关联信号（${signals.length}）`}>
          {signals.length === 0 ? (
            <Empty>没有关联信号。</Empty>
          ) : (
            <ul className="space-y-2.5">
              {signals.map((s) => (
                <li key={s.id} className="rounded-control border border-line px-3 py-2">
                  <div className="text-ui-label font-medium text-ink">{s.problem}</div>
                  <div className="mt-0.5 text-ui-caption text-ink-4">强度 {s.strength}/5 · {s.sourceName || "来源未知"}</div>
                  {s.evidence && <div className="mt-1 text-ui-caption text-ink-3">“{s.evidence}”</div>}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={`关联案例（${cases.length}）`}>
          {cases.length === 0 ? (
            <Empty>没有关联案例。</Empty>
          ) : (
            <ul className="space-y-2.5">
              {cases.map((c) => (
                <li key={c.id} className="rounded-control border border-line px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-ui-label font-medium text-ink">{c.name}</span>
                    <Badge tone={c.outcome === "success" ? "accent" : c.outcome === "failure" ? "warn" : "muted"}>{outcomeLabel(c.outcome)}</Badge>
                  </div>
                  {c.problem && <div className="mt-0.5 line-clamp-2 text-ui-caption text-ink-4">{c.problem}</div>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-4">
        <Card title="读者验证记录（只读，不改原始反馈）">
          {validations.length === 0 ? (
            <Empty>还没有读者记录过验证。</Empty>
          ) : (
            <ul className="space-y-2.5">
              {validations.map((group, gi) =>
                group.validations.map((v, vi) => (
                  <li key={`${gi}-${vi}`} className="rounded-control border border-line px-3 py-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ui-caption text-ink-4">
                      <span className="font-medium text-ink-2">{v.method}</span>
                      <span>{v.date}</span>
                      {v.contacts > 0 && <span>接触 {v.contacts} 人</span>}
                      {v.paid && <span className="text-accent">有人付费</span>}
                      {v.decision && <Badge>{v.decision}</Badge>}
                    </div>
                    {v.feedback && <div className="mt-1 text-ui-caption text-ink-3">{v.feedback}</div>}
                  </li>
                )),
              )}
            </ul>
          )}
        </Card>
      </div>

      <p className="mt-4 text-ui-caption text-ink-4">
        更新时间 <Time at={o.updatedAt} /> · 发布时间 <Time at={o.publishedAt} /> ·{" "}
        <Link to={`/opportunities/${o.slug}`} className="text-accent hover:underline">前台详情页 ↗</Link>
      </p>
    </AdminPage>
  );
}
