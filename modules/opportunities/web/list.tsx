import { useLoaderData, useSearchParams } from "react-router";
import { SITE } from "@onebizradar/site";
import { apiGet } from "../../../apps/web/app/lib/api.server";
import { pageMeta } from "../../../apps/web/app/lib/seo";
import { Link } from "../../../apps/web/app/lib/link";
import { CATEGORIES, EVIDENCE, SYSTEM_STATUS, categoryLabel, fullDate, groupByDay, type Opportunity } from "./shared";

interface Data {
  entries: Opportunity[];
}

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const query = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
  return { ...(await apiGet<Data>(`/api/opportunities${query}`)), category: category ?? "all" };
}

export function meta({ location }: { location: { pathname: string } }) {
  return pageMeta({
    locale: "zh",
    title: "机会库",
    description: `${SITE.name} 的机会库：每天从真实需求信号里提炼出来的一人创业机会，每个机会都给需求证据、商业可行性、一人可行性、未知信息和验证建议。`,
    path: location.pathname,
  });
}

function EvidenceTag({ level }: { level: string }) {
  const e = EVIDENCE[level] || EVIDENCE.E4;
  return (
    <span className={`whitespace-nowrap text-ui-caption font-semibold ${e.tone}`} title={e.hint}>
      {e.label}
    </span>
  );
}

function Card({ item }: { item: Opportunity }) {
  return (
    <article className="card card-hover px-5 py-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-caption text-ink-4">
        <span className="font-semibold text-ink-3">{categoryLabel(item.category)}</span>
        <span className="text-line-strong">·</span>
        <span>{SYSTEM_STATUS[item.status] || "探索中"}</span>
        <span className="text-line-strong">·</span>
        <EvidenceTag level={item.evidenceLevel} />
      </div>
      <h3 className="mt-2 text-ui-body-lg font-[650] leading-[1.5] text-ink">
        <Link to={`/opportunities/${item.slug}`} className="transition-colors hover:text-accent">
          {item.name}
        </Link>
      </h3>
      {item.oneLiner && <p className="mt-1.5 line-clamp-2 text-ui-label leading-[1.7] text-ink-3">{item.oneLiner}</p>}
      <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-ui-caption leading-[1.7] sm:grid-cols-2">
        {item.targetUsers && (
          <div className="flex min-w-0 gap-1.5">
            <dt className="shrink-0 text-ink-4">为谁</dt>
            <dd className="min-w-0 truncate text-ink-2">{item.targetUsers}</dd>
          </div>
        )}
        {item.soloEntry && (
          <div className="flex min-w-0 gap-1.5">
            <dt className="shrink-0 text-ink-4">一人切入</dt>
            <dd className="min-w-0 truncate text-ink-2">{item.soloEntry}</dd>
          </div>
        )}
      </dl>
      {item.judgement && <p className="mt-3 border-t border-line-soft pt-2.5 text-ui-caption leading-[1.75] text-ink-3">{item.judgement}</p>}
    </article>
  );
}

export default function OpportunitiesPage() {
  const data = useLoaderData() as Data & { category: string };
  const [params] = useSearchParams();
  const active = params.get("category") ?? data.category;
  const groups = groupByDay(data.entries);

  return (
    <div className="pb-10">
      <header className="pb-4 pt-1">
        <h1 data-page-title="" className="text-ui-title-5 font-bold leading-[1.25] tracking-[-0.01em] text-ink lg:text-ui-title-2">
          机会库
        </h1>
        <p className="mt-1.5 max-w-[42rem] text-ui-caption-lg leading-relaxed text-ink-3 lg:text-ui-label-lg">
          每天从真实需求信号里提炼的机会。每个机会都给依据和未知信息；证据不足的地方写「未知」，不凑分数。
        </p>
      </header>

      <nav aria-label="分类" className="mb-5 flex flex-wrap gap-2">
        <Link
          to="/opportunities"
          className={`rounded-full px-3 py-1 text-ui-caption font-semibold transition-colors ${active === "all" ? "bg-accent text-bg" : "well text-ink-3 hover:text-ink"}`}
        >
          全部
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.key}
            to={`/opportunities?category=${c.key}`}
            title={c.hint}
            className={`rounded-full px-3 py-1 text-ui-caption font-semibold transition-colors ${active === c.key ? "bg-accent text-bg" : "well text-ink-3 hover:text-ink"}`}
          >
            {c.label}
          </Link>
        ))}
      </nav>

      {groups.length === 0 ? (
        <div className="card rounded-sheet px-6 py-10 text-center">
          <p className="text-ui-body font-semibold text-ink">还没有机会</p>
          <p className="mx-auto mt-1.5 max-w-[30rem] text-ui-label leading-[1.75] text-ink-4">
            机会由每天的资料提炼而来。等当天的资料精选跑完，这里会出现第一批。也可以先看{" "}
            <Link to="/cases" className="text-accent hover:underline">
              产品案例
            </Link>
            。
          </p>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.day} className="mb-6">
            <h2 className="mb-2.5 px-1 text-ui-caption font-semibold text-ink-4">{group.day}</h2>
            <div className="grid gap-3">
              {group.items.map((item) => (
                <Card key={item.id} item={item} />
              ))}
            </div>
          </section>
        ))
      )}

      <p className="mt-8 max-w-[46rem] px-1 text-ui-caption leading-[1.75] text-ink-4">
        机会来自公开资料，不是投资建议。每个机会页都列出「还不知道什么」，动手之前先自己验证一遍。
        最近更新：{data.entries[0] ? fullDate(data.entries[0].publishedAt) : "—"}。
      </p>
    </div>
  );
}
