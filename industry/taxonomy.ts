// 这个行业的分类体系：类别、标签词表、公司（主体）名录，以及防止张冠李戴的身份词典。
// 模型按这里的词表打标签，主题页（topics.json）按标签归类，筛选栏按类别分组。
// OneBiz Radar：全球一人创业机会发现与验证。一级分类固定为四类，不增加第五类。

/**
 * 网页上的类别（筛选栏、卡片角标、RSS 分类订阅）。key 是网址和接口里的身份，上线后不要改。
 * section 是日报里的分节标题；guide 告诉结构抽取模型这一类收什么、和相邻类别的边界在哪。
 * 没归上类的资料在日报里放进第一个 key 为 opportunity 的类别所在的节。
 */
export const CATEGORIES = [
  {
    key: "opportunity",
    tagColor: "orange",
    label: "创业机会",
    feedLabel: "创业机会",
    section: "创业机会",
    guide:
      "真实用户痛点、反复出现的抱怨、产品差评暴露的未满足需求、传统行业低效流程、AI 带来的新商业机会、现有产品没有覆盖的细分市场，以及值得一人创业研究的商业模式。重点是“有人正在为什么问题付出代价”，不是某项技术本身有多新。",
  },
  {
    key: "ai-practice",
    tagColor: "turquoise",
    label: "AI 实战",
    feedLabel: "AI 实战",
    section: "AI 实战",
    guide:
      "如何用 AI 做产品、提高效率、降低创业成本：AI 工具与技术更新、Agent、自动化工作流、AI 编程与产品开发实践、真实业务应用、降本增效案例。必须能落到具体做法或成本变化；纯技术发布且没有业务场景的，归这一类的技术侧，不要写成创业机会。",
  },
  {
    key: "product-case",
    tagColor: "indigo",
    label: "产品案例",
    feedLabel: "产品案例",
    section: "产品案例",
    guide:
      "别人如何找到需求、做出产品并建立生意：独立开发者产品、一人公司、AI SaaS、Micro SaaS、垂直工具、产品化服务，以及成功、失败和转型案例。重点是可观察的需求来源、产品形态、定价和结果；只有融资新闻没有产品与用户细节的不算案例。",
  },
  {
    key: "growth",
    tagColor: "green",
    label: "增长变现",
    feedLabel: "增长变现",
    section: "增长变现",
    guide:
      "如何获得用户、实现收入和持续经营：SEO、内容营销、社交媒体获客、产品定价、订阅与收费模式、销售转化、用户增长、商业化实践。要有渠道、转化、定价或收入上的具体做法与数据；泛泛的“增长很重要”这类没有具体做法与数据的评论，不归这一类。",
  },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/**
 * 这个行业最受关注的一类发布：日报报头的计数按它数。没有这样一类的行业设成 null。
 */
export const RELEASE: { category: string; tag: string; unit: string } | null = null;

/** 周报月报的总述可以直接写、不必在报道里找到出处的行业通用词（小写）。站名会自动算进去。 */
export const PLAIN_TERMS: readonly string[] = ["ai", "saas", "mvp", "seo", "api", "ceo", "b2b", "b2c", "ltv", "arpu", "pmf"];

/**
 * 内容理解一步给每篇资料判的“内容类型”（写在 prompts/content-understanding.md 里，改了类型要同步改那份提示词）。
 * 评分提示词（prompts/selection-score.md）按类型给五个维度不同的权重。
 */
export const ITEM_TYPES = [
  "user_pain",
  "product_review",
  "community_discussion",
  "product_launch",
  "success_case",
  "failure_case",
  "ai_capability",
  "growth_case",
  "opinion_analysis",
] as const;

// ── 标签词表 ────────────────────────────────────────────────────────────────────────────

/** 每篇资料的第一个标签必须是这些“分类标签”之一。 */
export const CATEGORY_TAGS = [
  "需求信号", "用户痛点", "产品差评", "社区讨论", "产品发布", "创业案例", "失败/转型", "商业模式", "AI 工具", "AI 自动化", "增长获客", "定价/收费", "一人公司", "其他",
] as const;

/** 可选的主题标签。 */
export const TOPIC_TAGS = [
  "SaaS", "Agent", "Micro SaaS", "独立开发", "SEO", "内容营销", "订阅制", "产品化服务", "垂直工具", "自动化工作流", "跨境电商", "知识付费", "招聘/HR", "法律", "电商",
] as const;

/** 可选的实体标签（公司、机构、平台）。 */
export const ENTITY_TAGS = ["OpenAI", "Anthropic", "Google", "Indie Hackers", "Product Hunt", "Y Combinator", "GitHub", "Stripe", "Hacker News", "Notion"] as const;

/** 模型常写的近义词，统一成词表里的写法。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  "需求": "需求信号", "痛点": "用户痛点", "抱怨": "用户痛点", "差评": "产品差评",
  "讨论": "社区讨论", "发帖": "社区讨论", "新产品": "产品发布", "上线": "产品发布", "发布": "产品发布",
  "案例": "创业案例", "成功案例": "创业案例", "失败案例": "失败/转型", "转型": "失败/转型",
  "变现": "商业模式", "收入": "商业模式", "利润": "商业模式",
  "AI工具": "AI 工具", "agent": "Agent", "智能体": "Agent", "自动化": "AI 自动化",
  "获客": "增长获客", "营销": "增长获客", "seo": "SEO", "增长": "增长获客",
  "定价": "定价/收费", "收费": "定价/收费", "订阅": "订阅制",
  "独立开发者": "独立开发", "solo": "一人公司", "一人企业": "一人公司",
  "saas": "SaaS", "micro-saas": "Micro SaaS", "小额订阅": "Micro SaaS",
};

/** 网页前端展示的标签名：把内部斜杠写法换成自然短词，null 表示不对读者展示。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "失败/转型": "失败与转型",
  "定价/收费": "定价与收费",
  "AI 工具": "AI 工具",
  "AI 自动化": "AI 自动化",
};

// ── 公司与主体 ──────────────────────────────────────────────────────────────────────────

/**
 * 公司/产品主题：id → 显示名、卡片上显示的标签（null 表示只用 entity:<id> 归类）、别名。
 */
export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  openai: { name: "OpenAI", displayTag: "OpenAI", aliases: ["OpenAI", "ChatGPT", "GPT", "Codex", "Sora"], orgNames: ["OpenAI"] },
  anthropic: { name: "Anthropic", displayTag: "Anthropic", aliases: ["Anthropic", "Claude"], orgNames: ["Anthropic"] },
  google: { name: "Google", displayTag: "Google", aliases: ["Google", "Gemini", "谷歌"], orgNames: ["Google", "Google DeepMind", "谷歌"] },
  "indie-hackers": { name: "Indie Hackers", displayTag: "Indie Hackers", aliases: ["Indie Hackers", "IndieHackers"], orgNames: ["Indie Hackers"] },
  "product-hunt": { name: "Product Hunt", displayTag: "Product Hunt", aliases: ["Product Hunt", "ProductHunt"], orgNames: ["Product Hunt"] },
  "y-combinator": { name: "Y Combinator", displayTag: "Y Combinator", aliases: ["Y Combinator", "YC"], orgNames: ["Y Combinator", "YC"] },
  github: { name: "GitHub", displayTag: "GitHub", aliases: ["GitHub"], orgNames: ["GitHub"] },
  stripe: { name: "Stripe", displayTag: "Stripe", aliases: ["Stripe"], orgNames: ["Stripe"] },
  notion: { name: "Notion", displayTag: "Notion", aliases: ["Notion"], orgNames: ["Notion"] },
  figma: { name: "Figma", displayTag: "Figma", aliases: ["Figma"], orgNames: ["Figma"] },
  zapier: { name: "Zapier", displayTag: "Zapier", aliases: ["Zapier"], orgNames: ["Zapier"] },
  shopify: { name: "Shopify", displayTag: "Shopify", aliases: ["Shopify"], orgNames: ["Shopify"] },
  gumroad: { name: "Gumroad", displayTag: "Gumroad", aliases: ["Gumroad"], orgNames: ["Gumroad"] },
  substack: { name: "Substack", displayTag: "Substack", aliases: ["Substack"], orgNames: ["Substack"] },
  webflow: { name: "Webflow", displayTag: "Webflow", aliases: ["Webflow"], orgNames: ["Webflow"] },
};

/**
 * 身份词典：摘要和标题里出现的公司，必须在原文里也出现过，否则退回原标题、丢掉摘要（防止模型张冠李戴）。
 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "openai", name: "OpenAI", patterns: [/openai|chatgpt|\bgpt-?[o\d]|\bcodex\b|\bsora\b/i] },
  { id: "anthropic", name: "Anthropic", patterns: [/anthropic|\bclaude\b/i] },
  { id: "google", name: "Google / Gemini", patterns: [/google|deepmind|\bgemini\b/i] },
  { id: "y-combinator", name: "Y Combinator", patterns: [/y\s?combinator|\byc\b/i] },
  { id: "product-hunt", name: "Product Hunt", patterns: [/product\s?hunt/i] },
  { id: "indie-hackers", name: "Indie Hackers", patterns: [/indie\s?hackers/i] },
  { id: "stripe", name: "Stripe", patterns: [/\bstripe\b/i] },
  { id: "github", name: "GitHub", patterns: [/github/i] },
  { id: "notion", name: "Notion", patterns: [/\bnotion\b/i] },
  { id: "shopify", name: "Shopify", patterns: [/shopify/i] },
];

/** 这些域名上的文章，发布方就是对应的公司。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "openai", domains: ["openai.com"] },
  { entityId: "anthropic", domains: ["anthropic.com"] },
  { entityId: "google", domains: ["blog.google", "deepmind.google"] },
  { entityId: "y-combinator", domains: ["ycombinator.com"] },
  { entityId: "indie-hackers", domains: ["indiehackers.com"] },
  { entityId: "product-hunt", domains: ["producthunt.com"] },
  { entityId: "stripe", domains: ["stripe.com"] },
];

/** 原文里的这些写法也算提到了对应公司。没有就留空数组。 */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [];
