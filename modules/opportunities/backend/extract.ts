// 从最近的精选资料里提炼需求信号和创业机会。模型调用只走 chatJson（回执与预算熔断自动生效）。
import { SITE } from "@onebizradar/site";
import { sql } from "@onebizradar/backend/db";
import { chatJson } from "@onebizradar/backend/providers/llm";
import { modelRoute } from "@onebizradar/backend/editorial/models";
import { promptText, promptVersion } from "@onebizradar/backend/editorial/prompts";
import { selectedCondition } from "@onebizradar/backend/publication/scope";
import { ExtractResultSchema } from "./schema.ts";
import { saveExtraction, type SignalSourceRow } from "./store.ts";

const PROMPT = "opportunity-extract";

interface Candidate {
  articleId: string;
  title: string;
  summary: string;
  reason: string;
  category: string | null;
  sourceName: string;
  url: string;
  publishedAt: string | null;
}

/** 最近三天已精选的资料，作为提炼的输入。太多会让一次调用失焦，取最近 40 条。 */
async function candidates(limit: number): Promise<Candidate[]> {
  const rows = await sql<Record<string, unknown>[]>`
    SELECT p.article_id, p.title, p.summary, p.reason, p.category, s.name AS source_name, p.url, p.timeline_at
    FROM publications p JOIN sources s ON s.id = p.source_id
    WHERE ${selectedCondition(new Date())} AND p.timeline_at > now() - interval '3 days'
    ORDER BY p.timeline_at DESC
    LIMIT ${limit}`;
  return rows.map((row) => ({
    articleId: String(row.article_id),
    title: String(row.title ?? ""),
    summary: String(row.summary ?? ""),
    reason: String(row.reason ?? ""),
    category: row.category ? String(row.category) : null,
    sourceName: String(row.source_name ?? ""),
    url: String(row.url ?? ""),
    publishedAt: row.timeline_at instanceof Date ? row.timeline_at.toISOString() : null,
  }));
}

function render(list: Candidate[]): string {
  if (!list.length) return "";
  return list
    .map((item, i) =>
      [
        `[${i}] 标题：${item.title}`,
        `摘要：${item.summary || "（无）"}`,
        `提示：${item.reason || "（无）"}`,
        `分类：${item.category || "（未分类）"}`,
        `来源：${item.sourceName}`,
        `时间：${item.publishedAt?.slice(0, 10) ?? "未知"}`,
        `链接：${item.url}`,
      ].join("\n"),
    )
    .join("\n\n");
}

/** 一次提炼：调模型 → 校验 JSON → 写机会、信号与案例。 */
export async function extractOpportunities(limit = 40): Promise<{ created: number; cases: number; signals: number; candidates: number }> {
  const list = await candidates(limit);
  if (!list.length) return { created: 0, cases: 0, signals: 0, candidates: 0 };

  const { model, fallbackModel } = await modelRoute("opportunityExtract");
  const result = await chatJson({
    model,
    fallbackModel,
    purpose: "opportunity_extract",
    subject: `opportunities:${new Date().toISOString().slice(0, 10)}`,
    promptVersion: promptVersion(PROMPT),
    system: promptText(PROMPT, { siteName: SITE.name }),
    user: `下面是最近三天的资料，共 ${list.length} 条。\n\n${render(list)}`,
    schema: ExtractResultSchema,
    temperature: 0.3,
    maxTokens: 12000,
  });

  const sources: SignalSourceRow[] = list.map((item, index) => ({
    index,
    articleId: item.articleId,
    sourceName: item.sourceName,
    sourceUrl: item.url,
    publishedAt: item.publishedAt,
  }));

  const written = await saveExtraction(result.data.opportunities, result.data.signals, result.data.cases, sources);
  return { created: written.opportunities, cases: written.cases, signals: result.data.signals.length, candidates: list.length };
}

export async function candidateCount(): Promise<number> {
  const [row] = await sql<{ n: number }[]>`
    SELECT count(*)::int AS n FROM publications p
    WHERE ${selectedCondition(new Date())} AND p.timeline_at > now() - interval '3 days'`;
  return row?.n ?? 0;
}
