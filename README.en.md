<p align="center">
  <b>OneBiz Radar</b><br>
  Discover and validate one-person business opportunities, worldwide<br>
  <sub>Discover real demand. Study what makes money. Validate before you build.</sub>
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
  <a href="README.md">简体中文</a> · <b>English</b> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="#screenshots">Screenshots</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#core-pipelines">Core pipelines</a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="#project-layout">Project layout</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#making-it-your-business">Customise</a> ·
  <a href="#documentation">Documentation</a>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/home-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/home-light.png">
    <img alt="OneBiz Radar Home" src="docs/assets/home-light.png" width="100%">
  </picture>
</p>

## What this is

**OneBiz Radar** is an open-source **opportunity discovery and validation platform** built for solo founders, indie hackers, and one-person businesses.

Every day it collects real user discussions, product complaints, indie-hacker case studies, and AI capability shifts across global sources. Each item runs through **deduplication → pre-screening → two independent LLM scores → structured extraction → Chinese editorial writing → event clustering & heat ranking**, organised into four categories (**Opportunities, AI in Practice, Product Cases, and Growth & Monetisation**) plus daily, weekly, and monthly briefings. From the selected signals, the platform distils **need signals, solo-founder business opportunities, and product cases** with explicit evidence levels (E1–E4), unknowns, and actionable validation plans.

---

## Screenshots

### 1. Daily Selection & Theme System (Light / Dark)

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/home-light.png" alt="Daily Selection - Light Mode" width="100%">
      <p align="center"><sub>Daily Selection (Light theme)</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/home-dark.png" alt="Daily Selection - Dark Mode" width="100%">
      <p align="center"><sub>Daily Selection (Dark theme)</sub></p>
    </td>
  </tr>
</table>

### 2. Opportunity Library & 3-Dimension Detail Page

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/opportunities-light.png" alt="Opportunity Library" width="100%">
      <p align="center"><sub>Opportunity Library with evidence levels and categories</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/opportunity-detail.png" alt="Opportunity Detail" width="100%">
      <p align="center"><sub>3-Dimension breakdown: Demand Evidence · Commercial Viability · Solo Feasibility</sub></p>
    </td>
  </tr>
</table>

### 3. Product Cases & Agent Access (MCP / RSS / REST API)

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/cases-light.png" alt="Product Cases" width="100%">
      <p align="center"><sub>Product Cases: successes, failures & pivots with facts separated from inferences</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/agent-light.png" alt="Agent Access & Appearance Settings" width="100%">
      <p align="center"><sub>Agent Access (MCP / RSS / REST API) & sidebar appearance controls</sub></p>
    </td>
  </tr>
</table>

### 4. Admin Console (Opportunity Review & Cookie-Free Visits Analytics)

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/admin-opportunities.png" alt="Admin Opportunities" width="100%">
      <p align="center"><sub>Admin Opportunity Management & evidence review</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/admin-visits.png" alt="Admin Visits Analytics" width="100%">
      <p align="center"><sub>Anonymous daily PV / UV analytics without cookies</sub></p>
    </td>
  </tr>
</table>

---

## Architecture

OneBiz Radar runs as **three separated processes** backed by a **single public read layer** (`publication/`) and a **modular plugin system**. Web pages never query the database directly and never trigger LLM calls; every paid external request goes through receipt tracking and budget circuit breakers.

```mermaid
flowchart TB
  subgraph Sources["External Sources (6 kinds)"]
    S1["RSS / Atom"]
    S2["Web Lists (web_list)"]
    S3["JSON Endpoints (json_list)"]
    S4["X Accounts (x_search)"]
    S5["WeChat Official Accounts"]
    S6["External Push (/api/ingest)"]
  end

  subgraph Customization["Site, Industry & Modules"]
    SITE["site/<br/>Branding · Copy · Model Presets · Module Registry"]
    IND["industry/<br/>Taxonomy · Topics · Seed Sources · Prompts · Thresholds"]
    MOD["modules/<br/>opportunities · visits"]
  end

  subgraph Runtime["Three-Process Runtime"]
    direction LR
    WORKER["apps/worker<br/>pg-boss Queue & Cron<br/>Collect · Score · Cluster · Briefings · Distil"]
    API["apps/api (Fastify)<br/>Single Read Layer: publication/<br/>Site API · v1 · RSS · MCP · Admin API"]
    WEB["apps/web (React Router SSR)<br/>HTTP-only to API<br/>No DB · No LLM Calls"]
  end

  subgraph Infra["Storage & Cost Controls"]
    PG[("PostgreSQL 17<br/>Core Tables · Module Tables · pg-boss")]
    COST["Paid Receipts (receipts.ts)<br/>Budget Circuit Breakers · Safety Valves"]
    LLM["OpenAI-compatible LLMs / Embeddings / Jina"]
  end

  subgraph Outlets["Public & Agent Outlets"]
    O1["Web UI & Admin (/admin)"]
    O2["RSS Feeds (Selected / All / Category / Briefings)"]
    O3["REST API v1 & OpenAPI 3.1"]
    O4["MCP Server (/api/mcp) & llms.txt"]
    O5["Feishu / DingTalk Push & IndexNow"]
  end

  Sources --> WORKER
  Customization -.config & hooks.-> WORKER
  Customization -.config & hooks.-> API
  Customization -.routes & nav.-> WEB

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

---

## Core pipelines

### Pipeline 1: Ingestion → Selection → Clustering → Briefings

```mermaid
flowchart LR
  A["1. Collect Sources<br/>Adaptive frequency"] --> B["2. Deduplicate & Clean<br/>Archive backfill"]
  B --> C["3. Pre-screen (prefilter)<br/>Filter obvious noise"]
  C -->|BLOCK| DROP["Excluded from public"]
  C -->|PASS / UNKNOWN| D["4. Double-Blind Scoring<br/>2 independent scores"]
  C -->|parallel| E["5. Structured Extraction<br/>Category · Tags · Entities · Facts"]
  D --> F{"Avg Score ≥<br/>Tier Threshold?<br/>T1:60 / T1.5:65 / T2:76"}
  E --> G["6. Editorial Writing<br/>Identity check & wording fix"]
  F -->|Candidate| G
  F -->|Below| POOL["All Feed<br/>(browse floor ≥ 40)"]
  G --> H["7. Event Clustering<br/>Vector recall + LLM judge<br/>+ Review model check"]
  H -->|New info / Rep| SEL["Daily Selection<br/>(publication/)"]
  H -->|Duplicate| POOL
  H --> HEAT["8. Event Heat<br/>48h unique sources<br/>24h half-life decay"]
  SEL --> REP["9. Briefings<br/>Daily 08:00 (rule-based)<br/>Weekly & Monthly"]
```

### Pipeline 2: Solo-Founder Opportunity Discovery & Validation Loop

```mermaid
flowchart LR
  S["Last 3 Days Selected Items"] --> EX["Daily 06:20 Extraction<br/>(or manual trigger in Admin)"]
  EX --> N["Need Signals<br/>Pain · Scenario · Evidence"]
  EX --> O["Business Opportunities<br/>3–5/day, quality over quota"]
  EX --> P["Product Cases<br/>Success / Failure / Pivot<br/>Facts vs Inferences"]
  N -.supports.-> O
  O --> V["9-Point Validation Plan<br/>Key assumption · Interviews · Go/No-go"]
  V --> MY["My Opportunities<br/>Anonymous local save · Notes · Records"]
  V --> REV["Admin Evidence Review<br/>E1 (Revenue) → E4 (Trend)<br/>AI never marks 'Validated'"]
```

---

## What you get

| | |
|---|---|
| **Six kinds of sources** | RSS, web lists, JSON endpoints, X accounts, WeChat official accounts, and pushes from your own scripts. Three source tiers (`T1`, `T1_5`, `T2`) with distinct thresholds and adaptive fetch frequency |
| **Double-blind selection** | Pre-screening, two independent scores against one rubric, tier thresholds, plus SelectBench evaluation against your own labelled gold set |
| **Structured writing** | Chinese headlines, answer-first summaries, opportunity hints, full translation of foreign text, and an identity lexicon that stops models from hallucinating unmentioned companies |
| **Clustering & heat** | Reports of the same story become one event with follow-ups and an overview; heat counts unique sources in 48 hours with a 24-hour half-life |
| **Daily, weekly, monthly** | Daily briefings are composed purely by rule (no LLM call); weekly and monthly briefings are compiled from dailies with hallucination checks on names and numbers |
| **Opportunity library** | Daily solo-founder opportunities with 3-dimension scores, E1–E4 evidence levels, explicit unknowns, and a 9-item validation plan |
| **Product cases** | Successes, failures, and pivots with business-model and acquisition breakdown, separating facts from inferences |
| **My opportunities** | Save opportunities, research status, notes, next actions, and validation records via an anonymous key — no account required |
| **Admin console** | Opportunity & evidence review, source trial fetches, manual overrides, per-step model routing, budget circuit breakers, audit logs, and cookie-free visit analytics |
| **For AI agents** | RSS (selected, all, full text, categories, briefings), REST API v1 (OpenAPI 3.1), Streamable HTTP MCP (`/api/mcp`), Agent Markdown, and `llms.txt` |

---

## Project layout

```text
OneBizRadar/
├── apps/
│   ├── api/                  # Fastify API server (site API, public v1, RSS, MCP, image proxy, admin)
│   ├── worker/               # pg-boss job queue & scheduled tasks
│   └── web/                  # React Router SSR web app (HTTP-only to api)
├── packages/
│   ├── backend/              # Core engine (sources, content, editorial, events, publication, reports, providers)
│   └── contracts/            # Shared TypeScript contracts across processes & modules
├── modules/
│   ├── opportunities/        # Opportunities, need signals, product cases & My Opportunities module
│   └── visits/               # Cookie-free anonymous PV / UV analytics module
├── site/                     # Site-specific identity, copy, model presets, branding & module registry
├── industry/                 # Domain pack: taxonomy, topics, seed sources, prompts & thresholds
├── database/migrations/      # Online-safe SQL migrations
├── scripts/                  # init-env, migrate, seed, eval-selection, eval-relations, smoke & mcp-check
├── docs/                     # Architecture, customisation, sources, selection, grouping & deployment docs
└── tests/                    # Automated backend & architecture-boundary tests (local fakes, no external calls)
```

---

## Quick start

You need [Docker](https://docs.docker.com/get-started/get-docker/), [Node.js 24](https://nodejs.org/en/download) (to run `init-env`), and any OpenAI-compatible model API key (DeepSeek, Qwen, GLM, etc.).

```bash
git clone https://github.com/oye404/OneBizRadar.git onebiz-radar
cd onebiz-radar
node scripts/init-env.ts --llm-key <your model API key>
docker compose up -d --build
```

Open <http://localhost:3000>. The admin console is at `/admin` (password in `.env` as `ADMIN_PASSWORD`), and the Agent integration guide is at `/agent`.

### Local checks & tests

```bash
npm run typecheck
DATABASE_URL=postgres://127.0.0.1:5432/onebizradar_test npm test
npm run build -w @onebizradar/web && npm run test:web
node scripts/smoke.ts --base http://localhost:3000
```

For production HTTPS (Caddy), mainland China setups, backups, or running without Docker, see [Deployment](docs/deploy.md) (in Chinese).

---

## Making it your business

The engine is industry-agnostic. Swap [`site/`](site/) (name, copy, branding, models) and [`industry/`](industry/) (categories, sources, prompts, thresholds) for your own domain while leaving the core engine intact — see [Customisation](docs/customize.md) (in Chinese). With a coding agent like Claude Code or Codex, hand it the repo and say:

```text
Please read AGENTS.md and docs/customize.md, and turn this site into a news/opportunity site for the "XX" field.
What I care about is: ... (which sources to watch, what counts as important, what is noise — the more specific the better).
When done, run npm run typecheck, npm test and node scripts/smoke.ts, and tell me which decisions are still mine to make.
```

---

## Documentation

| Document | Contents |
|---|---|
| [Architecture](docs/architecture.md) | The three processes, invariants, directories, module system, migrations, public outlets, tests |
| [Make it your field](docs/customize.md) | Name, categories, topics, sources, prompts, thresholds, models, branding — step by step |
| [Sources](docs/sources.md) | Six source kinds, tiers, trial previews, adaptive frequency, external push |
| [Selection and calibration](docs/selection.md) | End-to-end selection & briefing rules; calibrating thresholds with your own gold set |
| [Event grouping](docs/grouping.md) | Event relation judgement, review model & pairwise evaluation |
| [Deployment](docs/deploy.md) | Docker Compose, domains & HTTPS, mainland China, upgrades, backups & cost estimates |

Stack: Node.js 24 · TypeScript · React Router (SSR) · Fastify · PostgreSQL 17 · pg-boss · Tailwind CSS · Docker Compose.

## License

The code is under the [MIT license](LICENSE). Bundled fonts carry their own licenses — see [NOTICE](NOTICE).
