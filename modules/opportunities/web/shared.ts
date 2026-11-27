// 机会模块网页共用的常量与类型。类型只做类型导入，不会把后端代码带进浏览器包。
import { beijingDate, beijingDay as engineBeijingDay } from "@onebizradar/contracts/time";
import type { Opportunity, ProductCase, Signal, UserOpportunity, ValidationPlan, ValidationRecord } from "../backend/schema.ts";

export type { Opportunity, ProductCase, Signal, UserOpportunity, ValidationPlan, ValidationRecord };

/** 四大一级分类。固定四类，不增加第五类。 */
export const CATEGORIES = [
  { key: "opportunity", label: "创业机会", hint: "有人正在为某个问题付出代价" },
  { key: "ai-practice", label: "AI 实战", hint: "AI 能力带来的新做法" },
  { key: "product-case", label: "产品案例", hint: "别人已经做过的产品和生意" },
  { key: "growth", label: "增长变现", hint: "获客、定价、转化怎么做" },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]["key"];

export const categoryLabel = (key: string): string => CATEGORIES.find((c) => c.key === key)?.label ?? "创业机会";

/** 证据等级：数字越小证据越硬。 */
export const EVIDENCE: Record<string, { label: string; tone: string; hint: string }> = {
  E1: { label: "E1 有付费或经营数据", tone: "text-accent", hint: "有真实付费、客户或公开经营数据" },
  E2: { label: "E2 多个真实用户讨论", tone: "text-ink-2", hint: "多个真实用户在讨论、反馈或使用" },
  E3: { label: "E3 单一案例或自述", tone: "text-ink-3", hint: "只有单一案例、创始人自述或有限验证" },
  E4: { label: "E4 主要靠趋势推测", tone: "text-ink-4", hint: "主要根据趋势推测，证据最弱" },
};

/** 系统研究状态：由证据推进，不由用户改。 */
export const SYSTEM_STATUS: Record<string, string> = {
  exploring: "探索中",
  "need-validation": "待验证需求",
  "business-validation": "验证商业模式",
  "worth-validating": "值得验证",
  validated: "已验证",
  abandoned: "已放弃",
};

/** 用户自己的研究状态，和系统状态分开记。 */
export const RESEARCH_STATUS = [
  { key: "to-research", label: "待研究" },
  { key: "researching", label: "调研中" },
  { key: "validating", label: "验证中" },
  { key: "worth-building", label: "值得开发" },
  { key: "abandoned", label: "已放弃" },
] as const;

/** 八种验证方法。机会的验证建议只会从中选 1–3 个。 */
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

export const outcomeLabel = (outcome: string): string =>
  outcome === "failure" ? "已失败" : outcome === "pivot" ? "已转型" : "已跑通";

/** 北京时间的日期（“11月27日”），用于按天分组。换算只在 contracts/time.ts 里做。 */
export function beijingDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return engineBeijingDay(date);
}

/** 北京时间的完整日期（“2026年11月27日”）。 */
export function fullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = beijingDate(date);
  return `${Number(day.slice(0, 4))}年${Number(day.slice(5, 7))}月${Number(day.slice(8, 10))}日`;
}

/** 按发布日分组，最近的在前。 */
export function groupByDay<T extends { publishedAt: string }>(list: T[]): Array<{ day: string; items: T[] }> {
  const groups: Array<{ day: string; items: T[] }> = [];
  for (const item of list) {
    const day = beijingDay(item.publishedAt);
    const last = groups.at(-1);
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}
