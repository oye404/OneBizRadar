import type { ReactNode } from "react";
import { useLoaderData } from "react-router";
import { SITE } from "@onebizradar/site";
import { loadOr404 } from "../../../apps/web/app/lib/api.server";
import { pageMeta } from "../../../apps/web/app/lib/seo";
import { Link } from "../../../apps/web/app/lib/link";
import MyPanel from "./MyPanel";
import {
  EVIDENCE,
  SYSTEM_STATUS,
  categoryLabel,
  fullDate,
  outcomeLabel,
  type Opportunity,
  type ProductCase,
  type Signal,
} from "./shared";

interface Data {
  opportunity: Opportunity;
  signals: Signal[];
  cases: ProductCase[];
}

export async function loader({ request, params }: { request: Request; params: { slug?: string } }) {
  const slug = params.slug ?? "";
  return loadOr404<Data>(`/api/opportunities/${encodeURIComponent(slug)}`, { signal: request.signal });
}

export function meta({ data }: { data?: Data }) {
  const o = data?.opportunity;
  return pageMeta({
    locale: "zh",
    title: o ? `${o.name}｜机会分析` : "机会分析",
    description: o?.oneLiner || `${SITE.name} 的机会分析：需求证据、商业可行性、一人创业可行性，以及还不知道的部分。`,
    path: o ? `/opportunities/${o.slug}` : "/opportunities",
    type: "article",
  });
}

function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section className="card mt-4 px-5 py-4" aria-labelledby={id}>
      <h2 id={id} className="text-ui-subheading-sm font-semibold text-ink">
        {title}
      </h2>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

/** 一行「标签 + 内容」。内容为空时写「未知」，不省略也不编。 */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 py-1.5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-3">
      <dt className="text-ui-caption font-semibold text-ink-4">{label}</dt>
      <dd className={`text-ui-label leading-[1.75] ${value ? "text-ink-2" : "text-ink-4"}`}>{value || "未知"}</dd>
    </div>
  );
}

/** 三大维度之一：给判断、依据、未知。没有分数就明说没有，不凑一个数字。 */
function Dimension({
  mark,
  title,
  score,
  note,
  items,
}: {
  mark: string;
  title: string;
  score: number | null;
  note: string;
  items: Array<{ label: string; value: string }>;
}) {
  return (
    <article className="card px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-ui-body font-semibold text-ink">
          <span className="mr-1.5 text-ui-caption font-bold tracking-[0.1em] text-accent">{mark}</span>
          {title}
        </h2>
        <span className="shrink-0 text-ui-caption text-ink-4">{score === null ? "不评分（证据不足）" : `参考 ${score}`}</span>
      </div>
      {note && <p className="mt-2 text-ui-label leading-[1.8] text-ink-2">{note}</p>}
      <dl className="mt-2 divide-y divide-line-soft">
        {items.map((item) => (
          <Row key={item.label} label={item.label} value={item.value} />
        ))}
      </dl>
    </article>
  );
}

export default function OpportunityPage() {
  const { opportunity: o, signals, cases } = useLoaderData() as Data;
  const evidence = EVIDENCE[o.evidenceLevel] || EVIDENCE.E4;
  const validation = o.validation;
  const methods = validation.methods || [];
  const questions = validation.questions || [];
  const hasPlan = Boolean(validation.assumption || validation.firstStep || methods.length);

  return (
    <div className="pb-12">
      <nav className="mb-2 flex items-center gap-1.5 text-ui-caption text-ink-4">
        <Link to="/opportunities" className="hover:text-ink-2">
          机会库
        </Link>
        <span>/</span>
        <span className="truncate text-ink-3">{o.name}</span>
      </nav>

      <header className="pb-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-caption text-ink-4">
          <span className="font-semibold text-ink-3">{categoryLabel(o.category)}</span>
          <span className="text-line-strong">·</span>
          <span>{SYSTEM_STATUS[o.status] || "探索中"}</span>
          <span className="text-line-strong">·</span>
          <span className={`font-semibold ${evidence.tone}`} title={evidence.hint}>
            {evidence.label}
          </span>
          <span className="text-line-strong">·</span>
          <time dateTime={o.publishedAt}>{fullDate(o.publishedAt)}</time>
          {o.sourceSummary && (
            <>
              <span className="text-line-strong">·</span>
              <span className="truncate">发现来源：{o.sourceSummary}</span>
            </>
          )}
        </div>
        <h1 data-page-title="" className="mt-2 text-ui-title-5 font-bold leading-[1.3] tracking-[-0.01em] text-ink lg:text-ui-title-2">
          {o.name}
        </h1>
        {o.oneLiner && <p className="mt-2 max-w-[46rem] text-ui-body leading-[1.8] text-ink-3">{o.oneLiner}</p>}
      </header>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        <Dimension
          mark="A"
          title="需求证据"
          score={o.demandScore}
          note={o.dimensionNotes?.demand || ""}
          items={[
            { label: "目标用户", value: o.targetUsers },
            { label: "出现场景", value: o.scenario },
            { label: "痛点", value: o.pain },
            { label: "需求证据", value: o.demandEvidence },
          ]}
        />
        <Dimension
          mark="B"
          title="商业可行性"
          score={o.businessScore}
          note={o.dimensionNotes?.business || ""}
          items={[
            { label: "商业模式", value: o.businessModel },
            { label: "付费证据", value: o.paidEvidence },
            { label: "现有方案", value: o.existingSolutions },
            { label: "竞品", value: o.competitors.join("、") },
            { label: "它们的不足", value: o.gaps },
          ]}
        />
        <Dimension
          mark="C"
          title="一人创业可行性"
          score={o.soloScore}
          note={o.dimensionNotes?.solo || ""}
          items={[
            { label: "怎么切入", value: o.soloEntry },
            { label: "AI 带来的变化", value: o.aiAdvantage },
            { label: "获客渠道", value: o.acquisition },
            { label: "第一批客户在哪", value: o.firstCustomers },
          ]}
        />
      </div>

      {o.judgement && (
        <Section title="机会判断" id="judgement">
          <p className="text-ui-label leading-[1.85] text-ink-2">{o.judgement}</p>
        </Section>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Section title="还不知道什么" id="unknowns">
          {o.unknowns.length ? (
            <ul className="space-y-1.5">
              {o.unknowns.map((item) => (
                <li key={item} className="flex gap-2 text-ui-label leading-[1.75] text-ink-2">
                  <span className="mt-[0.55em] size-1 shrink-0 rounded-full bg-ink-4" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ui-label text-ink-4">没有列出。这本身值得警惕：说明这个方向还没被认真找过漏洞。</p>
          )}
        </Section>
        <Section title="最值得先问的问题" id="questions">
          {o.questions.length ? (
            <ol className="space-y-1.5">
              {o.questions.map((item, index) => (
                <li key={item} className="flex gap-2 text-ui-label leading-[1.75] text-ink-2">
                  <span className="mono shrink-0 text-ui-caption text-ink-4">{index + 1}.</span>
                  {item}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-ui-label text-ink-4">还没有拟定问题。</p>
          )}
        </Section>
      </div>

      <Section title={`需求信号（${signals.length}）`} id="signals">
        {signals.length ? (
          <ul className="divide-y divide-line-soft">
            {signals.map((signal) => (
              <li key={signal.id} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="text-ui-label font-semibold text-ink">{signal.problem}</span>
                  <span className="text-ui-caption text-ink-4">强度 {signal.strength}/5</span>
                </div>
                {signal.userSegment && <p className="mt-1 text-ui-caption leading-[1.7] text-ink-3">谁：{signal.userSegment}</p>}
                {signal.pain && <p className="mt-0.5 text-ui-caption leading-[1.7] text-ink-3">代价：{signal.pain}</p>}
                {signal.evidence && <p className="mt-1 border-l-2 border-line-soft pl-2.5 text-ui-caption leading-[1.75] text-ink-4">“{signal.evidence}”</p>}
                {signal.sourceUrl && (
                  <a href={signal.sourceUrl} rel="noreferrer nofollow" target="_blank" className="mt-1 inline-block max-w-full truncate text-ui-caption text-accent hover:underline">
                    {signal.sourceName || "原文"} ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ui-label text-ink-4">这个方向还没有挂上具体的需求信号，说明证据链还没成形。</p>
        )}
      </Section>

      {cases.length > 0 && (
        <Section title={`相关产品案例（${cases.length}）`} id="cases">
          <ul className="divide-y divide-line-soft">
            {cases.map((item) => (
              <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <Link to={`/cases/${item.slug}`} className="text-ui-label font-semibold text-ink hover:text-accent">
                    {item.name}
                  </Link>
                  <span className="text-ui-caption text-ink-4">{outcomeLabel(item.outcome)}</span>
                </div>
                {item.problem && <p className="mt-1 line-clamp-2 text-ui-caption leading-[1.7] text-ink-3">{item.problem}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <section className="card mt-4 px-5 py-4" aria-labelledby="validate">
        <h2 id="validate" className="text-ui-subheading-sm font-semibold text-ink">
          怎么验证
        </h2>
        {hasPlan ? (
          <>
            <p className="mt-1.5 text-ui-caption leading-[1.7] text-ink-4">
              这是建议，不是结论。验证是你自己做的事，做完把结果记在下面的「我的研究」里。
            </p>
            <dl className="mt-3 divide-y divide-line-soft">
              <Row label="要验证的假设" value={validation.assumption || ""} />
              <Row label="最大的不确定" value={validation.uncertainty || ""} />
              <Row label="去哪里找用户" value={validation.where || ""} />
              <Row label="先接触多少人" value={validation.howMany ? `${validation.howMany} 人` : ""} />
              <Row label="值得继续的信号" value={validation.continueIf || ""} />
              <Row label="该重新评估的信号" value={validation.reevaluateIf || ""} />
              <Row label="这周能做的一步" value={validation.firstStep || ""} />
            </dl>
            {methods.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {methods.map((method) => (
                  <span key={method} className="rounded-full well px-2.5 py-0.5 text-ui-caption text-ink-3">
                    {method}
                  </span>
                ))}
              </div>
            )}
            {questions.length > 0 && (
              <div className="mt-3">
                <p className="text-ui-caption font-semibold text-ink-4">可以这样问</p>
                <ol className="mt-1.5 space-y-1">
                  {questions.map((question, index) => (
                    <li key={question} className="flex gap-2 text-ui-label leading-[1.75] text-ink-2">
                      <span className="mono shrink-0 text-ui-caption text-ink-4">{index + 1}.</span>
                      {question}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </>
        ) : (
          <p className="mt-2 text-ui-label leading-[1.75] text-ink-4">
            这个机会还没有验证建议。验证建议按机会逐个生成，稍后回来看看；在那之前别急着投入。
          </p>
        )}
      </section>

      <MyPanel opportunityId={o.id} />

      <p className="mt-6 max-w-[46rem] px-1 text-ui-caption leading-[1.75] text-ink-4">
        这份分析来自公开资料，证据等级 {o.evidenceLevel}，不是投资建议。AI 不会把机会标成「已验证」；只有真实接触过用户、确认过付费，才算往前一步。
        {o.updatedAt && <> 最近更新 {fullDate(o.updatedAt)}。</>}
      </p>
    </div>
  );
}
