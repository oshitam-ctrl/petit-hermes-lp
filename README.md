# 実験ブランドLP 2026春 v2 (Astro)

プチヘルメース(広島県・天然酵母パン屋)のブランド世界観を1枚で渡す名刺LP(実験)。
v1(単体HTML)を `99_削除済み/2026-04_LP実験v1_HTML版/` に退避し、Astro 6 で再構築した v2。

## 技術スタック

- **Astro 6** (Content Collections + Image Service + Islands)
- **GSAP + ScrollTrigger** (章フェード・切手傾き戻し・便箋滑り・波線描画)
- **CSS 3D Page Turn** (S3↔S4 章めくり演出)
- **Markdown 章管理** (`src/content/chapters/s0〜s7.md`、Voice バリデータ付き)
- **Cloudflare Pages** デプロイ前提(限定共有)

## ローカル開発

```bash
npm install
npm run dev          # http://127.0.0.1:4321/
npm run build        # dist/ 生成
npm run preview      # ビルド後プレビュー
```

> Windows で create-astro 実行時のみ日本語パスバグあり(初期化のみ ASCII で実施)。
> 以降の `npm install`/`build`/`dev` は日本語フォルダで動作する。

## ファイル構造

```text
07_LP/実験_ブランドLP_2026春_v2/
├── astro.config.mjs           # Astro 設定
├── package.json
├── tsconfig.json
├── public/
│   ├── og.png                 # OG画像(1200x630想定、現在マスコット集合画像)
│   ├── _headers               # Cloudflare Pages 用 noindex ヘッダ
│   └── favicon.svg
├── src/
│   ├── content.config.ts      # Content Collections + voice バリデータ
│   ├── content/chapters/      # 章Markdown(s0〜s7)
│   ├── layouts/Letter.astro   # head/JSON-LD/footer/AI開示
│   ├── components/
│   │   ├── Chapter.astro      # 章 dispatcher
│   │   ├── chapter-layouts/   # Cover/Spread/Section/Centered/Gallery/Epilogue
│   │   ├── Stamp.astro        # 切手(ロゴ+ギザギザ)
│   │   ├── Postmark.astro     # 消印
│   │   ├── NotePin.astro      # ピン留めメモ
│   │   ├── PageNum.astro      # ページ番号
│   │   ├── Polaroid.astro     # ポラロイド共通
│   │   └── PageTurn.astro     # S3↔S4 章めくり (CSS 3D)
│   ├── styles/global.css      # CSS 変数・装飾語彙・タイポ・レスポンシブ
│   ├── scripts/
│   │   ├── motion-toggle.ts   # 「ゆっくり読む」トグル
│   │   └── gsap-init.ts       # GSAP ScrollTrigger 演出
│   ├── assets/                # 最適化対象画像(mascot/brand/photos)
│   └── pages/index.astro      # 全章自動展開
└── README.md
```

## ブランドガードレール(`06_ブランド/AGENTS.md` 準拠)

ビルド時に Voice バリデータ(`src/content.config.ts`)が以下を検査します:

- ジブリ・魔女の宅急便・キキ・トトロ・宮崎駿・ジブリ風・アニメ風・魔女・宅急便
- 今だけ・絶対・必見・お得・期間限定
- 弊店・当店・皆様
- !!!

これらが章の `title` / `eyebrow` / `notePin.text` に含まれているとビルドが失敗します。

公開前の追加ゲート:

```bash
npm run build
grep -rE "ジブリ|魔女の宅急便|魔女宅|キキ|トトロ|宮崎駿|ジブリ風|アニメ風|魔女|宅急便|今だけ|絶対|必見|お得|期間限定|弊店|当店|皆様" dist/
# (ヒットなしを確認)
```

## Cloudflare Pages デプロイ手順

### 1. Cloudflare アカウント準備(大下さん作業)

1. <https://dash.cloudflare.com/> でアカウント作成 or ログイン
2. **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**
3. `oshitam-ctrl/petit-hermes` リポジトリを選択

### 2. ビルド設定

| 項目 | 値 |
|---|---|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `07_LP/実験_ブランドLP_2026春_v2` |
| Node version | `22` |

環境変数(任意):

| 変数名 | 値 |
|---|---|
| `PUBLIC_CF_ANALYTICS_TOKEN` | Cloudflare Web Analytics の Token |
| `NODE_VERSION` | `22` |

### 3. カスタムドメイン

`petit-hermes.jp` を保有している場合は `lp.petit-hermes.jp` を追加。
未保有なら `petit-hermes-lp.pages.dev` のデフォルトURLで運用。

### 4. Cloudflare Web Analytics(任意)

1. Cloudflare ダッシュボード **Analytics & Logs** → **Web Analytics** → **Add a site**
2. ドメインを入力して Token を取得
3. Cloudflare Pages の環境変数 `PUBLIC_CF_ANALYTICS_TOKEN` に貼り付け
4. 再デプロイで `<head>` に beacon が自動挿入される

### 5. Cloudflare Access(限定共有を厳密化、任意)

`Zero Trust` → `Access` → `Applications` で取材先のメールアドレスを許可リスト化。

### 6. 限定共有(MVP)

- `<meta name="robots" content="noindex,nofollow">` を全ページに設定済み
- `public/_headers` で `X-Robots-Tag: noindex, nofollow` も追加済み
- 共有はURL直渡しのみ。GitHub の README にURLを書かない

## アクセシビリティ

- WCAG 2.2 AA 準拠を目標
- `prefers-reduced-motion` の3段階対応:
  1. OS no-preference: フル演出
  2. OS reduce: 章フェード+めくれ静止
  3. ユーザートグル「ゆっくり読む」: OS設定に関係なく個別意思を尊重
- 装飾(切手・消印・封蝋・ポラロイド枠)は全て `aria-hidden="true"`
- マスコット alt は物語上の役割を1文記述
- AI生成開示はフッター固定

## マイルストーン進捗

- [x] Day 1: 基盤構築(退避、Lottie削除、Content Collections、章Markdown)
- [x] Day 2: 章レンダラ6種、index.astro 自動展開
- [x] Day 3-5: フッターAI開示、Cloudflare Web Analytics プレースホルダー
- [x] Day 6: GSAP ScrollTrigger 全章演出
- [x] Day 7: prefers-reduced-motion 3段階+ユーザートグル
- [x] Day 8: PageTurn (CSS 3D 版)、Three.js シェーダ版は将来余地
- [ ] Day 9: フォントサブセット(pyftsubset)、Lighthouse CI、AVIF出力、C2PA保持
- [ ] Day 10: Cloudflare Pages 実デプロイ(大下さん作業)、最終 voice 校正、知人2名クロスブラウザ確認

## 履歴

- 2026-04-29: v1(単体HTML)→v2(Astro)再構築。Plan agent によるゼロベース最適解再設計を反映
