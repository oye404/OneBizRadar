// 我的机会：收藏过的机会、自己的研究状态与验证记录。
// 数据按浏览器里的匿名设备键取，服务端不认人，只认这个键；所以页面在浏览器里加载。
import { useEffect, useMemo, useState } from "react";
import { SITE } from "@onebizradar/site";
import { pageMeta } from "../../../apps/web/app/lib/seo";
import { Link } from "../../../apps/web/app/lib/link";
import { RESEARCH_STATUS, SYSTEM_STATUS, categoryLabel, fullDate, type Opportunity, type UserOpportunity } from "./shared";
import { ensureUserKey, getJson } from "./client";

interface Entry {
  entry: UserOpportunity;
  opportunity: Opportunity;
}

export function meta() {
  return pageMeta({
    locale: "zh",
    title: "我的机会",
    description: `你在 ${SITE.name} 收藏和跟进的机会、研究状态与验证记录。`,
    path: "/mine",
    noindex: true,
  });
}

export default function MinePage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [accepted, setAccepted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const key = ensureUserKey();
    if (!key) {
      setAccepted(false);
      setEntries([]);
      return;
    }
    getJson<{ entries: Entry[] }>("/api/my/opportunities", key)
      .then((data) => setEntries(data.entries))
      .catch(() => {
        setFailed(true);
        setEntries([]);
      });
  }, []);

  const shown = useMemo(
    () => (entries ?? []).filter((item) => filter === "all" || item.entry.researchStatus === filter),
    [entries, filter],
  );
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of entries ?? []) map.set(item.entry.researchStatus, (map.get(item.entry.researchStatus) ?? 0) + 1);
    return map;
  }, [entries]);

  return (
    <div className="pb-10">
      <header className="pb-4 pt-1">
        <h1 data-page-title="" className="text-ui-title-5 font-bold leading-[1.25] tracking-[-0.01em] text-ink lg:text-ui-title-2">
          我的机会
        </h1>
        <p className="mt-1.5 max-w-[42rem] text-ui-caption-lg leading-relaxed text-ink-3 lg:text-ui-label-lg">
          你收藏的机会和跟进到哪一步。记录存在这台设备的浏览器里，不上传，也不需要注册。
        </p>
      </header>

      {!accepted && (
        <div className="card mb-4 px-5 py-4">
          <p className="text-ui-label leading-[1.8] text-ink-2">浏览器禁用了本地存储，记录存不下来。关掉无痕模式或允许本站存储后再试。</p>
        </div>
      )}
      {failed && (
        <div className="card mb-4 px-5 py-4">
          <p className="text-ui-label leading-[1.8] text-ink-2">读取记录失败，稍后刷新再试。</p>
        </div>
      )}

      {entries === null ? (
        <p className="px-1 text-ui-label text-ink-4">正在读取…</p>
      ) : entries.length === 0 ? (
        <div className="card rounded-sheet px-6 py-10 text-center">
          <p className="text-ui-body font-semibold text-ink">还没有收藏的机会</p>
          <p className="mx-auto mt-1.5 max-w-[32rem] text-ui-label leading-[1.75] text-ink-4">
            在机会页点「收藏」，它就会出现在这里。研究状态、备注和验证记录都跟着这条收藏走。
          </p>
          <Link to="/opportunities" className="mt-3 inline-block rounded-full bg-accent px-3.5 py-1.5 text-ui-caption font-semibold text-bg">
            去机会库
          </Link>
        </div>
      ) : (
        <>
          <nav aria-label="研究状态" className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-full px-3 py-1 text-ui-caption font-semibold transition-colors ${filter === "all" ? "bg-accent text-bg" : "well text-ink-3 hover:text-ink"}`}
            >
              全部 {entries.length}
            </button>
            {RESEARCH_STATUS.map((status) => (
              <button
                key={status.key}
                type="button"
                onClick={() => setFilter(status.key)}
                className={`rounded-full px-3 py-1 text-ui-caption font-semibold transition-colors ${filter === status.key ? "bg-accent text-bg" : "well text-ink-3 hover:text-ink"}`}
              >
                {status.label} {counts.get(status.key) ?? 0}
              </button>
            ))}
          </nav>

          {shown.length === 0 ? (
            <p className="px-1 text-ui-label text-ink-4">这个状态下还没有机会。</p>
          ) : (
            <ul className="grid gap-3">
              {shown.map(({ entry, opportunity }) => (
                <li key={opportunity.id} className="card px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ui-caption text-ink-4">
                    <span className="font-semibold text-ink-3">{categoryLabel(opportunity.category)}</span>
                    <span className="text-line-strong">·</span>
                    <span>{RESEARCH_STATUS.find((s) => s.key === entry.researchStatus)?.label ?? "待研究"}</span>
                    <span className="text-line-strong">·</span>
                    <span>系统状态：{SYSTEM_STATUS[opportunity.status] || "探索中"}</span>
                    {entry.validations.length > 0 && (
                      <>
                        <span className="text-line-strong">·</span>
                        <span>验证 {entry.validations.length} 次</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-ui-body-lg font-[650] leading-[1.5] text-ink">
                    <Link to={`/opportunities/${opportunity.slug}`} className="transition-colors hover:text-accent">
                      {opportunity.name}
                    </Link>
                  </h2>
                  {entry.nextAction && <p className="mt-1.5 text-ui-label leading-[1.7] text-ink-2">下一步：{entry.nextAction}</p>}
                  {entry.note && <p className="mt-1 line-clamp-2 text-ui-caption leading-[1.7] text-ink-3">{entry.note}</p>}
                  <p className="mt-2 text-ui-caption text-ink-4">收藏于 {fullDate(entry.savedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
