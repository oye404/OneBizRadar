// 机会模块的读写：机会、需求信号、产品案例、用户研究记录。SQL 全部走 postgres.js 的参数化模板。
import { sql } from "@onebizradar/backend/db";
import type {
  CaseDraft,
  Opportunity,
  OpportunityDraft,
  ProductCase,
  Signal,
  ValidationPlan,
  ValidationRecord,
  UserOpportunity,
} from "./schema.ts";

type Row = Record<string, unknown>;

const iso = (value: unknown): string => (value instanceof Date ? value.toISOString() : String(value ?? ""));

function mapOpportunity(row: Row): Opportunity {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    oneLiner: String(row.one_liner ?? ""),
    category: row.category as Opportunity["category"],
    status: row.status as Opportunity["status"],
    evidenceLevel: row.evidence_level as Opportunity["evidenceLevel"],
    targetUsers: String(row.target_users ?? ""),
    scenario: String(row.scenario ?? ""),
    pain: String(row.pain ?? ""),
    demandEvidence: String(row.demand_evidence ?? ""),
    existingSolutions: String(row.existing_solutions ?? ""),
    competitors: (row.competitors ?? []) as string[],
    gaps: String(row.gaps ?? ""),
    businessModel: String(row.business_model ?? ""),
    paidEvidence: String(row.paid_evidence ?? ""),
    aiAdvantage: String(row.ai_advantage ?? ""),
    soloEntry: String(row.solo_entry ?? ""),
    acquisition: String(row.acquisition ?? ""),
    firstCustomers: String(row.first_customers ?? ""),
    judgement: String(row.judgement ?? ""),
    unknowns: (row.unknowns ?? []) as string[],
    questions: (row.questions ?? []) as string[],
    demandScore: row.demand_score === null || row.demand_score === undefined ? null : Number(row.demand_score),
    businessScore: row.business_score === null || row.business_score === undefined ? null : Number(row.business_score),
    soloScore: row.solo_score === null || row.solo_score === undefined ? null : Number(row.solo_score),
    dimensionNotes: (row.dimension_notes ?? { demand: "", business: "", solo: "" }) as Opportunity["dimensionNotes"],
    validation: (row.validation ?? {}) as ValidationPlan,
    sourceSummary: String(row.source_summary ?? ""),
    publishedAt: iso(row.published_at),
    updatedAt: iso(row.updated_at),
  };
}

function mapSignal(row: Row): Signal {
  return {
    id: Number(row.id),
    articleId: row.article_id ? String(row.article_id) : null,
    problem: String(row.problem ?? ""),
    userSegment: String(row.user_segment ?? ""),
    scenario: String(row.scenario ?? ""),
    pain: String(row.pain ?? ""),
    evidence: String(row.evidence ?? ""),
    strength: Number(row.strength ?? 1),
    sourceName: String(row.source_name ?? ""),
    sourceUrl: String(row.source_url ?? ""),
    publishedAt: row.published_at ? iso(row.published_at) : null,
  };
}

function mapCase(row: Row): ProductCase {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    url: row.url ? String(row.url) : null,
    founder: row.founder ? String(row.founder) : null,
    outcome: row.outcome as ProductCase["outcome"],
    targetUsers: String(row.target_users ?? ""),
    problem: String(row.problem ?? ""),
    solution: String(row.solution ?? ""),
    pricing: String(row.pricing ?? ""),
    traction: String(row.traction ?? ""),
    acquisition: String(row.acquisition ?? ""),
    revenueNote: String(row.revenue_note ?? ""),
    analysis: String(row.analysis ?? ""),
    takeaways: (row.takeaways ?? []) as string[],
    facts: (row.facts ?? []) as string[],
    inferences: (row.inferences ?? []) as string[],
    unknowns: (row.unknowns ?? []) as string[],
    sources: (row.sources ?? []) as ProductCase["sources"],
    publishedAt: iso(row.published_at),
  };
}

export async function listOpportunities(opts: { category?: string | null; limit: number }): Promise<Opportunity[]> {
  const category = opts.category && opts.category !== "all" ? opts.category : null;
  const rows = await sql<Row[]>`
    SELECT * FROM opportunities
    WHERE visibility = 'public' AND published_at <= now()
      ${category ? sql`AND category = ${category}` : sql``}
    ORDER BY published_at DESC, id DESC
    LIMIT ${opts.limit}`;
  return rows.map(mapOpportunity);
}

export async function getOpportunity(slug: string): Promise<Opportunity | null> {
  const [row] = await sql<Row[]>`
    SELECT * FROM opportunities WHERE slug = ${slug} AND visibility = 'public' AND published_at <= now()`;
  return row ? mapOpportunity(row) : null;
}

export async function getOpportunityById(id: number): Promise<Opportunity | null> {
  const [row] = await sql<Row[]>`SELECT * FROM opportunities WHERE id = ${id} AND visibility = 'public'`;
  return row ? mapOpportunity(row) : null;
}

/** 支撑这个机会的需求信号。信号本身独立存在：一个信号可以同时支撑几个机会。 */
export async function getSignalsFor(opportunityId: number): Promise<Signal[]> {
  const rows = await sql<Row[]>`
    SELECT s.* FROM need_signals s
    JOIN opportunity_signals l ON l.signal_id = s.id
    WHERE l.opportunity_id = ${opportunityId} ORDER BY s.id`;
  return rows.map(mapSignal);
}

export async function getCasesForOpportunity(opportunityId: number): Promise<ProductCase[]> {
  const rows = await sql<Row[]>`SELECT * FROM product_cases WHERE opportunity_id = ${opportunityId} AND visibility = 'public' ORDER BY id`;
  return rows.map(mapCase);
}

export async function listCases(limit: number): Promise<ProductCase[]> {
  const rows = await sql<Row[]>`
    SELECT * FROM product_cases WHERE visibility = 'public' AND published_at <= now()
    ORDER BY published_at DESC, id DESC LIMIT ${limit}`;
  return rows.map(mapCase);
}

export async function getCase(slug: string): Promise<ProductCase | null> {
  const [row] = await sql<Row[]>`
    SELECT * FROM product_cases WHERE slug = ${slug} AND visibility = 'public' AND published_at <= now()`;
  return row ? mapCase(row) : null;
}

function slugFor(name: string): string {
  const tail = Math.random().toString(36).slice(2, 7);
  const head = Date.now().toString(36).slice(-5);
  const readable = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return `op-${head}${readable ? `-${readable}` : ""}-${tail}`;
}

/** 最近两周已经有同名机会的，不重复创建（避免同一件事每天生成一次）。 */
async function recentByName(name: string): Promise<boolean> {
  const [row] = await sql<{ n: number }[]>`
    SELECT count(*)::int AS n FROM opportunities WHERE name = ${name} AND created_at > now() - interval '14 days'`;
  return (row?.n ?? 0) > 0;
}

export interface SignalSourceRow {
  index: number;
  articleId: string | null;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string | null;
}

/** 最近两周已经有同名案例的，不重复创建。 */
async function recentCaseByName(name: string): Promise<boolean> {
  const [row] = await sql<{ n: number }[]>`
    SELECT count(*)::int AS n FROM product_cases WHERE name = ${name} AND created_at > now() - interval '14 days'`;
  return (row?.n ?? 0) > 0;
}

/** 写入一次提炼结果：先写需求信号，再写机会与案例，最后把三者按序号连起来。返回新建的机会数与案例数。 */
export async function saveExtraction(
  drafts: OpportunityDraft[],
  signals: Array<{ index: number; problem: string; userSegment: string; scenario: string; pain: string; evidence: string; strength: number }>,
  cases: CaseDraft[],
  sources: SignalSourceRow[],
): Promise<{ opportunities: number; cases: number }> {
  const byIndex = new Map(sources.map((s) => [s.index, s]));
  const signalIds = new Map<number, number>();

  // 信号独立入库：它先于机会存在，一个信号可以支撑几个机会。
  for (const signal of signals) {
    const source = byIndex.get(signal.index);
    const [row] = await sql<{ id: number }[]>`
      INSERT INTO need_signals (article_id, problem, user_segment, scenario, pain, evidence, strength, source_name, source_url, published_at)
      VALUES (${source?.articleId ?? null}, ${signal.problem}, ${signal.userSegment}, ${signal.scenario},
        ${signal.pain}, ${signal.evidence}, ${signal.strength}, ${source?.sourceName ?? ""}, ${source?.sourceUrl ?? ""},
        ${source?.publishedAt ? new Date(source.publishedAt) : null}) RETURNING id`;
    if (row) signalIds.set(signal.index, Number(row.id));
  }

  let createdOpportunities = 0;
  // 草稿序号 → 新建机会的 id：案例要靠它挂到自己相关的机会上（没写进去的草稿不在表里）。
  const opportunityIds = new Map<number, number>();
  for (const [draftIndex, draft] of drafts.entries()) {
    if (!draft.name.trim()) continue;
    if (await recentByName(draft.name)) continue;
    // 发现来源：从这次机会引用的信号对应的信源去重聚合。
    const sourceSummary = [...new Set(draft.signalIndexes.map((i) => byIndex.get(i)?.sourceName).filter((n): n is string => !!n && n !== ""))].join(" · ");
    const [row] = await sql<{ id: number }[]>`
      INSERT INTO opportunities (
        slug, name, one_liner, category, status, evidence_level, target_users, scenario, pain,
        demand_evidence, existing_solutions, competitors, gaps, business_model, paid_evidence,
        ai_advantage, solo_entry, acquisition, first_customers, judgement, unknowns, questions,
        demand_score, business_score, solo_score, dimension_notes, validation, source_summary, visibility, published_at
      ) VALUES (
        ${slugFor(draft.name)}, ${draft.name}, ${draft.oneLiner}, ${draft.category}, ${"exploring"}, ${draft.evidenceLevel},
        ${draft.targetUsers}, ${draft.scenario}, ${draft.pain}, ${draft.demandEvidence}, ${draft.existingSolutions},
        ${sql.json(draft.competitors)}, ${draft.gaps}, ${draft.businessModel}, ${draft.paidEvidence},
        ${draft.aiAdvantage}, ${draft.soloEntry}, ${draft.acquisition}, ${draft.firstCustomers}, ${draft.judgement},
        ${sql.json(draft.unknowns)}, ${sql.json(draft.questions)},
        ${draft.demandScore}, ${draft.businessScore}, ${draft.soloScore},
        ${sql.json(draft.dimensionNotes)}, ${sql.json(draft.validation)}, ${sourceSummary}, ${"public"}, now()
      ) RETURNING id`;
    if (!row) continue;
    const opportunityId = Number(row.id);
    createdOpportunities += 1;
    opportunityIds.set(draftIndex, opportunityId);
    for (const index of draft.signalIndexes) {
      const signalId = signalIds.get(index);
      if (signalId === undefined) continue;
      await sql`INSERT INTO opportunity_signals (opportunity_id, signal_id) VALUES (${opportunityId}, ${signalId}) ON CONFLICT DO NOTHING`;
    }
  }

  let createdCases = 0;
  for (const entry of cases) {
    if (!entry.name.trim()) continue;
    if (await recentCaseByName(entry.name)) continue;
    // 案例与机会的关联：序号指向同一次输出里的 opportunities 数组，只认真正写进去的那些。
    const linked = entry.opportunityIndexes.map((i) => opportunityIds.get(i)).find((id): id is number => id !== undefined) ?? null;
    const [row] = await sql<{ id: number }[]>`
      INSERT INTO product_cases (
        opportunity_id, slug, name, url, founder, outcome, target_users, problem, solution, pricing, traction,
        acquisition, revenue_note, analysis, takeaways, facts, inferences, unknowns, sources, visibility, published_at
      ) VALUES (
        ${linked}, ${slugFor(entry.name)}, ${entry.name}, ${entry.url || null}, ${entry.founder || null}, ${entry.outcome},
        ${entry.targetUsers}, ${entry.problem}, ${entry.solution}, ${entry.pricing}, ${entry.traction},
        ${entry.acquisition}, ${entry.revenueNote}, ${entry.analysis},
        ${sql.json(entry.takeaways)}, ${sql.json(entry.facts)}, ${sql.json(entry.inferences)}, ${sql.json(entry.unknowns)},
        ${sql.json(entry.sources)}, ${"public"}, now()
      ) RETURNING id`;
    if (row) createdCases += 1;
  }

  return { opportunities: createdOpportunities, cases: createdCases };
}

export async function getUserOpportunities(userKey: string): Promise<Array<{ entry: UserOpportunity; opportunity: Opportunity }>> {
  const rows = await sql<Row[]>`
    SELECT u.research_status, u.note, u.next_action, u.validations, u.saved, u.saved_at, u.updated_at, o.*
    FROM user_opportunities u JOIN opportunities o ON o.id = u.opportunity_id
    WHERE u.user_key = ${userKey} AND u.saved AND o.visibility = 'public'
    ORDER BY u.updated_at DESC
    LIMIT 200`;
  return rows.map((row) => ({
    entry: {
      opportunityId: Number(row.id),
      saved: row.saved === true,
      researchStatus: row.research_status as UserOpportunity["researchStatus"],
      note: String(row.note ?? ""),
      nextAction: String(row.next_action ?? ""),
      validations: (row.validations ?? []) as ValidationRecord[],
      savedAt: iso(row.saved_at),
      updatedAt: iso(row.updated_at),
    },
    opportunity: mapOpportunity(row),
  }));
}

export async function getUserEntry(userKey: string, opportunityId: number): Promise<UserOpportunity | null> {
  const [row] = await sql<Row[]>`
    SELECT * FROM user_opportunities WHERE user_key = ${userKey} AND opportunity_id = ${opportunityId}`;
  if (!row) return null;
  return {
    opportunityId,
    saved: row.saved === true,
    researchStatus: row.research_status as UserOpportunity["researchStatus"],
    note: String(row.note ?? ""),
    nextAction: String(row.next_action ?? ""),
    validations: (row.validations ?? []) as ValidationRecord[],
    savedAt: iso(row.saved_at),
    updatedAt: iso(row.updated_at),
  };
}

export async function saveUserState(
  userKey: string,
  opportunityId: number,
  patch: { researchStatus?: string; note?: string; nextAction?: string; saved?: boolean },
): Promise<void> {
  // 取消收藏只翻掉 saved：备注、状态和验证记录是读者自己的研究数据，留在原处。
  if (patch.saved === false) {
    await sql`
      UPDATE user_opportunities SET saved = false, updated_at = now()
      WHERE user_key = ${userKey} AND opportunity_id = ${opportunityId}`;
    return;
  }
  await sql`
    INSERT INTO user_opportunities (user_key, opportunity_id, research_status, note, next_action, saved)
    VALUES (${userKey}, ${opportunityId}, ${patch.researchStatus ?? "to-research"}, ${patch.note ?? ""}, ${patch.nextAction ?? ""}, ${patch.saved ?? true})
    ON CONFLICT (user_key, opportunity_id) DO UPDATE SET
      saved = COALESCE(${patch.saved ?? null}, user_opportunities.saved),
      research_status = COALESCE(${patch.researchStatus ?? null}, user_opportunities.research_status),
      note = COALESCE(${patch.note ?? null}, user_opportunities.note),
      next_action = COALESCE(${patch.nextAction ?? null}, user_opportunities.next_action),
      updated_at = now()`;
}

export async function appendValidation(userKey: string, opportunityId: number, record: ValidationRecord): Promise<void> {
  await sql`
    INSERT INTO user_opportunities (user_key, opportunity_id, validations)
    VALUES (${userKey}, ${opportunityId}, ${sql.json([record] as never)})
    ON CONFLICT (user_key, opportunity_id) DO UPDATE SET
      validations = user_opportunities.validations || ${sql.json([record] as never)}::jsonb,
      updated_at = now()`;
}

export async function setOpportunityStatus(id: number, status: string): Promise<void> {
  await sql`UPDATE opportunities SET status = ${status}, updated_at = now() WHERE id = ${id}`;
}

export async function countOpportunities(): Promise<number> {
  const [row] = await sql<{ n: number }[]>`SELECT count(*)::int AS n FROM opportunities`;
  return row?.n ?? 0;
}

/** 后台：所有机会（含未公开），按创建时间倒序，附信号数、案例数与可见性。 */
export async function adminList(limit: number): Promise<Array<Opportunity & { visibility: string; signalCount: number; caseCount: number }>> {
  const rows = await sql<Row[]>`
    SELECT o.*,
      (SELECT count(*)::int FROM opportunity_signals l WHERE l.opportunity_id = o.id) AS signal_count,
      (SELECT count(*)::int FROM product_cases c WHERE c.opportunity_id = o.id) AS case_count
    FROM opportunities o ORDER BY o.created_at DESC LIMIT ${limit}`;
  return rows.map((row) => ({
    ...mapOpportunity(row),
    visibility: String(row.visibility),
    signalCount: Number(row.signal_count ?? 0),
    caseCount: Number(row.case_count ?? 0),
  }));
}

/** 后台：单个机会（含未公开），不存在时返回 null。 */
export async function adminGetOpportunity(id: number): Promise<Opportunity & { visibility: string } | null> {
  const [row] = await sql<Row[]>`SELECT * FROM opportunities WHERE id = ${id}`;
  return row ? { ...mapOpportunity(row), visibility: String(row.visibility) } : null;
}

/** 后台：需求信号列表，按创建时间倒序，附所属机会名。 */
export async function listSignals(limit: number): Promise<Array<Signal & { opportunityNames: string[] }>> {
  const rows = await sql<Row[]>`
    SELECT s.*,
      COALESCE((SELECT array_agg(o.name ORDER BY o.name) FROM opportunity_signals l JOIN opportunities o ON o.id = l.opportunity_id WHERE l.signal_id = s.id), '{}') AS opportunity_names
    FROM need_signals s ORDER BY s.created_at DESC, s.id DESC LIMIT ${limit}`;
  return rows.map((row) => ({ ...mapSignal(row), opportunityNames: (row.opportunity_names ?? []) as string[] }));
}

/** 后台：产品案例列表，按创建时间倒序，附关联机会名。 */
export async function adminListCases(limit: number): Promise<Array<ProductCase & { opportunityName: string | null }>> {
  const rows = await sql<Row[]>`
    SELECT c.*, o.name AS opportunity_name
    FROM product_cases c LEFT JOIN opportunities o ON o.id = c.opportunity_id
    ORDER BY c.created_at DESC, c.id DESC LIMIT ${limit}`;
  return rows.map((row) => ({ ...mapCase(row), opportunityName: row.opportunity_name ? String(row.opportunity_name) : null }));
}

/** 后台：某个机会下所有读者记的验证记录（匿名设备键，只用于审核，不改原始内容）。 */
export async function getValidationRecordsForOpportunity(opportunityId: number): Promise<Array<{ researchStatus: string; validations: ValidationRecord[] }>> {
  const rows = await sql<Row[]>`
    SELECT research_status, validations FROM user_opportunities
    WHERE opportunity_id = ${opportunityId} AND jsonb_array_length(validations) > 0
    ORDER BY updated_at DESC LIMIT 50`;
  return rows.map((row) => ({
    researchStatus: String(row.research_status ?? ""),
    validations: (row.validations ?? []) as ValidationRecord[],
  }));
}

/** 后台：更新机会的系统状态、证据等级（证据审核）或可见性。 */
export async function updateOpportunity(
  id: number,
  patch: { status?: string; evidenceLevel?: string; visibility?: string },
): Promise<Opportunity & { visibility: string } | null> {
  const next = {
    status: patch.status ?? null,
    evidence_level: patch.evidenceLevel ?? null,
    visibility: patch.visibility ?? null,
  };
  await sql`
    UPDATE opportunities SET
      status = COALESCE(${next.status}, status),
      evidence_level = COALESCE(${next.evidence_level}, evidence_level),
      visibility = COALESCE(${next.visibility}, visibility),
      updated_at = now()
    WHERE id = ${id}`;
  return adminGetOpportunity(id);
}
