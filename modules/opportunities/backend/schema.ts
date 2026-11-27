// 机会模块的数据形状：AI 输出契约、公开接口返回的类型、状态常量。
import { z } from "zod";

/** 证据等级：E1 有付费或经营数据，E2 多个真实用户讨论，E3 单一案例或自述，E4 主要靠趋势推测。 */
export const EVIDENCE_LEVELS = ["E1", "E2", "E3", "E4"] as const;
export type EvidenceLevel = (typeof EVIDENCE_LEVELS)[number];

/** 系统机会状态（证据驱动的研究阶段），与用户个人的研究状态分开。 */
export const OPPORTUNITY_STATUSES = ["exploring", "need-validation", "business-validation", "worth-validating", "validated", "abandoned"] as const;
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];

/** 用户个人研究状态。 */
export const RESEARCH_STATUSES = ["to-research", "researching", "validating", "worth-building", "abandoned"] as const;
export type ResearchStatus = (typeof RESEARCH_STATUSES)[number];

/** 四大一级分类的 key，与 industry/taxonomy.ts 一致。 */
export const CATEGORY_KEYS = ["opportunity", "ai-practice", "product-case", "growth"] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const VALIDATION_METHODS = [
  "用户访谈",
  "社区需求验证",
  "竞品和定价研究",
  "落地页测试",
  "等候名单测试",
  "人工交付测试",
  "预售或付费意愿测试",
  "MVP 使用反馈",
] as const;

export interface ValidationPlan {
  assumption: string;
  uncertainty: string;
  where: string;
  howMany: number;
  questions: string[];
  methods: string[];
  continueIf: string;
  reevaluateIf: string;
  firstStep?: string;
}

export interface Opportunity {
  id: number;
  slug: string;
  name: string;
  oneLiner: string;
  category: CategoryKey;
  status: OpportunityStatus;
  evidenceLevel: EvidenceLevel;
  targetUsers: string;
  scenario: string;
  pain: string;
  demandEvidence: string;
  existingSolutions: string;
  competitors: string[];
  gaps: string;
  businessModel: string;
  paidEvidence: string;
  aiAdvantage: string;
  soloEntry: string;
  acquisition: string;
  firstCustomers: string;
  judgement: string;
  unknowns: string[];
  questions: string[];
  demandScore: number | null;
  businessScore: number | null;
  soloScore: number | null;
  dimensionNotes: { demand: string; business: string; solo: string };
  validation: ValidationPlan;
  /** 发现来源：从关联信号的信源去重聚合（如「Indie Hackers · Hacker News」）。 */
  sourceSummary: string;
  publishedAt: string;
  updatedAt: string;
}

export interface Signal {
  id: number;
  articleId: string | null;
  problem: string;
  userSegment: string;
  scenario: string;
  pain: string;
  evidence: string;
  strength: number;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string | null;
}

export interface ProductCase {
  id: number;
  slug: string;
  name: string;
  url: string | null;
  founder: string | null;
  outcome: "success" | "failure" | "pivot";
  targetUsers: string;
  problem: string;
  solution: string;
  pricing: string;
  traction: string;
  acquisition: string;
  revenueNote: string;
  analysis: string;
  takeaways: string[];
  facts: string[];
  inferences: string[];
  unknowns: string[];
  sources: Array<{ title: string; url: string }>;
  publishedAt: string;
}

export interface ValidationRecord {
  date: string;
  method: string;
  contacts: number;
  feedback: string;
  paid: boolean;
  result: string;
  decision: string;
  note: string;
  createdAt: string;
}

export interface UserOpportunity {
  opportunityId: number;
  /** 是否还在「我的机会」列表里；取消收藏只翻掉它，备注和验证记录保留。 */
  saved: boolean;
  researchStatus: ResearchStatus;
  note: string;
  nextAction: string;
  validations: ValidationRecord[];
  savedAt: string;
  updatedAt: string;
}

const blankValidation = { assumption: "", uncertainty: "", where: "", howMany: 10, questions: [], methods: [], continueIf: "", reevaluateIf: "" };

export const ValidationPlanSchema = z.object({
  assumption: z.string().default(""),
  uncertainty: z.string().default(""),
  where: z.string().default(""),
  howMany: z.number().int().min(0).max(1000).default(10),
  questions: z.array(z.string()).default([]),
  methods: z.array(z.string()).default([]),
  continueIf: z.string().default(""),
  reevaluateIf: z.string().default(""),
  firstStep: z.string().optional(),
});

export const SignalDraftSchema = z.object({
  index: z.number().int().min(0),
  problem: z.string(),
  userSegment: z.string().default(""),
  scenario: z.string().default(""),
  pain: z.string().default(""),
  evidence: z.string().default(""),
  strength: z.number().int().min(1).max(5).default(1),
});

export const OpportunityDraftSchema = z.object({
  name: z.string(),
  oneLiner: z.string().default(""),
  category: z.enum(CATEGORY_KEYS).default("opportunity"),
  targetUsers: z.string().default(""),
  scenario: z.string().default(""),
  pain: z.string().default(""),
  demandEvidence: z.string().default(""),
  existingSolutions: z.string().default(""),
  competitors: z.array(z.string()).default([]),
  gaps: z.string().default(""),
  businessModel: z.string().default(""),
  paidEvidence: z.string().default(""),
  aiAdvantage: z.string().default(""),
  soloEntry: z.string().default(""),
  acquisition: z.string().default(""),
  firstCustomers: z.string().default(""),
  judgement: z.string().default(""),
  evidenceLevel: z.enum(EVIDENCE_LEVELS).default("E4"),
  unknowns: z.array(z.string()).default([]),
  questions: z.array(z.string()).default([]),
  demandScore: z.number().int().min(0).max(100).nullable().default(null),
  businessScore: z.number().int().min(0).max(100).nullable().default(null),
  soloScore: z.number().int().min(0).max(100).nullable().default(null),
  dimensionNotes: z
    .object({ demand: z.string().default(""), business: z.string().default(""), solo: z.string().default("") })
    .default({ demand: "", business: "", solo: "" }),
  signalIndexes: z.array(z.number().int().min(0)).default([]),
  validation: ValidationPlanSchema.default(blankValidation),
});

export const CaseDraftSchema = z.object({
  name: z.string(),
  url: z.string().default(""),
  founder: z.string().default(""),
  outcome: z.enum(["success", "failure", "pivot"]).default("success"),
  targetUsers: z.string().default(""),
  problem: z.string().default(""),
  solution: z.string().default(""),
  pricing: z.string().default(""),
  traction: z.string().default(""),
  acquisition: z.string().default(""),
  revenueNote: z.string().default(""),
  analysis: z.string().default(""),
  takeaways: z.array(z.string()).default([]),
  facts: z.array(z.string()).default([]),
  inferences: z.array(z.string()).default([]),
  unknowns: z.array(z.string()).default([]),
  sources: z.array(z.object({ title: z.string().default(""), url: z.string().default("") })).default([]),
  signalIndexes: z.array(z.number().int().min(0)).default([]),
  opportunityIndexes: z.array(z.number().int().min(0)).default([]),
});

export const ExtractResultSchema = z.object({
  signals: z.array(SignalDraftSchema).default([]),
  opportunities: z.array(OpportunityDraftSchema).default([]),
  cases: z.array(CaseDraftSchema).default([]),
});

export type ExtractResult = z.infer<typeof ExtractResultSchema>;
export type OpportunityDraft = z.infer<typeof OpportunityDraftSchema>;
export type SignalDraft = z.infer<typeof SignalDraftSchema>;
export type CaseDraft = z.infer<typeof CaseDraftSchema>;
