# OneBiz Radar V1.1 改造审计报告

- 审计日期：2026-11-27
- 审计对象：`/Users/oush/progream/mygit/OneBizRadar`（OneBizRadar 开源框架）
- 对照规范：`SPEC/OneBiz Radar V1.1 — 最终产品需求与开发规范.md`
- 审计方式：三路并行只读审计（后端流水线与数据库 / API·前端·测试 / site·industry 配置），机会模块源码与机会提示词逐文件核查，`npm run typecheck` 实测。未修改任何代码、数据库、环境变量、依赖与信源配置。

---

## 〇、最重要的前提：改造已由 WorkBuddy 完成了大半

仓库当前**不是**"纯 OneBizRadar 待改造"状态。`.workbuddy/memory/2026-11-27.md` 记录、并经本次审计对源码实证确认：开发工具 WorkBuddy 已于当日按 SPEC 实现了 **P0 全部 + P1 全部 + 后台管理（SPEC 12.4）**：

- 品牌/行业定制：`site/site.ts`（站名 OneBiz Radar、subject 创业、隐藏 /hot /topics）、`industry/taxonomy.ts`（四大分类 + 9 种内容类型）、`industry/topics.json`（13 主题）、`industry/sources.json`（12 信源，与 SPEC 4.3 清单一致）、`industry/prompts/opportunity-extract.md`、`opportunity-validate.md`
- `modules/opportunities` 模块：5 张表（迁移 0194–0202）、公开与后台 HTTP 接口、5 个前台页面、4 个后台页面、每日 06:20 提炼任务、sitemap 接入
- WorkBuddy 自述验证：typecheck 全绿、standalone 测试通过、迁移应用、冒烟 30 项全过（其中"typecheck 全绿"本次已复测确认；冒烟/页面 200 因站点当前未运行无法复测）

因此本报告按"**现状对照 SPEC 验收标准**"编写：第八节的差距清单就是剩余开发范围。

---

## 一、当前架构和技术栈

- **运行时**：Node.js 24 直接运行 TypeScript（后端无构建步骤）；PostgreSQL 17；Docker Compose 三进程。
- **进程**：`apps/api`（Fastify，:3001，持库与全部 HTTP 接口）、`apps/web`（React Router 8 SSR + Tailwind 4 + Vite，:3000，只经 HTTP 读 api）、`apps/worker`（pg-boss 队列 + cron，采集与模型任务）。
- **共享包**：`packages/contracts`（跨进程契约）、`packages/backend`（全部业务逻辑；公开读取唯一出口 `packages/backend/src/publication/`）。
- **行业/站点配置包**：`industry`（@onebizradar/industry：taxonomy/selection/sources/topics/prompts）、`site`（@onebizradar/site：site.ts/models.ts/brand/pages/public/changelog/模块清单）。
- **模块机制**：`modules/*` 经 `site/modules/{index,server,web}.ts` 三份清单接入，引擎通过插座（http/models/schedules/sitemap/agent/llms）调用，从不直接 import 模块。当前只装 `@onebizradar/opportunities`。
- **付费治理**：所有付费请求先建回执（`providers/receipts.ts`）+ 预算熔断（budgets 表，0 即停）+ 模型熔断器 + 欠费自动停 900 秒。
- **安全阀**（默认关，仅 `true` 打开）：`COLLECT_ENABLED`、`MODEL_CALLS_ENABLED`、`FEISHU/DINGTALK/INDEXNOW/BAIDU_PUSH_*`。当前 `.env`：采集与模型调用**均关**、`LLM_API_KEY` 为空。
- **鉴权**：只有管理员（密码登录 ≥12 位 + 会话 + 写操作 CSRF + 审计日志 + 登录限流）；无普通用户体系。

## 二、已有功能及复用价值

引擎全部能力对 OneBiz 都成立且已在用：六种信源采集、判重（identity_key）、预筛、独立两次打分、中文写作、结构抽取（事实五要素）、聚簇（fact→story，向量召回 + 模型判定 + 复核 + 人工 correction 永不覆盖）、热度（48h 独立来源去重半衰）、日报（纯规则无模型）/周报/月报、主题页、双路搜索、收藏（浏览器本地）、RSS×6、公开 API v1、Agent Markdown、MCP、llms.txt、sitemap、OG 分享图、后台（信源/试抓/内容诊断/人工更正/模型切换与评测 SelectBench/运行记录/预算/审计）。

机会模块完全按插座机制接入，未侵入引擎——复用质量好。`need_signals.article_id`、`fact_articles`、`story_signals` 提供了"信号↔资料↔事件"的现成关联范式。

## 三、真实数据与 mock 数据边界

- `scripts/seed.ts` 只导入 12 个示范信源配置（ON CONFLICT DO NOTHING，不覆盖后台改动），不含任何演示内容；空库启动即空站。
- 评测金标样例（`industry/*.example.jsonl`）只被 `scripts/eval-*.ts` 读取，结果仅后台可见，不进公开出口。
- 测试一律连独立临时库（库名强制 `_test/_ci`）与本地假服务，推送关闭。
- 生产 API 无 mock 通道；外部推送入口自动创建的信源固定 `isolated`（不公开），需运营转正。
- **结论：生产环境没有 mock 数据路径**（SPEC 12.3 ✓）。`opportunities` 等表现在为空属正常——模型调用未开启。

## 四、现有信息采集能力

- 六种信源（rss / web_list / json_list / x_search / mp_account / external 推送），信源分级 T1/T1_5/T2/EXCLUDE_MP（EXCLUDE_MP 只进"全部动态"不评分），抓取间隔按产出自适应，`publishedAfter` 固定起点防旧文刷屏。
- 12 个示范信源全部为 RSS，与 SPEC 4.3 的 P0/P1 清单**逐条一致**（HN、Indie Hackers、GitHub Trending、OpenAI、Anthropic、HF Blog、Simon Willison、YC、Product Hunt、BetaList、Stripe、Ahrefs）。
- 差距：SPEC 4.1 第一层"真实需求来源"目前主要靠 HN 首页与 IH 博客 RSS，**Reddit 合规社区、产品评价、行业论坛、招聘信号类来源尚未接入**（框架的 web_list/json_list 能力可支撑，属信源运营工作而非开发工作）。SPEC 4.2 要求的信源贡献度元数据（需求信号贡献/商业案例贡献/质量）目前由 `sources.tags/uses/health` 部分承载，无专门统计——V1 可接受，P2 增强。

## 五、现有 AI 分析和评分能力

- 主流水线 5 步：预筛 → 独立两次评分（两次之和 ≥ 2×门槛才入选）→ 结构抽取 → 内容理解/写作 → 用词修正。门槛 T1:60 / T1_5:65 / T2:76，`understandFloor` 50、`browseFloor` 40；五轴（sig/nov/cred/reson/act）按 9 种内容类型加权成 0–100，定位为辅助排序（SPEC 5.4 ✓），噪声压制清单与注入防护在 `selection-score.md`/`safety.md`。
- 校准链路现成：`scripts/eval-selection.ts` + SelectBench 后台页，符合"门槛要用标注样本校准、不凭感觉改数字"。
- 机会分析已实装且与 SPEC 对齐：三大维度分（demand/business/solo，0–100 或 **null**，证据不足不硬填）、`dimensionNotes` 判断依据、E1–E4 证据等级、unknowns/questions、"最多 5 个机会、少于 3 个正常、不拆分凑数"（提示词明文）。SPEC 十的八问结构由机会字段布局完整覆盖。
- 残留（详见第八节）：预筛提示词仍按"AI 相关"召回；`selection.ts` 的 `classes`（ecosystem/leaderboard）是 AI 行业定义；`rules-domain.md`、`summarize-*.md` 有"AI 行业资深编辑/保留模型名 benchmark"等措辞。

## 六、时间线和分类系统

- 首页 = 品牌区 + 搜索 + 精选时间线（含分类筛选、无限滚动 + 光标翻页、返回快照恢复），未改造成仪表盘（SPEC 3.1 ✓）。"今日看点"另有日报头版栏目（规则生成，`DAILY_HIGHLIGHTS=3`）。
- 分类流路：`industry/taxonomy.ts` → `packages/contracts/src/taxonomy.ts`（公开词表，`PUBLIC_CATEGORIES.merge` 可在站点层调整，当前为空）→ Filters 组件直接渲染。四大分类 key：`opportunity / ai-practice / product-case / growth`。
- 导航：`NAV.hidden = ["/hot", "/topics"]`（热点榜、主题目录从导航隐藏但页面仍可达）；`modules/opportunities/web.tsx` 在桌面侧栏加「机会」节（机会库/我的机会）、手机底栏 tab、"我的"页入口。
- **未验证项**：AGENTS.md 要求的浏览器核对（默认/非默认配置、电脑侧栏/手机底栏/返回/我的入口布局）尚未做——需要站点跑起来后执行。

## 七、现有数据库模型

- 引擎 107 个迁移（0001–0193，开源版为裁剪子集，编号有空洞）：`sources/fetch_runs`、`articles/article_revisions/article_discoveries/translations`、`receipts/receipt_attempts/budgets/service_prices`、`analyses/editorial_overrides`、`publications/pool_search/selected_ledger/selected_state/english_copy`、`stories/story_aliases/story_links/story_digests/facts/fact_articles/story_signals/hot_rankings/story_heat_hourly/embeddings/grouping_decisions/grouping_overrides`、`reports/report_revisions`、支撑表（settings/job_runs/audit_log/admin_users/admin_sessions/feedback 系/notify 系/selectbench 系）。
- 机会模块 8 个迁移（0194–0202）：`opportunities`（24 个业务字段 + 三维度分 + dimension_notes + validation + source_summary + visibility）、`need_signals`（含 strength 1–5、article_id 关联）、`product_cases`（facts/inferences/unknowns/takeaways/sources 分离、outcome=success/failure/pivot）、`opportunity_signals`（多对多）、`user_opportunities`（匿名设备键主键 + validations jsonb）+ 2 个部分索引 + 1 列。迁移符合仓库约定（每文件一条语句、索引 CONCURRENTLY）。
- 无 ORM；TS 数据形状在 `modules/opportunities/backend/schema.ts`（zod）与 `packages/contracts`。

## 八、需求信号和机会研究能力的实现差距（剩余开发范围）

### 已对照 SPEC 确认达标
机会 24 字段（SPEC 6.3）✓；需求→产品→商业模式基础关联（SPEC 6.2）✓；三大维度 + 证据等级 + 未知/待验证（SPEC 5.3–5.5）✓；系统六状态与个人五状态分开（SPEC 6.4/9.2）✓；AI 无任何把机会标为"已验证"的路径，状态只能由管理员或用户验证记录推进 ✓；案例 facts/自述/推断/未知分离（SPEC 7.4）✓；每日上限 5、不凑数（SPEC 5.6）✓；SPEC 十五"明确不做"清单无一越界 ✓。

### 差距清单（按影响排序）

| # | 项 | 位置 | 影响 |
|---|---|---|---|
| 1 | **约 20 个测试文件硬编码旧 AI 行业字面量**（`category: "ai-models"`、标签"模型发布/论文·研究"、公司 `anthropic` 等），另有 6 个 import `@onebizradar/industry` 的测试需逐一核对 | `tests/`（analyze、industry-english.standalone、selected-card、publication、alerts、topics + discovery/report/reading/events/grouping 等夹具类） | `npm test` 在新行业下从未全量跑过，很可能红 |
| 2 | **预筛提示词仍按"AI 相关性"判 PASS/BLOCK** | `industry/prompts/prefilter.md` | 全局召回闸门；不重写则非 AI 内容（传统行业 AI 化等）可能被拦在门外 |
| 3 | 术语翻译规则整个文件是 AI 领域的 | `industry/prompts/rules-domain.md` | 写作质量 |
| 4 | 摘要提示词仍是"AI 行业资深编辑"，要求保留模型名/benchmark 分数 | `summarize-article*.md`、`summarize-long-post*.md`、`summarize-short-post*.md` 共 6 个 | 全部条目的中文标题摘要口径 |
| 5 | `classes`（ecosystem:70 / leaderboard:76）为 AI 行业定义 | `industry/selection.ts` | 信源类别门槛下限错位 |
| 6 | footer"由 OneBizRadar 开源框架驱动" + poweredBy=OneBizRadar；changelog 上线公告提 OneBizRadar；`docs/customize.md` 与三份 README 仍是 AI 行业叙事 | `site/site.ts`、`site/changelog.json`、`docs/`、`README*.md` | 品牌合规（README 明确"不要用 OneBizRadar 的名字和 Logo"） |
| 7 | ~~taxonomy 存在第五个一级分类 `opinion（观点）`~~ **已裁决移除（2026-11-27，已执行）**：删除 `industry/taxonomy.ts` 与 `industry/english.ts` 中的 opinion 项，growth 类 guide 中"归观点"的悬空指引改为"不归这一类"；`contracts` 词表、`{{categoryCount}}`、RSS 分类、筛选栏均为动态派生自动收缩；引擎 `edition.ts` 的 COMMENTARY 集合变空（通用机制保留）。验证：typecheck ✓、web build ✓、standalone 307/312（2 个失败为先前遗留：git 缺失致 `outbound-protocol` 挂、`text.standalone` 断言旧 AI 词表，见 #1） | `industry/taxonomy.ts`、`industry/english.ts` | SPEC 3.2 四大分类 ✓ |
| 8 | 取消收藏（saved=false）整行 DELETE，**连验证记录一起删** | `modules/opportunities/backend/store.ts:296` | 用户数据丢失风险 |
| 9 | `need_signals.opportunity_id` 列从未被写入（关联全走 opportunity_signals） | 迁移 0195 | 冗余列，建议 0203 迁移 DROP |
| 10 | `user_opportunities.opportunity_id` 无外键，POST 可造孤儿行（列表 join public 机会所以不可见，仅脏数据） | `store.ts` | 低风险，可选修 |
| 11 | 条款/隐私页仍是占位模板（版本/运营主体/联系方式待填） | `site/pages/terms.md`、`privacy.md` | 上线前必须由使用者确认内容（项目规则） |
| 12 | "AI 基于验证记录帮助总结"（SPEC 8.3 的"可以"项）未实现 | — | 可选，非必须 |

### 本审计无法闭环的验证（需部署后复核）
`npm test` 全量（无数据库容器在跑）、`npm run build -w @onebizradar/web && npm run test:web`、`scripts/smoke.ts`（站点未运行）、浏览器导航核对。typecheck 已实测通过（本机 Node 22.20 低于 react-router 期望，仅警告）。

## 九、验证记录功能的实现方案（已实现，陈述如下）

- 存储：`user_opportunities.validations` jsonb 数组，追加写（`||` 拼接），**AI 与后台均不改写原文**（后台只读查看，`getValidationRecordsForOpportunity`）。
- 记录字段与 SPEC 8.3 八项一一对应：日期/方式/接触人数/反馈/是否付费/实际结果/下一步决定/备注（`ValidationRecord`）。
- 接口：`POST /api/my/opportunities/:id/validations`（匿名设备键 `x-obr-user`，16–64 位校验；无登录体系，SPEC 9.3"如系统已有用户体系"不成立，采用设备键是合理 V1 决策，页面已有说明）。
- 验证建议：`opportunity-validate.md` 提示词按机会类型调整方法（企业流程→访谈/人工交付，消费者→社区/落地页，开发者→竞品定价/MVP），8 种方式白名单 = SPEC 8.2 原文，5–20 人访谈、firstStep 本周可做；每日定时为缺建议的机会补 3 个，后台可单机会重新生成。
- 待修：差距 #8（取消收藏连验证记录删除）。

## 十、需要修改的文件和数据库清单

**数据库**：无必须变更。可选：新增 `modules/opportunities/migrations/0203_*.sql` DROP `need_signals.opportunity_id`。（0194–0202 已符合迁移约定，不改历史文件。）

**代码**：
- `modules/opportunities/backend/store.ts`（或 api.ts）：取消收藏保留验证记录的最小修复
- `tests/` 约 26 个文件：行业字面量与 import 断言同步为 OneBiz 词表（守行为不守写法，随修随删过时断言）

**行业/站点配置**：
- `industry/prompts/`：`prefilter.md`（按四大分类重写收录边界）、`rules-domain.md`（创业/商业术语翻译规则）、6 个 `summarize-*.md`；顺带核查 `group-definitions.md`、`story-digest.md`、`report-period*.md` 的"新闻事件"措辞
- `industry/selection.ts`：`classes` 重定或清空
- `site/site.ts`：footerNote / poweredBy（去 OneBizRadar 字样）、视裁决改 `PUBLIC_CATEGORIES`
- `site/changelog.json`、`site/pages/terms.md`、`site/pages/privacy.md`（内容需使用者确认）

**文档**：`README.md`、`README.en.md`、`README.ja.md`、`docs/customize.md`（其余 docs 少量叙事）

**环境（使用者动作）**：`.env` 填 `LLM_API_KEY`，部署时将 `COLLECT_ENABLED`、`MODEL_CALLS_ENABLED` 设为 `true`。

## 十一、开发风险和工作量估计

| 风险 | 说明 | 缓解 |
|---|---|---|
| **无版本管理（最高）** | `.git` 目录于今日 11:15–12:29 之间消失（WorkBuddy 记忆亦标记，非其操作所致），一切改动不可回滚、无法比对 WorkBuddy 改了什么 | 先恢复 git（重新 init + 初始提交，或重连远端），再做任何修改 |
| 预筛重写改变全局召回 | 影响四分类内容供给，重写后行为需用真实数据验证 | 上线后观察首批结果；项目规则要求拿公开真实订阅跑改动前后对比 |
| 测试同步面大 | ~26 个文件，且新行业下全量测试从未跑过 | 先修 import 类（会硬失败），再修夹具类；以 `npm test` 全绿为准 |
| 部署环境坑 | 本机 Node 22 需走 Docker；Docker Desktop 代理指向未启动的 7897；postgres 大层拉取失败史（WorkBuddy 记录了解法） | 按 `.workbuddy/memory/2026-11-27.md` 的既验证路径操作 |
| opinion 分类裁决 | 影响公开词表、UI、RSS 分类 | 裁决后一处改动 + 全局搜索核对 |
| 上游同步 | 模块迁移占用 0194+，未来上游引擎迁移同号时同号文件分别执行（规则允许），语义需留意；内部包名 `@onebizradar/*` 建议保留（非对外品牌，改了徒增 diff） | 同步上游时检查编号段 |
| 收藏数据可靠性 | 匿名设备键存 localStorage，清缓存即失联、不可跨设备 | V1 接受（页面已说明）；P2 可选导出/导入 |

**工作量**：A 行业残留清理 ≈ 0.5–1 天；B 测试同步 ≈ 1 天；C 小修（#8/#9/#10）≈ 0.5 天；D 部署与验收闭环 ≈ 0.5–1 天。合计 **约 3–4 个人日**（不含门槛校准——需要使用者标注样本，无样本则先沿用现值上线观察）。

## 十二、分阶段实施计划

- **阶段 0（使用者先决，可并行）**：① 决定 git 恢复方式；② 裁决 opinion 分类去留；③ 提供条款/隐私内容；④ 决定何时部署（届时填 key 开阀）；⑤（可选）提供标注样本用于门槛校准。
- **阶段 A（P0 收尾·残留清理）**：第八节 #2–#7、#11——prompts 重写、selection classes、site 文案、README/docs。随做随跑 `npm run typecheck` + `npm run test:standalone`。
- **阶段 B（测试同步）**：#1——26 个测试文件同步，起本地 pg 跑 `npm test` 全绿。
- **阶段 C（代码小修）**：#8 取消收藏保留验证记录；#9 冗余列 0203 迁移；#10 视情况。
- **阶段 D（部署与验收）**：Docker 起站 → seed → `smoke.ts` → web 构建 + `test:web` → 浏览器核对导航（AGENTS.md 要求的默认/非默认、电脑/手机布局）→ 开采集与模型 → 观察首批真实机会质量 → 按需用 SelectBench 校准门槛。对照 SPEC 十四逐条验收。
- **阶段 E（P1 复核）**：验证链路端到端手工过一遍（收藏→备注→状态→验证记录→后台查看），确认 AI 无标"已验证"路径。

按 SPEC 第十六节，本报告为第一阶段产出。**等待确认后**，第二阶段将就上述范围提交具体实施步骤、预计修改文件、迁移方案、API/前端变化、测试方案与风险清单，确认后再动代码。
