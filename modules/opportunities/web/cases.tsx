import { useLoaderData, useSearchParams } from "react-router";
import { SITE } from "@onebizradar/site";
import { apiGet } from "../../../apps/web/app/lib/api.server";
import { pageMeta } from "../../../apps/web/app/lib/seo";
import { Link } from "../../../apps/web/app/lib/link";
import { fullDate, groupByDay, outcomeLabel, type ProductCase } from "./shared";

interface Data {
  entries: ProductCase[];
}

const OUTCOMES = [
  { key: "all", label: "全部" },
  { key: "success", label: "已跑通" },
  { key: "failure", label: "已失败" },
  { key: "pivot", label: "已转型" },
] as const;

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const outcome = url.searchParams.get("outcome");
  const data = await apiGet<Data>("/api/cases?limit=120");
  const entries = outcome && outcome !== "all" ? data.entries.filter((item) => item.outcome === outcome) : data.entries;
  return { entries, outcome: outcome ?? "all" };
}

export function meta({ location }: { location: { pathname: string } }) {
  return pageMeta({
    locale: "zh",
    title: "产品案例",
    description: `${SITE.name} 的产品案例研究：别人已经做过的产品和生意，跑通的、失败的和转型的，事实、推断和未知分开写。`,
    path: location.pathname,
  });
}

export default function CasesPage() {
  const data = useLoaderData() as Data & { outcome: string };
  const [params] = useSearchParams();
  const active = params.get("outcome") ?? data.outcome;
  const groups = groupByDay(data.entries);

  return (
    <div className="pb-10">
      <header className="pb-4 pt-1">
        <h1 data-page-title="" className="text-ui-title-5 font-bold leading-[1.25] tracking-[-0.01em] text-ink lg:text-ui-title-2">
          产品案例
        </h1>
        <p className="mt-1.5 max-w-[42rem] text-ui-caption-lg leading-relaxed text-ink-3 lg:text-ui-label-lg">
          别人已经做过的事。事实、推断和未知分开写：哪些是公开数据，哪些是猜的，一看就知道。
        </p>
      </header>

      <nav aria-label="结果" className="mb-5 flex flex-wrap gap-2">
        {OUTCOMES.map((item) => (
          <Link
            key={item.key}
            to={item.key === "all" ? "/cases" : `/cases?outcome=${item.key}`}
            className={`rounded-full px-3 py-1 text-ui-caption font-semibold transition-colors ${active === item.key ? "bg-accent text-bg" : "well text-ink-3 hover:text-ink"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {groups.length === 0 ? (
        <div className="card rounded-sheet px-6 py-10 text-center">
          <p className="text-ui-body font-semibold text-ink">还没有案例</p>
          <p className="mx-auto mt-1.5 max-w-[30rem] text-ui-label leading-[1.75] text-ink-4">
            案例和机会一起，从每天的资料里提炼出来。也可以先去{" "}
            <Link to="/opportunities" className="text-accent hover:underline">
              机会库
            </Link>
            看看。
          </p>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.day} className="mb-6">
            <h2 className="mb-2.5 px-1 text-ui-caption font-semibold text-ink-4">{group.day}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <article key={item.id} className="card card-hover px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ui-caption text-ink-4">
                    <span className="font-semibold text-ink-3">{outcomeLabel(item.outcome)}</span>
                    {item.founder && (
                      <>
                        <span className="text-line-strong">·</span>
                        <span>{item.founder}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-ui-body-lg font-[650] leading-[1.5] text-ink">
                    <Link to={`/cases/${item.slug}`} className="transition-colors hover:text-accent">
                      {item.name}
                    </Link>
                  </h3>
                  {item.problem && <p className="mt-1.5 line-clamp-2 text-ui-label leading-[1.7] text-ink-3">{item.problem}</p>}
                  {item.takeaways[0] && (
                    <p className="mt-3 border-t border-line-soft pt-2.5 text-ui-caption leading-[1.75] text-ink-2">可以拿走的：{item.takeaways[0]}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))
      )}

      <p className="mt-8 px-1 text-ui-caption text-ink-4">最近更新：{data.entries[0] ? fullDate(data.entries[0].publishedAt) : "—"}。</p>
    </div>
  );
}
