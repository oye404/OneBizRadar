// 英文版用的行业词：类别、标签、主题和公司的英文名。键是 taxonomy.ts、topics.json 里的中文写法或 key；
// 换行业时和它们一起改。网页英文页和英文的公开接口都读这里，没写到的词照原样显示；tests/industry-english.standalone.test.ts 检查都写到了。
// 本站（OneBiz Radar）默认没有英文版（site/site.ts 的 ENGLISH = null），这里只为类型和接口预留完整词表。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  opportunity: { label: "Opportunities", feedLabel: "Opportunities", section: "Opportunities" },
  "ai-practice": { label: "AI in Practice", feedLabel: "AI in Practice", section: "AI in Practice" },
  "product-case": { label: "Product Cases", feedLabel: "Product Cases", section: "Product Cases" },
  growth: { label: "Growth & Monetization", feedLabel: "Growth & Monetization", section: "Growth & Monetization" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  需求信号: "Need signals", 用户痛点: "User pain points", 产品差评: "Product complaints", 社区讨论: "Community discussion",
  产品发布: "Product launches", 创业案例: "Startup cases", "失败/转型": "Failures & pivots", "失败与转型": "Failures & pivots",
  商业模式: "Business models", "AI 工具": "AI tools", "AI 自动化": "AI automation", 增长获客: "Growth & acquisition",
  "定价/收费": "Pricing & monetization", "定价与收费": "Pricing & monetization", 一人公司: "Solo founders", 其他: "Other",
  独立开发: "Indie development", 内容营销: "Content marketing", 订阅制: "Subscriptions", 产品化服务: "Productized services",
  垂直工具: "Vertical tools", 自动化工作流: "Automation workflows", 跨境电商: "Cross-border e-commerce",
  知识付费: "Knowledge monetization", "招聘/HR": "Recruiting & HR", 法律: "Legal", 电商: "E-commerce",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  openai: { name: "OpenAI", definition: "OpenAI's models, products, pricing and ecosystem changes, and what they mean for solo founders." },
  anthropic: { name: "Anthropic", definition: "Anthropic and Claude: capabilities, tools and how they're applied." },
  google: { name: "Google", definition: "Google and Gemini: products, developer tools and monetization moves." },
  "indie-hackers": { name: "Indie Hackers", definition: "Demand discussions, public revenue and startup post-mortems on Indie Hackers." },
  "product-hunt": { name: "Product Hunt", definition: "New product launches, positioning and early feedback on Product Hunt." },
  "y-combinator": { name: "Y Combinator", definition: "Y Combinator's methods, batches and public case studies." },
  "solo-founder": { name: "Solo Founders", definition: "How one person ships a product, earns revenue and keeps it going." },
  "micro-saas": { name: "Micro SaaS", definition: "Small, focused subscription products: demand, pricing, acquisition and retention." },
  "vertical-tools": { name: "Vertical Tools", definition: "Small tools and productized services for a specific industry or role." },
  "ai-automation": { name: "AI Automation", definition: "Real scenarios where agents and automation replace repetitive work." },
  "need-signals": { name: "Need Signals", definition: "Problems users complain about repeatedly, search for, or that existing products leave unsolved." },
  "business-cases": { name: "Business Cases", definition: "Products and businesses that succeeded, failed or pivoted, with a focus on demand and business model." },
  monetization: { name: "Growth & Monetization", definition: "Concrete approaches to acquisition channels, pricing, subscriptions and conversion." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Companies & Products", blurb: "Follow the key companies, platforms and products" },
  field: { name: "Startup Directions", blurb: "Browse by business shape: solo founders, Micro SaaS, vertical tools…" },
  genre: { name: "Content Types", blurb: "Browse by kind: need signals, business cases, growth & monetization…" },
};

/** 日报报头“N 个新模型”。本站没有“新模型”这一发布类别（RELEASE = null），词表仅为接口预留。 */
export const RELEASE_UNIT_EN = { one: "release", many: "releases" };
