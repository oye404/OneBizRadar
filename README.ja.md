<p align="center">
  <b>OneBiz Radar</b><br>
  世界の一人社長向けビジネスチャンス発見・検証プラットフォーム<br>
  <sub>本物の需要を見つけ、儲かる仕組みを研究し、やる価値のあるビジネスを検証する。</sub>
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
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <b>日本語</b>
</p>

<p align="center">
  <a href="#スクリーンショット">スクリーンショット</a> ·
  <a href="#アーキテクチャ">アーキテクチャ</a> ·
  <a href="#コアフロー">コアフロー</a> ·
  <a href="#主な機能">主な機能</a> ·
  <a href="#ディレクトリ構成">ディレクトリ構成</a> ·
  <a href="#クイックスタート">クイックスタート</a> ·
  <a href="#ドキュメント">ドキュメント</a>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/home-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/home-light.png">
    <img alt="OneBiz Radar ホーム画面" src="docs/assets/home-light.png" width="100%">
  </picture>
</p>

## これは何か

**OneBiz Radar** は、個人起業家・一人会社のための**ビジネスチャンス発見・検証プラットフォーム**であり、業界インテリジェンス＆機会抽出エンジンの完全なオープンソース実装です。

毎日、世界の情報源からユーザーの本音の議論、製品の不満、インディーハッカーの事例、AI 機能の変化を収集し、**重複排除 → プリスクリーニング → 独立 2 回採点 → 構造化抽出 → 執筆 → イベントクラスタリング＆注目度計算**を経て、4 つの大分類（**起業チャンス、AI 実践、製品事例、成長と収益化**）と日報・週報・月報を生成します。さらに精選データから**需要シグナル・一人起業チャンス・製品事例**を抽出し、証拠レベル（E1〜E4）と検証計画を提示します。

---

## スクリーンショット

### 1. 毎日精選と外観システム（ライト / ダーク）

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/home-light.png" alt="毎日精選 - ライトモード" width="100%">
      <p align="center"><sub>毎日精選（ライトテーマ）</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/home-dark.png" alt="毎日精選 - ダークモード" width="100%">
      <p align="center"><sub>毎日精選（ダークテーマ）</sub></p>
    </td>
  </tr>
</table>

### 2. 起業チャンスライブラリと 3 次元分析詳細

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/opportunities-light.png" alt="チャンスライブラリ" width="100%">
      <p align="center"><sub>チャンスライブラリ（証拠レベル・分類フィルタ）</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/opportunity-detail.png" alt="チャンス詳細ページ" width="100%">
      <p align="center"><sub>チャンス詳細（需要証拠・商業実現性・一人起業実現性の 3 次元分析）</sub></p>
    </td>
  </tr>
</table>

### 3. 製品事例と Agent 連携（MCP / RSS / REST API）

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/cases-light.png" alt="製品事例ライブラリ" width="100%">
      <p align="center"><sub>製品事例：成功・失敗・転換を事実と推論に分けて整理</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/agent-light.png" alt="Agent 連携ページ" width="100%">
      <p align="center"><sub>Agent 連携（MCP / RSS / REST API）とサイドバー外観設定</sub></p>
    </td>
  </tr>
</table>

### 4. 管理画面（チャンス管理と匿名アクセス統計）

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/admin-opportunities.png" alt="管理画面 - チャンス管理" width="100%">
      <p align="center"><sub>チャンス管理・証拠レビュー・手動抽出</sub></p>
    </td>
    <td width="50%">
      <img src="docs/assets/admin-visits.png" alt="管理画面 - アクセス統計" width="100%">
      <p align="center"><sub>Cookie レス匿名アクセス統計（日別 PV / UV）</sub></p>
    </td>
  </tr>
</table>

---

## アーキテクチャ

**3 プロセス分離 + 単一公開読み取り層（`publication/`）+ プラグインモジュール設計**を採用しています。フロントエンドは DB に直接アクセスせず、閲覧時に LLM を呼び出すこともありません。課金 API 呼び出しはすべてレシート記録と予算サーキットブレーカーを通過します。

```mermaid
flowchart TB
  subgraph Sources["外部情報源（6 種類）"]
    S1["RSS / Atom"]
    S2["ウェブリスト (web_list)"]
    S3["JSON API (json_list)"]
    S4["X アカウント (x_search)"]
    S5["WeChat 公式アカウント"]
    S6["外部プッシュ (/api/ingest)"]
  end

  subgraph Customization["サイト・業界・モジュール層"]
    SITE["site/<br/>サイト設定・ブランド・モデル定義・モジュール一覧"]
    IND["industry/<br/>分類・トピック・初期情報源・プロンプト・しきい値"]
    MOD["modules/<br/>opportunities · visits"]
  end

  subgraph Runtime["3 プロセスランタイム"]
    direction LR
    WORKER["apps/worker<br/>pg-boss キュー & 定時実行<br/>収集・採点・集約・編さん・抽出"]
    API["apps/api (Fastify)<br/>単一公開読み取り層 publication/<br/>Site API · v1 · RSS · MCP · Admin API"]
    WEB["apps/web (React Router SSR)<br/>HTTP 経由のみ<br/>DB 非接続・モデル非呼び出し"]
  end

  subgraph Infra["ストレージ＆コスト制御"]
    PG[("PostgreSQL 17<br/>本体テーブル・モジュール・pg-boss")]
    COST["課金レシート (receipts.ts)<br/>予算ブレーカー・安全弁"]
    LLM["OpenAI 互換モデル / 埋め込み / Jina"]
  end

  subgraph Outlets["公開・Agent 出口"]
    O1["Web サイト & 管理画面 (/admin)"]
    O2["RSS 配信（精選・全部・分類・日報）"]
    O3["REST API v1 & OpenAPI 3.1"]
    O4["MCP サーバー (/api/mcp) & llms.txt"]
    O5["Feishu / DingTalk 通知 & IndexNow"]
  end

  Sources --> WORKER
  Customization -.設定・フック注入.-> WORKER
  Customization -.設定・フック注入.-> API
  Customization -.ルート・ナビ注入.-> WEB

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

## コアフロー

### フロー 1：収集 → 精選 → クラスタリング → 日報・週報・月報

```mermaid
flowchart LR
  A["1. 情報源収集<br/>頻度を自動調整"] --> B["2. 重複判定＆本文洗浄<br/>過去記事はアーカイブ"]
  B --> C["3. プリスクリーニング<br/>無関係ノイズを除外"]
  C -->|BLOCK| DROP["非公開"]
  C -->|PASS / UNKNOWN| D["4. 独立 2 回採点<br/>同一基準でダブル採点"]
  C -->|並列| E["5. 構造化抽出<br/>分類・タグ・企業・事実"]
  D --> F{"平均点 ≥ 段階しきい値?<br/>T1:60 / T1.5:65 / T2:76"}
  E --> G["6. 執筆＆事実検証<br/>企業名誤記を防止"]
  F -->|候補| G
  F -->|未満| POOL["全タイムラインへ<br/>(閲覧下限 40 点)"]
  G --> H["7. イベント集約＆重複排除<br/>ベクトル検索 + モデル判定<br/>+ 確認モデルによる再審査"]
  H -->|新規情報| SEL["毎日精選<br/>(publication/)"]
  H -->|重複| POOL
  H --> HEAT["8. 注目度計算<br/>48 時間・独立ソース 1 回<br/>24 時間で半減"]
  SEL --> REP["9. 自動編さん<br/>日報 08:00（ルールのみ）<br/>週報・月報"]
```

### フロー 2：一人起業チャンスの抽出と検証ループ

```mermaid
flowchart LR
  S["直近 3 日間の精選記事"] --> EX["毎日 06:20 定時抽出<br/>（管理画面から手動実行可）"]
  EX --> N["需要シグナル<br/>ペイン・シーン・原文証拠"]
  EX --> O["起業チャンス<br/>1 日 3〜5 件・質重視"]
  EX --> P["製品事例<br/>成功・失敗・転換<br/>事実と推論を分離"]
  N -.裏付け.-> O
  O --> V["9 項目の検証計画<br/>仮説・対象・判断基準"]
  V --> MY["マイチャンス<br/>匿名保存・メモ・検証記録"]
  V --> REV["管理画面での証拠レビュー<br/>E1（収益データ）〜 E4（推測）<br/>AI は「検証済み」にしない"]
```

---

## 主な機能

| | |
|---|---|
| **6 種類の情報源** | RSS、ウェブリスト、JSON API、X アカウント、WeChat 公式アカウント、外部スクリプトからのプッシュ。3 段階のティア設定と取得頻度の自動調整に対応 |
| **独立 2 回採点** | プリスクリーニング後に同一基準で独立 2 回採点。ティア別しきい値で採否を決定し、SelectBench で自前サンプルによる評価・校正が可能 |
| **構造化執筆** | 見出し・答え先行的要約・機会ヒント・翻訳を生成。エンティティ辞書により原文にない企業名の混入を防止 |
| **クラスタリングと注目度** | 複数メディアの同一ニュースを 1 イベントへ統合し続報を紐づけ。48 時間内の独立情報源数と 24 時間半減期で注目度を算出 |
| **日報・週報・月報** | 日報はモデルを使わずルールのみで編さん。週報・月報は日報から集約し、総括内の固有名詞・数値のハルシネーションを検証 |
| **チャンスライブラリ＆事例** | 毎日抽出される一人起業チャンス（3 次元分析・E1〜E4 証拠レベル・未知の情報・検証提案）と製品事例ライブラリ |
| **マイチャンス** | 登録不要の匿名キーでチャンスを保存し、研究ステータス・メモ・検証結果を管理 |
| **管理画面** | 情報源の試し取得、コンテンツ診断、ステップ別モデル切替、予算ブレーカー、チャンス審査、Cookie レスアクセス統計 |
| **エージェント対応** | RSS、公開 REST API v1（OpenAPI 3.1）、MCP（`/api/mcp`）、Agent Markdown、`llms.txt` を標準提供 |

---

## ディレクトリ構成

```text
OneBizRadar/
├── apps/                 # api (Fastify) / worker (pg-boss) / web (React Router SSR)
├── packages/             # backend（コアエンジン） / contracts（共有型定義）
├── modules/              # opportunities（チャンス機能） / visits（匿名アクセス統計）
├── site/                 # サイト固有設定（コピー、ブランド、モデル定義、モジュール登録）
├── industry/             # 業界パック（分類、トピック、初期情報源、プロンプト、しきい値）
├── database/migrations/  # オンライン安全な SQL マイグレーション
├── scripts/              # 初期化、マイグレーション、評価（eval-*）、スモークテスト
├── docs/                 # 設計・カスタマイズ・デプロイドキュメント
└── tests/                # バックエンド＆アーキテクチャ境界テスト
```

---

## クイックスタート

[Docker](https://docs.docker.com/get-started/get-docker/)、[Node.js 24](https://nodejs.org/en/download)、および OpenAI 互換の API キー（DeepSeek、Qwen、GLM など）が必要です。

```bash
git clone https://github.com/oye404/OneBizRadar.git onebiz-radar
cd onebiz-radar
node scripts/init-env.ts --llm-key <あなたのモデル API キー>
docker compose up -d --build
```

<http://localhost:3000> を開いてください。管理画面は `/admin`（パスワードは `.env` の `ADMIN_PASSWORD`）、Agent 連携ガイドは `/agent` にあります。

```bash
# ローカルでの型チェックとテスト
npm run typecheck
DATABASE_URL=postgres://127.0.0.1:5432/onebizradar_test npm test
npm run build -w @onebizradar/web && npm run test:web
```

---

## 別の業界に変えるには

[`site/`](site/) と [`industry/`](industry/) を差し替えるだけで、別の業界のサイトに転用できます（手順は [カスタマイズ](docs/customize.md) 参照）。Claude Code や Codex に渡す場合のプロンプト例：

```text
AGENTS.md と docs/customize.md を読んで、このサイトを「XX 業界」のサイトに変えてください。
私が気にしているのは：…（監視したい情報源、何が重要で何がノイズか。具体的であればあるほどよい）。
終わったら npm run typecheck、npm test、node scripts/smoke.ts を実行し、私自身が決めるべきことを教えてください。
```

---

## ドキュメント

| ドキュメント | 内容 |
|---|---|
| [アーキテクチャ](docs/architecture.md) | 3 プロセス、不変ルール、ディレクトリ、モジュール、マイグレーション、公開出口、テスト |
| [業界に変える](docs/customize.md) | サイト名、分類、トピック、情報源、プロンプト、しきい値、モデル、ブランディング |
| [情報源](docs/sources.md) | 6 種類の情報源設定、ティアと全文、取得頻度、外部プッシュ |
| [精選とキャリブレーション](docs/selection.md) | 精選と日報のルール、自前サンプルでのしきい値校正 |
| [イベントグルーピング](docs/grouping.md) | イベント関係の判定とペア評価 |
| [デプロイ](docs/deploy.md) | Docker、ドメインと HTTPS、中国大陸、更新、バックアップ、コスト |

スタック：Node.js 24 · TypeScript · React Router（SSR）· Fastify · PostgreSQL 17 · pg-boss · Tailwind CSS · Docker Compose。

## ライセンス

コードは [MIT ライセンス](LICENSE) です。フォントのライセンスは [NOTICE](NOTICE) を参照してください。
