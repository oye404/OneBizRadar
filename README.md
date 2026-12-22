<p align="center">
  <b>OneBiz Radar</b><br>
  全球一人创业机会发现与验证平台<br>
  <sub>发现真实需求，研究赚钱模式，验证值得做的生意。</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-176b75?style=flat-square" alt="MIT License">
  <img src="https://img.shields.io/badge/Node.js-24-176b75?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/TypeScript-ESM-176b75?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PostgreSQL-17-176b75?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17">
  <img src="https://img.shields.io/badge/React_Router-SSR-176b75?style=flat-square&logo=reactrouter&logoColor=white" alt="React Router SSR">
  <img src="https://img.shields.io/badge/Docker-Compose-176b75?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose">
</p>

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="#界面预览">界面预览</a> ·
  <a href="#系统架构">系统架构</a> ·
  <a href="#核心流程图">核心流程图</a> ·
  <a href="#核心能力">核心能力</a> ·
  <a href="#目录结构">目录结构</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#改成你的行业">改成你的行业</a> ·
  <a href="#文档导航">文档导航</a>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/home-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/home-light.png">
    <img alt="OneBiz Radar 首页精选" src="docs/assets/home-light.png" width="100%">
  </picture>
</p>

## 这是什么

**OneBiz Radar** 是一个面向独立开发者、一人公司与小微创业者的**创业机会发现与验证平台**，也是一套完整的行业情报与机会引擎开源实现。

它每天自动从全球信源中采集真实用户讨论、产品差评、独立开发者案例与 AI 能力变化，经过**去重 → 预筛 → 双盲独立评分 → 结构化抽取 → 中文写作 → 事件归组与热度计算**，输出四大一级分类内容（**创业机会、AI 实战、产品案例、增长变现**）以及日报、周报、月报；并进一步从高价值精选资料中提炼**需求信号、一人创业机会与产品案例**，帮助读者用证据驱动的方式完成机会研究与验证。

如果你希望：
- **直接部署运行**：几分钟内启动属于你的一人创业情报站与机会库；
- **学习工程架构**：参考生产级的「多信源采集 + 大模型双盲评选 + 付费回执熔断 + 事件聚簇 + 插件化模块 + MCP/RSS/API 统一出口」全栈设计；
- **改造成其他垂直行业**：只需替换 `site/` 与 `industry/` 里的配置和提示词，几乎无需改动核心代码。

---

## 界面预览

### 1. 每日精选与外观系统（浅色 / 深色 / 字号与字体）

支持浅色、深色、跟随系统三态外观，以及默认 / 系统 / 思源黑体字体与字号切换；精选卡片展示来源、分类、AI 评分与答案先行的中文摘要。

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/home-light.png" alt="每日精选 - 浅色模式" width="100%">
      <p align="center"><sub>每日精选（浅色森林墨绿主题）</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/home-dark.png" alt="每日精选 - 深色模式" width="100%">
      <p align="center"><sub>每日精选（深色重设计主题）</sub></p>
    </td>
  </tr>
</table>

### 2. 创业机会库与三维度机会详情

每日从真实需求信号中提炼 3～5 条创业机会（宁缺毋滥），详情页完整拆解 **需求证据、商业可行性、一人创业可行性** 三个维度，标注证据等级（E1–E4）、未知信息与 9 项可执行验证建议。

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/opportunities-light.png" alt="创业机会库" width="100%">
      <p align="center"><sub>机会库：按分类、研究阶段与证据等级浏览</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/opportunity-detail.png" alt="机会详情页" width="100%">
      <p align="center"><sub>机会详情：A 需求证据 / B 商业可行性 / C 一人创业可行性</sub></p>
    </td>
  </tr>
</table>

### 3. 产品案例库与 Agent 接入（MCP / RSS / REST API）

拆解已跑通、失败与转型的真实产品案例（事实、推断与未知严格分开）；同时面向 AI Agent 与自动化工具提供匿名只读的 MCP、RSS、REST API、`llms.txt` 与 OpenAPI 3.1 入口。

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/cases-light.png" alt="产品案例库" width="100%">
      <p align="center"><sub>产品案例库：成功 / 失败 / 转型复盘</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/agent-light.png" alt="Agent 接入页与外观设置" width="100%">
      <p align="center"><sub>Agent 接入中心（MCP / RSS / API）与侧栏外观设置</sub></p>
    </td>
  </tr>
</table>

### 4. 管理后台（机会审核与匿名访问统计）

统一后台壳集成信源管理、内容诊断、模型评测（SelectBench）、预算熔断以及扩展模块页面（机会/信号/案例管理与无 Cookie 匿名访问统计）。

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/admin-opportunities.png" alt="后台机会管理" width="100%">
      <p align="center"><sub>后台机会管理：证据审核、手动提炼与关联信号</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/admin-visits.png" alt="后台匿名访问统计" width="100%">
      <p align="center"><sub>后台访问统计：每日 PV / 去重访客趋势（无 Cookie）</sub></p>
    </td>
  </tr>
</table>

---

## 系统架构

整个系统采用**三进程分离 + 单一公开读取层 + 插件化业务模块**架构：前端网页不直连数据库，读者访问绝不触发大模型调用；所有付费请求均经过回执记账与预算熔断保护。

```mermaid
flowchart TB
  subgraph Sources["外部信源层（6 种采集方式）"]
    S1["RSS / Atom"]
    S2["网页列表 (web_list)"]
    S3["JSON 接口 (json_list)"]
    S4["X 账号 (x_search)"]
    S5["微信公众号 (mp_account)"]
    S6["外部脚本推送 (/api/ingest)"]
  end

  subgraph Customization["站点与行业定制层（零改核心代码）"]
    SITE["site/<br/>站名文案 · 品牌 · 模型预设 · 模块清单"]
    IND["industry/<br/>分类词表 · 主题 · 示范信源 · 提示词 · 门槛"]
    MOD["modules/<br/>opportunities 机会模块 · visits 访问统计模块"]
  end

  subgraph Runtime["三进程运行时"]
    direction LR
    WORKER["apps/worker<br/>pg-boss 任务队列 & 定时调度<br/>采集 · 评测 · 归组 · 报刊 · 机会提炼"]
    API["apps/api (Fastify)<br/>统一公开读取层 publication/<br/>站点 API · v1 · RSS · MCP · 后台 API"]
    WEB["apps/web (React Router SSR)<br/>纯 HTTP 读 API<br/>不直连数据库 · 不触发模型"]
  end

  subgraph Infra["存储与成本治理层"]
    PG[("PostgreSQL 17<br/>业务表 · 模块表 · pg-boss")]
    COST["付费回执 receipts.ts<br/>预算熔断 · 安全阀开关"]
    LLM["OpenAI 兼容模型 / 向量 / Jina"]
  end

  subgraph Outlets["多渠道对外出口（人机同源）"]
    O1["Web 网站 & 后台 (/admin)"]
    O2["RSS 订阅 (精选/全部/分类/报刊)"]
    O3["REST API v1 & OpenAPI 3.1"]
    O4["MCP Server (/api/mcp) & llms.txt"]
    O5["飞书 / 钉钉推送 & IndexNow"]
  end

  Sources --> WORKER
  Customization -.配置与插口注入.-> WORKER
  Customization -.配置与插口注入.-> API
  Customization -.页面与导航注入.-> WEB

  WORKER --> COST --> LLM
  WORKER <--> PG
  API <--> PG
  WEB <-->|HTTP| API

  API --> O2
  API --> O3
  API --> O4
  WORKER --> O5
  WEB --> O1
```

### 几条核心工程约束

1. **单一公开读取层**：网页、RSS、公开 API、MCP、站点地图与分享图全部经由 `packages/backend/src/publication/` 读取，统一执行可见性、精选席位与撤回规则。
2. **页面零模型调用**：读者打开页面只读数据库既有结果；大模型只在 `worker` 异步任务中调用。
3. **付费回执与预算熔断**：每次模型、X、公众号、Jina 请求先记回执再调用（`providers/receipts.ts`），重试复用结果不重复扣费，并按分/时/日限额熔断。
4. **安全阀默认关闭**：`COLLECT_ENABLED`、`MODEL_CALLS_ENABLED`、推送与索引提交开关仅在显式设为 `true` 时生效，方便本地调试与离线测试。

---

## 核心流程图

### 流程一：从原始信源到每日精选、事件热点与报刊

```mermaid
flowchart LR
  A["1. 信源采集<br/>自适应抓取频率"] --> B["2. 入库判重 & 清洗<br/>旧文归档不刷屏"]
  B --> C["3. 预筛 (prefilter)<br/>拦截明显无关内容"]
  C -->|BLOCK| DROP["不进入公开池"]
  C -->|PASS / UNKNOWN| D["4. 双盲独立评分<br/>同标准独立打两次分"]
  C -->|并行| E["5. 结构化抽取<br/>分类 · 标签 · 主体 · 事实"]
  D --> F{"两次均分 ≥<br/>分级门槛?<br/>T1:60 / T1.5:65 / T2:76"}
  E --> G["6. 中文写作 & 校验<br/>防张冠李戴 · 术语修订"]
  F -->|达标候选| G
  F -->|未达标| POOL["进入全部动态<br/>(均分 ≥ 40 可浏览)"]
  G --> H["7. 事件归组 & 去重<br/>向量召回 + 模型判定<br/>+ 异构模型复核"]
  H -->|新信息/代表稿| SEL["进入每日精选<br/>(publication/)"]
  H -->|重复/无新信息| POOL
  H --> HEAT["8. 事件热度计算<br/>48h 独立信源计数<br/>24h 半衰期衰减"]
  SEL --> REP["9. 自动成刊<br/>日报 08:00 (纯规则)<br/>周报/月报 (汇编+导读)"]
```

### 流程二：一人创业机会发现与验证闭环

```mermaid
flowchart LR
  S["近 3 天精选资料"] --> EX["每日 06:20 定时提炼<br/>(支持后台手动触发)"]
  EX --> N["需求信号 (need_signals)<br/>痛点 · 场景 · 强度 · 原文证据"]
  EX --> O["创业机会 (opportunities)<br/>每日 3~5 条，宁缺毋滥"]
  EX --> P["产品案例 (product_cases)<br/>成功 / 失败 / 转型<br/>事实 · 推断 · 未知分离"]
  N -.支撑关联.-> O
  O --> V["9 项验证建议<br/>关键假设 · 访谈对象 · 判定门槛"]
  V --> MY["读者「我的机会」<br/>匿名本地收藏 · 备注 · 验证记录"]
  V --> REV["后台证据审核<br/>E1(付费数据) ~ E4(趋势推测)<br/>仅人工审核可推进至「已验证」"]
```

---

## 核心能力

| 模块 | 能力说明 |
|---|---|
| **六种信源采集** | 支持 `RSS`、`网页列表`、`JSON 接口`、`X 账号`、`微信公众号` 及外部脚本推送；信源分三级（`T1` 一手官方、`T1_5` 准官方、`T2` 媒体/个人），按产出自动调节抓取频率，支持后台试抓预览 |
| **双盲精选评分** | 预筛后按同一标准独立打两次分，结合信源分级门槛入选；同条新闻在机器出口仅占一席，换说法重复报道不进精选；内置 SelectBench 金标评测体系 |
| **结构化写作与防幻觉** | 输出中文标题、答案先行的摘要、机会提示与外文全文翻译；通过身份词典防止模型把原文未提及的公司写进标题；纯链接 X 帖子不浪费模型调用 |
| **事件聚簇与热度** | 用标题摘要向量（或文本重合度）召回近两周报道，模型判断同事件/后续进展，拿不准的由复核模型把关；热度按 48h 独立来源与 24h 半衰期计算 |
| **日报 / 周报 / 月报** | 日报每天 08:00 纯规则编排（零模型调用）；周报（周一 10:00）与月报（每月 1 日 10:30）从日报汇编，模型只写总述和导读且校验数字与专名不编造 |
| **一人创业机会库** | 独立模块 `modules/opportunities/`：提炼需求信号、三维度创业机会与产品案例，强制输出未知信息与待验证问题；AI 不会擅自把机会标为“已验证” |
| **我的机会（免登录）** | 基于匿名设备键保存在本地与模块表，无需注册即可收藏机会、记录研究状态、下一步动作与真实市场验证记录 |
| **完整管理后台** | 信源健康监控与试抓、内容诊断与人工覆写、每一步独立选模型、SelectBench 评测对比、付费预算熔断、操作审计、机会审核与无 Cookie 访问统计 |
| **面向 Agent 开放** | 完整提供 RSS（精选/全部/全文/分类/报刊）、REST API v1（OpenAPI 3.1）、Streamable HTTP MCP Server（`/api/mcp`）、Agent Markdown 与 `llms.txt` |

---

## 目录结构

```text
OneBizRadar/
├── apps/
│   ├── api/                  # Fastify API 服务（站点接口、公开 v1、RSS、MCP、图片代理、后台 API）
│   ├── worker/               # pg-boss 任务队列与定时调度（采集、模型分析、归组、成刊、清理）
│   └── web/                  # React Router SSR 前端（浅色/深色外观系统、纯 HTTP 访问 api）
├── packages/
│   ├── backend/              # 核心业务引擎（sources / content / editorial / events / publication / reports / providers / admin）
│   └── contracts/            # 跨进程共享类型契约（API、后台接口、模块协议、站点配置类型）
├── modules/                  # 插件化业务模块（独立路由、API、迁移与测试，不侵入引擎代码）
│   ├── opportunities/        # 机会库、需求信号、产品案例、我的机会与后台审核
│   └── visits/               # 无 Cookie 匿名 PV / UV 访问统计
├── site/                     # 本站专属配置（site.ts 站名文案、models.ts 模型预设、brand/ 品牌、modules/ 模块清单）
├── industry/                 # 行业知识包（taxonomy.ts 分类词表、sources.json 示范信源、selection.ts 门槛、prompts/ 提示词）
├── database/migrations/      # 在线安全数据库迁移脚本（按文件名顺序执行）
├── scripts/                  # 初始化（init-env）、迁移、种子导入、评测（eval-*）、冒烟与 MCP 检查脚本
├── docs/                     # 架构、定制、信源、精选校准、事件归组与部署文档
└── tests/                    # 后端与架构边界自动化测试（本地假服务，不访问外部网络）
```

> **学习建议**：想快速看懂代码流向，推荐按 `docs/architecture.md` → `site/site.ts` → `industry/taxonomy.ts` → `packages/backend/src/editorial/analyze.ts` → `packages/backend/src/publication/scope.ts` → `modules/opportunities/server.ts` 的顺序阅读。

---

## 快速开始

### 方式一：Docker Compose 一键启动（推荐）

前置要求：[Docker](https://docs.docker.com/get-started/get-docker/)、[Node.js 24](https://nodejs.org/en/download)（运行 `init-env` 生成配置），以及任意 OpenAI 兼容模型 API Key（DeepSeek、通义千问、智谱 GLM 等均可）。

```bash
git clone https://github.com/oye404/OneBizRadar.git onebiz-radar
cd onebiz-radar
node scripts/init-env.ts --llm-key <你的模型 API Key>
docker compose up -d --build
```

启动后访问：
- 前台网站：<http://localhost:3000>
- 管理后台：<http://localhost:3000/admin>（密码见 `.env` 中的 `ADMIN_PASSWORD`）
- Agent 接入说明：<http://localhost:3000/agent>

首次启动会自动执行数据库迁移并导入示范信源（`industry/sources.json`），1～2 分钟内开始产出内容；第一批创业机会会在当天精选资料处理完成后由定时任务生成，也可以直接在 `/admin/opportunities` 点击「手动提炼一次」。

### 方式二：本地开发与测试

Node.js 24 直接运行 TypeScript，后端无需构建步骤：

```bash
# 安装依赖
npm install

# 1. 类型检查（全工作区）
npm run typecheck

# 2. 后端与模块自动化测试（库名必须以 _test 或 _ci 结尾，会自动建库迁移，不请求外网）
DATABASE_URL=postgres://127.0.0.1:5432/onebizradar_test npm test

# 3. 构建并测试前端 SSR
npm run build -w @onebizradar/web && npm run test:web

# 4. 站点启动后的端到端冒烟测试
node scripts/smoke.ts --base http://localhost:3000
```

更多生产部署方案（域名与 HTTPS / Caddy、中国大陆网络与代理、数据备份、成本估算、无 Docker 部署）见 [部署文档](docs/deploy.md)。

---

## 改成你的行业

这套引擎与具体行业解耦：把 [`site/`](site/)（站名、文案、模型、品牌）和 [`industry/`](industry/)（分类、主题、信源、提示词、门槛）替换为你关心的领域，即可零侵入地拥有一个垂直行业情报站；站点独有功能可以像 `modules/opportunities/` 一样作为模块挂入。

完整步骤见 [改成你的行业](docs/customize.md)。如果你使用 Claude Code、Codex 等 AI Coding Agent，可以直接把仓库交给它：

```text
请读 AGENTS.md 和 docs/customize.md，把这个站改成「XX 行业」的热点与机会站。
我关心的是：……（写你想盯的信源、你觉得什么消息重要、什么算噪声，越具体越好）。
改完帮我跑 npm run typecheck、npm test 和 node scripts/smoke.ts，并告诉我还需要我自己决定哪些事。
```

---

## 文档导航

| 文档 | 内容 |
|---|---|
| [系统架构](docs/architecture.md) | 三个进程、不变的工程规则、目录说明、插件模块机制、在线迁移约定、对外出口与测试 |
| [改成你的行业](docs/customize.md) | 站名、分类、主题、信源、提示词、门槛、模型与品牌一步一步定制指南 |
| [信源配置](docs/sources.md) | 六种信源写法、试抓预览、分级与全文许可、抓取频率与外部推送接口 |
| [精选与校准](docs/selection.md) | 完整评选流水线、日报周报月报规则、用金标样本跑 `eval-selection` 校准门槛 |
| [事件归组与评测](docs/grouping.md) | 事件关系判定逻辑、复核机制以及成对样本评测方法 |
| [部署与运维](docs/deploy.md) | Docker Compose、域名与 HTTPS、中国大陆环境、升级更新、备份恢复与成本估算 |

**技术栈**：Node.js 24 · TypeScript · React Router（SSR）· Fastify · PostgreSQL 17 · pg-boss · Tailwind CSS · Docker Compose。

---

## 许可

代码采用 [MIT 许可证](LICENSE)。内置字体有各自许可，详见 [NOTICE](NOTICE)。
