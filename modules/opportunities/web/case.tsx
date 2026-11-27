import { useLoaderData } from "react-router";
import { SITE } from "@onebizradar/site";
import { loadOr404 } from "../../../apps/web/app/lib/api.server";
import { pageMeta } from "../../../apps/web/app/lib/seo";
import { Link } from "../../../apps/web/app/lib/link";
import { fullDate, outcomeLabel, type ProductCase } from "./shared";

interface Data {
  entry: ProductCase;
}

export async function loader({ request, params }: { request: Request; params: { slug?: string } }) {
  return loadOr404<Data>(`/api/cases/${encodeURIComponent(params.slug ?? "")}`, { signal: request.signal });
}

export function meta({ data }: { data?: Data }) {
  const c = data?.entry;
  return pageMeta({
    locale: "zh",
    title: c ? `${c.name}：产品案例` : "产品案例",
    description: c?.problem || `${SITE.name} 的产品案例研究。`,
    path: c ? `/cases/${c.slug}` : "/cases",
    type: "article",
  });
}

/** 四类内容分开画：事实、推断、未知，各自的样子不同，避免读者把推断当事实。 */
function Block({ title, items, tone }: { title: string; items: string[]; tone: "fact" | "guess" | "unknown" }) {
  if (!items.length) return null;
  const mark = tone === "fact" ? "公开事实" : tone === "guess" ? "我们的推断" : "还不知道";
  return (
    <section className="mt-4">
      <h2 className="text-ui-body font-semibold text-ink">{title}</h2>
      <p className="mt-0.5 text-ui-caption text-ink-4">{mark}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-ui-label leading-[1.8] text-ink-2">
            <span className={`mt-[0.6em] size-1 shrink-0 rounded-full ${tone === "fact" ? "bg-accent" : tone === "guess" ? "bg-ink-4" : "bg-ink-4/50"}`} aria-hidden="true" />
            <span className={tone === "guess" ? "italic" : ""}>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 py-1.5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-3">
      <dt className="text-ui-caption font-semibold text-ink-4">{label}</dt>
      <dd className={`text-ui-label leading-[1.75] ${value ? "text-ink-2" : "text-ink-4"}`}>{value || "材料里没说"}</dd>
    </div>
  );
}

export default function CasePage() {
  const { entry: c } = useLoaderData() as Data;
  return (
    <div className="pb-12">
      <nav className="mb-2 flex items-center gap-1.5 text-ui-caption text-ink-4">
        <Link to="/cases" className="hover:text-ink-2">
          产品案例
        </Link>
        <span>/</span>
        <span className="truncate text-ink-3">{c.name}</span>
      </nav>

      <header className="pb-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-caption text-ink-4">
          <span className="font-semibold text-ink-3">{outcomeLabel(c.outcome)}</span>
          {c.founder && (
            <>
              <span className="text-line-strong">·</span>
              <span>{c.founder}</span>
            </>
          )}
          <span className="text-line-strong">·</span>
          <time dateTime={c.publishedAt}>{fullDate(c.publishedAt)}</time>
        </div>
        <h1 data-page-title="" className="mt-2 text-ui-title-5 font-bold leading-[1.3] tracking-[-0.01em] text-ink lg:text-ui-title-2">
          {c.name}
        </h1>
        {c.problem && <p className="mt-2 max-w-[46rem] text-ui-body leading-[1.8] text-ink-3">{c.problem}</p>}
        {c.url && (
          <a href={c.url} target="_blank" rel="noreferrer nofollow" className="mt-1.5 inline-block max-w-full truncate text-ui-caption text-accent hover:underline">
            {c.url} ↗
          </a>
        )}
      </header>

      <section className="card mt-4 px-5 py-4">
        <dl className="divide-y divide-line-soft">
          <Row label="为谁做" value={c.targetUsers} />
          <Row label="怎么解决" value={c.solution} />
          <Row label="定价" value={c.pricing} />
          <Row label="增长" value={c.traction} />
          <Row label="获客" value={c.acquisition} />
          <Row label="收入" value={c.revenueNote} />
        </dl>
      </section>

      {c.analysis && (
        <section className="card mt-4 px-5 py-4">
          <h2 className="text-ui-body font-semibold text-ink">分析</h2>
          <p className="mt-2 text-ui-label leading-[1.85] text-ink-2">{c.analysis}</p>
        </section>
      )}

      <div className="card mt-4 px-5 py-4">
        <Block title="事实" items={c.facts} tone="fact" />
        <Block title="推断" items={c.inferences} tone="guess" />
        <Block title="未知" items={c.unknowns} tone="unknown" />
        {!c.facts.length && !c.inferences.length && !c.unknowns.length && (
          <p className="text-ui-label text-ink-4">这个案例还没有分开整理事实与推断，先不要拿它当依据。</p>
        )}
      </div>

      {c.takeaways.length > 0 && (
        <section className="card mt-4 px-5 py-4">
          <h2 className="text-ui-body font-semibold text-ink">可以拿走的</h2>
          <ol className="mt-2 space-y-1.5">
            {c.takeaways.map((item, index) => (
              <li key={item} className="flex gap-2 text-ui-label leading-[1.8] text-ink-2">
                <span className="mono shrink-0 text-ui-caption text-ink-4">{index + 1}.</span>
                {item}
              </li>
            ))}
          </ol>
        </section>
      )}

      {c.sources.length > 0 && (
        <section className="card mt-4 px-5 py-4">
          <h2 className="text-ui-body font-semibold text-ink">来源</h2>
          <ul className="mt-2 space-y-1">
            {c.sources.map((source) => (
              <li key={source.url || source.title}>
                <a href={source.url} target="_blank" rel="noreferrer nofollow" className="block truncate text-ui-caption text-accent hover:underline">
                  {source.title || source.url} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-6 max-w-[46rem] px-1 text-ui-caption leading-[1.75] text-ink-4">
        案例里的收入、增长数字只写材料里公开说过的。「推断」是我们自己的解释，不是事实。
      </p>
    </div>
  );
}
