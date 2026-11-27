<p align="center">
  <b>OneBiz Radar</b><br>
  全球一人创业机会发现与验证平台<br>
  <sub>发现真实需求，研究赚钱模式，验证值得做的生意。</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-176b75?style=flat-square" alt="MIT License">
  <img src="https://img.shields.io/badge/Node.js-24-176b75?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/PostgreSQL-17-176b75?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17">
  <img src="https://img.shields.io/badge/Docker-Compose-176b75?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose">
</p>

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="#跑起来">跑起来</a> ·
  <a href="#它是怎么工作的">它是怎么工作的</a> ·
  <a href="#这个站加的东西">这个站加的东西</a> ·
  <a href="#文档">文档</a> ·
  <a href="#框架与上游">框架与上游</a>
</p>

<br>

## 这是什么

OneBiz Radar 是一个面向独立创业者和一人公司的创业机会发现与验证平台。它每天从一批信源里收资料——真实用户讨论、产品差评、独立开发者的案例、AI 能力变化——用大模型先筛一遍、再独立打两次分，挑出真正值得看的，写成中文标题和摘要；把同一件事的不同报道聚成一个事件；并从需求信号里提炼**创业机会**：需求证据、商业可行性、一人创业可行性三个维度，加上证据等级、未知信息和验证建议。读者可以收藏机会、记自己的研究进度、记录验证结果。

网站内容按四个一级分类组织：**创业机会、AI 实战、产品案例、增长变现**。每天早上出日报，每周一出周报，每月 1 日出月报。

这个仓库是它的完整实现：网站、后台、机会模块（`modules/opportunities/`）、精选流程、聚簇和热度算法、全部提示词的原文和入选门槛，都在这里。引擎基于开源框架 [OneBizRadar](https://github.com/oye404/OneBizRadar) 构建，站点的行业配置（`site/`、`industry/`）已替换为 OneBiz Radar 自己的内容。

## 它是怎么工作的

一条资料从信源进来，先判重，再预筛；可能重要的独立打两次分，写好中文标题和摘要，和别的报道聚成事件，算进热度。X 帖子没有正文或只有链接时，保留原帖的链接和图片，不调用写作或翻译模型。分数过了门槛、又不是精选里已有新闻的重复，才进精选；日报按规则编出当天要闻，周报、月报再从日报里汇编。每一步的提示词都在 [`industry/prompts/`](industry/prompts/)，改标准不用改代码。详见 [精选与校准](docs/selection.md)。

### 聚簇与热点

同一件事，官方发一篇、媒体转十篇、X 上吵一天，读者只需要看到一次。框架把它们聚成一个**事件**：先用标题摘要的向量（没配向量服务时比文字重合度）在最近两周里找候选，再让模型判断是同一件事、后续进展，还是两件事；拿不准的合并，写入前再让模型复核一遍（复核可以单独换一家模型，设 `GROUP_REVIEW_MODEL`）。

**热度**按事件算，不按文章算：48 小时内，每个独立来源只算一次，24 小时减半。重复抓取不会多算，一家媒体发十篇也只算一次，所以排在前面的，是真正有很多人在说的事。

### 机会是怎么提炼的

每天一次（后台也可以手动触发），模型从最近的精选资料里提炼三样东西，写进机会模块自己的表：

1. **需求信号**：谁遇到了什么问题、强度如何、原文证据是什么。
2. **创业机会**：目标用户、场景、痛点、需求证据、竞品与不足、商业模式假设、一人切入方式、获客渠道，以及**未知信息和待验证问题**。证据分四级（E1 有付费或经营数据 → E4 主要靠趋势推测），系统状态只能由证据审核推进，AI 不会把机会标成"已验证"。
3. **产品案例**：别人已经做过的产品和生意，成功、失败和转型，事实、推断和未知分开写。

每日机会目标 3～5 条，质量不足就少出，不凑数。

## 你会得到什么

| | |
|---|---|
| **六种信源** | RSS、网页列表、JSON 接口、X 账号、微信公众号，以及你自己脚本推送进来的内容。信源分三级（官方一手、官方账号与准官方、媒体与个人），各级入选门槛不同；抓取频率按产出自动调整 |
| **精选** | 预筛，同一份评分标准独立打两次分，再按信源分级的门槛决定入选；同一条新闻只占一条，换个说法的重复不进 |
| **写作** | 中文标题、答案先行的摘要、机会提示，外文全文翻译；分类、标签和新闻事实单独抽取；防止模型把原文没提到的公司写进标题 |
| **聚簇** | 不同来源报道的同一件事聚成一个事件，后续进展挂在同一个事件下，事件页有综述；人工改过的归属不会被覆盖 |
| **日报、周报、月报** | 日报按规则编出当天要闻，不调模型；周报月报从日报里汇编，模型只写总述和栏目导读 |
| **机会库** | 每天从需求信号里提炼的一人创业机会，独立详情页：三维度分析、证据等级、未知信息、验证建议 |
| **产品案例** | 成功、失败和转型案例，商业模式与获客分析，事实与推断分开 |
| **我的机会** | 收藏机会、研究状态、备注、下一步动作、验证记录；匿名设备键，不需要注册，数据只存读者自己的浏览器 |
| **后台** | 机会管理、证据审核、需求信号与案例管理、验证记录查看；信源管理与试抓、人工更正、每一步单独换模型、预算熔断、运行记录与告警 |
| **给 Agent 用** | RSS（精选、全部、全文、日报、周报、月报）、公开 API、MCP、Agent Markdown、`llms.txt`，同一份内容给人看也给 Agent 用 |

## 跑起来

需要 [Docker](https://docs.docker.com/get-started/get-docker/)、[Node.js 24](https://nodejs.org/en/download)（运行 `init-env` 生成配置要用），和一个 OpenAI 兼容的模型 API Key（DeepSeek、千问、智谱都可以）。

```bash
git clone <这份仓库> onebiz-radar
cd onebiz-radar
node scripts/init-env.ts --llm-key <你的模型 API Key>
docker compose up -d --build
```

打开 <http://localhost:3000>。后台在 `/admin`，管理员密码在 `.env` 的 `ADMIN_PASSWORD` 里。首次启动会导入示范信源（`industry/sources.json`），一两分钟后开始有内容，第一批机会要等当天的资料处理完之后由定时任务（或后台手动提炼）生成。

机器上没有 Node、服务器在中国大陆、要配域名和 HTTPS，或者不用 Docker 直接跑，见 [部署](docs/deploy.md)。本机跑测试的方法见 [架构](docs/architecture.md) 与 [`AGENTS.md`](AGENTS.md)。

## 想把它改成另一门生意

这套引擎不挑行业。把 [`site/`](site/)（站名、文案、品牌）和 [`industry/`](industry/)（分类、信源、提示词、门槛）换成你的行业内容，代码基本不用动，顺序见 [改成你的行业](docs/customize.md)。用 Claude Code、Codex 这类 Agent 时，把仓库交给它，说：

```text
请读 AGENTS.md 和 docs/customize.md，把这个站改成「XX 行业」的热点站。
我关心的是：……（写你想盯的信源、你觉得什么消息重要、什么不重要，越具体越好）。
改完帮我跑 npm run typecheck、npm test 和 node scripts/smoke.ts，并告诉我还需要我自己决定哪些事。
```

## 文档

| 文档 | 内容 |
|---|---|
| [改成你的行业](docs/customize.md) | 站名、分类、主题、信源、提示词、门槛、模型、品牌，一步一步来 |
| [信源](docs/sources.md) | 六种信源怎么配，分级和全文，抓取频率，外部推送接口 |
| [精选与校准](docs/selection.md) | 一条资料怎么变成精选、怎么编进日报周报月报，怎么用自己的样本校准 |
| [事件归组与关系评测](docs/grouping.md) | 事件关系怎么判断，怎么用自己标注的成对样本评测 |
| [部署](docs/deploy.md) | Docker、域名和 HTTPS、中国大陆、更新、备份、花多少钱 |
| [架构](docs/architecture.md) | 三个进程、几条不变的规则、目录、模块、数据库迁移、对外出口、测试 |

技术栈：Node.js 24 · TypeScript · React Router（服务端渲染）· Fastify · PostgreSQL · pg-boss · Tailwind CSS · Docker Compose。

## 框架与上游

引擎来自开源框架 [OneBizRadar](https://github.com/oye404/OneBizRadar)（作者 [数字生命卡兹克](https://github.com/KKKKhazix)），框架本身的更新、问题反馈和社区交流都在上游仓库进行；本站自己的行业配置和机会模块不在上游范围内。感谢原作者把这套引擎开源出来。

## 许可

代码使用 [MIT 许可证](LICENSE)。OneBizRadar 的名字和 Logo 不在许可范围内，本站对它的引用仅限于标注引擎来源。字体有自己的许可，见 [NOTICE](NOTICE)。
