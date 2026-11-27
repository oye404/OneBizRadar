<p align="center">
  <b>OneBiz Radar</b><br>
  Discover and validate one-person business opportunities, worldwide<br>
  <sub>Discover real demand. Study what makes money. Validate before you build.</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-176b75?style=flat-square" alt="MIT License">
  <img src="https://img.shields.io/badge/Node.js-24-176b75?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/PostgreSQL-17-176b75?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17">
  <img src="https://img.shields.io/badge/Docker-Compose-176b75?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose">
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="#run-it">Run it</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#what-this-site-adds">What this site adds</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#the-framework-upstream">The framework upstream</a>
</p>

<br>

## What this is

OneBiz Radar is a discovery and validation platform for solo founders and one-person companies. Every day it collects material from a set of sources — real user discussions, product complaints, indie-hacker case studies, changes in AI capabilities. A language model screens every item, then scores the promising ones twice, independently, and writes a Chinese headline and summary for each. Reports of the same story from different sources are clustered into one event. From the demand signals it distils **business opportunities**: evidence of demand, commercial viability and solo-founder feasibility, plus an evidence level, what is still unknown, and how to validate the opportunity. Readers can save opportunities, track their own research progress and record validation results.

The site is organised into four top-level categories: **opportunities, AI in practice, product cases, and growth & monetisation**. A daily briefing ships every morning, a weekly on Mondays, a monthly on the 1st.

This repository is the complete implementation: the website, the admin, the opportunities module (`modules/opportunities/`), the selection pipeline, the clustering and heat algorithms, and the full text of every prompt and every selection threshold. The engine is built on the open-source framework [OneBizRadar](https://github.com/oye404/OneBizRadar); the site's industry configuration (`site/`, `industry/`) has been replaced with OneBiz Radar's own.

## How it works

Material arrives from a source, is deduplicated, then pre-screened. Promising items get two independent scores, a Chinese headline and summary, are clustered with other reports of the same event, and feed the heat ranking. An X post without text or with only a link keeps the original link and images, without calling the writing or translation models. An item enters the selection only when its score clears the threshold and it is not a repeat of something already selected; the daily briefing is then composed by rule, and the weekly and monthly are compiled from dailies. Every prompt lives in [`industry/prompts/`](industry/prompts/) — change the standards without touching code. See [Selection and calibration](docs/selection.md).

### Clustering and heat

One story: the official post, ten media rewrites, a day of arguing on X — the reader sees it once. The framework clusters them into one **event**: candidates are found among the last two weeks by embedding similarity of headline and summary (or word overlap without an embedding service), a model judges same event / follow-up / different events, unsure cases merge, and a second model reviews before writing (the reviewer can be a different model, `GROUP_REVIEW_MODEL`).

**Heat** counts events, not articles: within 48 hours each independent source counts once, halved after 24 hours. Repeated fetching doesn't inflate it, and one outlet publishing ten pieces counts once — what rises to the top is what many people are actually talking about.

### How opportunities are distilled

Once a day (or on demand from the admin), a model distils three things from the recent selection into the opportunities module's own tables:

1. **Need signals**: who runs into which problem, how strong it is, and the evidence in the original text.
2. **Business opportunities**: target users, scenario, pain, demand evidence, competitors and their gaps, a business-model hypothesis, how a solo founder enters, acquisition channels — and **unknowns and open questions**. Evidence has four levels (E1 real payments or operating data → E4 mostly trend extrapolation); the system status only advances through evidence review, and AI never marks an opportunity "validated".
3. **Product cases**: businesses others have already built — successes, failures, pivots — with facts, inferences and unknowns kept apart.

The target is 3–5 opportunities a day; when quality falls short, fewer ship. Nothing is padded to hit the number.

## What you get

| | |
|---|---|
| **Six kinds of sources** | RSS, web lists, JSON endpoints, X accounts, WeChat official accounts, and pushes from your own scripts. Sources come in three tiers (first-party official, official accounts and quasi-official, media and individuals) with different thresholds; fetch frequency adapts to output |
| **Selection** | Pre-screening, two independent scores against one standard, admission by tier threshold; a story takes one slot, paraphrased repeats don't get in |
| **Writing** | Chinese headlines, answer-first summaries, an opportunity note, full translation of foreign text; category, tags and the news fact are extracted separately; the model cannot write a company into a headline the source never names |
| **Clustering** | The same event from different sources becomes one event with follow-ups attached and an overview on the event page; human corrections of the grouping are never overwritten |
| **Daily, weekly, monthly** | The daily is composed by rule, without a model; the weekly and monthly are compiled from dailies, with a model writing only the overview and section intros |
| **Opportunity library** | Solo-founder opportunities distilled daily from need signals, each with its own page: three-dimension analysis, evidence level, unknowns, validation plan |
| **Product cases** | Successes, failures and pivots, with business-model and acquisition analysis, facts and inferences apart |
| **My opportunities** | Save opportunities, research status, notes, next actions, validation records; an anonymous device key, no sign-up, the data lives in the reader's own browser |
| **Admin** | Opportunity management, evidence review, need-signal and case management, validation records; source management with trial fetches, human corrections, a model per step, budget circuit breakers, run logs and alerts |
| **For agents** | RSS (selected, all, full text, daily, weekly, monthly), a public API, MCP, Agent Markdown, `llms.txt` — the same content for people and for agents |

## Run it

You need [Docker](https://docs.docker.com/get-started/get-docker/), [Node.js 24](https://nodejs.org/en/download) (to run `init-env` and generate the config), and an OpenAI-compatible model API key (DeepSeek, Qwen, GLM and others all work).

```bash
git clone <this repository> onebiz-radar
cd onebiz-radar
node scripts/init-env.ts --llm-key <your model API key>
docker compose up -d --build
```

Open <http://localhost:3000>. The admin is at `/admin`; its password is `ADMIN_PASSWORD` in `.env`. The first start imports the demo sources (`industry/sources.json`); content appears within a couple of minutes, and the first opportunities are distilled by the scheduled task (or from the admin) after the day's material has been processed.

For a machine without Node, servers in mainland China, domains and HTTPS, or running without Docker, see [Deployment](docs/deploy.md) (in Chinese). Running the tests locally is described in [Architecture](docs/architecture.md) and [`AGENTS.md`](AGENTS.md), both in Chinese.

## Making it your business

The engine doesn't care about the field. Swap [`site/`](site/) (name, copy, branding) and [`industry/`](industry/) (categories, sources, prompts, thresholds) for your own field and the code mostly stays untouched — the steps are in [customisation](docs/customize.md) (in Chinese). With an agent such as Claude Code or Codex, hand it the repository and say:

```text
Please read AGENTS.md and docs/customize.md, and turn this site into a news/opportunity site for the "XX" field.
What I care about is: ... (which sources to watch, what counts as important, what is noise — the more specific the better).
When done, run npm run typecheck, npm test and node scripts/smoke.ts, and tell me which decisions are still mine to make.
```

## Documentation

| Document | Contents |
|---|---|
| [Make it your field](docs/customize.md) | Name, categories, topics, sources, prompts, thresholds, models, branding — step by step |
| [Sources](docs/sources.md) | The six source kinds, tiers and full text, fetch frequency, external push |
| [Selection and calibration](docs/selection.md) | How an item becomes a selection and lands in the briefings; calibrating with your own samples |
| [Event grouping](docs/grouping.md) | How event relations are judged; evaluating with your own labelled pairs |
| [Deployment](docs/deploy.md) | Docker, domains and HTTPS, mainland China, updates, backups, costs |
| [Architecture](docs/architecture.md) | The three processes, the invariants, the directories, modules, migrations, public outlets, tests |

The stack: Node.js 24 · TypeScript · React Router (server-side rendering) · Fastify · PostgreSQL · pg-boss · Tailwind CSS · Docker Compose.

## The framework upstream

The engine comes from the open-source framework [OneBizRadar](https://github.com/oye404/OneBizRadar) by [Khazix](https://github.com/KKKKhazix). Framework updates, bug reports and community discussion live in the upstream repository; this site's industry configuration and opportunities module are not part of it. Thank you for open-sourcing the engine.

## License

The code is under the [MIT license](LICENSE). The OneBizRadar name and logo are not covered by it; this site mentions them only to credit the engine. The fonts have their own licenses, see [NOTICE](NOTICE).
