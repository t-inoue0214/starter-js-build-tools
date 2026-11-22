# 第4章: Vite で開発・ビルドする

## この章のゴール

`npm run dev`・`npm run build`・`npm run preview` の違いを説明できるようになります。`npm run build` で作られる `dist/` の中身を観察し、`vite.config.js` で出力を調整できるようになります。

## Why: なぜこれを学ぶのか

第3章では `npm run dev` で画面を表示しました。しかし、開発サーバーは「あなたが開発するための仕組み」です。Web サイトを公開するときには使いません。

公開するのは、`npm run build` で作った **本番用のファイル** です。開発中は動いていたのに、公開したら画面が真っ白になる、という失敗は現場でよく起きます。この章では、開発用と本番用の違いを観察し、そうした失敗を防ぐ設定を学びます。

## 前提

- [第3章](./03-first-project.md) を終えていること
- `work/my-app/` が `answer/03-first-project/my-app/` と同じ状態であること

## ステップ1: 開発サーバーと HMR を体験する

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 開発サーバーを起動
npm run dev
```

ブラウザでポート 5173 を開き、見出しの「my-app」が青色であることを確かめます。

画面を表示したまま、VS Code で `work/my-app/style.css` を開きます。`h1` の色を `#2563eb`（青）から `#dc2626`（赤）に書き換えて保存してください。

```css
h1 {
  color: #dc2626;
}
```

ブラウザの再読み込みをしなくても、見出しがすぐに赤くなります。ターミナルには次のように表示されます。

```text
[vite] (client) hmr update /style.css?direct
```

この仕組みを **HMR（Hot Module Replacement）** と呼びます。変更されたファイルだけを差し替えて、画面を更新する仕組みです。

色を `#2563eb` に戻して保存し、Ctrl + C で開発サーバーを止めてください。

**Why**: 開発中は、少し直しては画面を確かめる、という作業を何度も繰り返します。保存するだけで画面に反映されると、その待ち時間がなくなります。開発サーバーは、速く確かめることを優先した仕組みです。

## ステップ2: 本番用のファイルをビルドする

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 本番用のファイルを作る
npm run build
```

```text
> my-app@1.0.0 build
> vite build

vite v8.3.8 building client environment for production...
transforming...
✓ 5 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                 0.59 kB │ gzip: 0.40 kB
dist/assets/index-xlTCzJZZ.css  0.05 kB │ gzip: 0.07 kB
dist/assets/index-HCyCs9Y5.js   0.75 kB │ gzip: 0.45 kB

✓ built in 105ms
```

`dist/` というフォルダが作られました。ビルドの前と後で、ファイルは次のように変わります。

```text
ビルド前（あなたが書くファイル）    ビルド後（公開するファイル）
my-app/                             my-app/dist/
├── index.html          ───────→    ├── index.html
├── main.js             ─┐          └── assets/
└── style.css           ─┼──────→       ├── index-HCyCs9Y5.js
                         └──────→       └── index-xlTCzJZZ.css
```

`-HCyCs9Y5` のような文字列（ハッシュ）は、あなたの環境では違うことがあります。

## ステップ3: dist/ の中身を観察する

ビルドで何が変わったかを、1 つずつ見ていきます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# ビルドされた CSS を表示
cat dist/assets/*.css
# => body{margin:2rem;font-family:sans-serif}h1{color:#2563eb}
```

改行・空白・コメントがすべて取り除かれ、1 行になっています。これが **圧縮（minify）** です。ブラウザが読むのに必要のない文字を取り除き、ファイルを小さくしています。

`dist/index.html` も開いてみましょう。

```bash
# ビルドされた HTML のうち、assets を読み込んでいる行だけを表示
grep assets dist/index.html
# =>     <script type="module" crossorigin src="/assets/index-HCyCs9Y5.js"></script>
# =>     <link rel="stylesheet" crossorigin href="/assets/index-xlTCzJZZ.css">
```

元の `index.html` に書いた `/main.js` と `/style.css` が、ハッシュ付きのファイル名に書き換えられています。

次に、ハッシュがいつ変わるのかを確かめます。`style.css` の色を `#dc2626` に変えて保存し、もう一度ビルドしてください。

```bash
# もう一度ビルドする
npm run build
# => dist/assets/index-CSAhx7V8.css  0.05 kB │ gzip: 0.07 kB
# => （以下省略）
```

CSS のファイル名が `index-xlTCzJZZ.css` から `index-CSAhx7V8.css` に変わりました。確認できたら、色を `#2563eb` に戻して、もう一度 `npm run build` を実行してください。元のファイル名に戻ります。

**Why**: ブラウザは、一度読んだファイルを保存しておき（キャッシュ）、同じ名前のファイルは読み直さないことがあります。中身が変わるとファイル名も変わるようにしておけば、ブラウザは必ず新しいファイルを読みます。逆に、中身が変わらなければ名前も変わらないため、キャッシュを安心して使えます。第2章で挙げた「キャッシュが更新されない」問題は、この仕組みで解決します。

| | 開発サーバー（`dev`） | ビルド（`build`） |
| :--- | :--- | :--- |
| 目的 | 開発中に速く確かめる | 公開するファイルを作る |
| ファイル | 元のファイルを、求められるたびに変換して返す | 変換済みのファイルを `dist/` に書き出す |
| 圧縮 | しない（読みやすさ優先） | する |
| ファイル名 | 元の名前のまま | ハッシュ付きの名前 |
| 公開に使うか | 使わない | `dist/` の中身を公開する |

## ステップ4: preview で本番用のファイルを確かめる

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# dist/ の中身を配信するサーバーを起動
npm run preview
# => ➜  Local:   http://localhost:4173/
```

ポート 4173 をブラウザで開くと、開発サーバーと同じ画面が表示されます。ただし、こちらは `dist/` の中身を返しているだけです。`style.css` を書き換えても、画面は変わりません。確認できたら、Ctrl + C で止めます。

**Why**: 開発サーバーで動いても、ビルドした結果で動くとは限りません。公開する前に、`npm run build` の後で `npm run preview` を実行し、本番用のファイルで画面が正しく表示されることを確かめます。

⚠️ **よくある誤解**: `npm run preview` を本番のサーバーとして使いたくなります。しかし、preview は確認用の簡易なサーバーです。本番では、`dist/` の中身を Web サーバーやホスティングサービスに置いて公開します。

## ステップ5: サブフォルダに置くと表示されない問題を体験する

本番のサーバーでは、`https://example.com/my-app/` のように、サブフォルダに置いて公開することがよくあります。この状態を、第2章のサーバーを使って再現してみます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# my-app のフォルダを公開するサーバーを起動（dist/ がサブフォルダになる）
node ../../materials/02-why-build-tools/server.js
```

ブラウザでポート 3000 を開き、アドレスバーの URL の末尾に `/dist/` を付けて開きます。見出しは表示されますが、メッセージが表示されず、文字の色も黒のままです。ターミナルを見てください。

```text
200 /dist/
404 /assets/index-HCyCs9Y5.js
404 /assets/index-xlTCzJZZ.css
```

ブラウザは `/dist/assets/...` ではなく `/assets/...` を取りに行き、404（見つからない）が返っています。`dist/index.html` の中の `src="/assets/..."` が、`/` で始まる場所だったからです。`/` で始まる場所は「サーバーの一番上のフォルダから数えた場所」という意味になります。

Ctrl + C でサーバーを止めます。

## ステップ6: vite.config.js で base を設定する

Vite の設定は、プロジェクトのフォルダの `vite.config.js` に書きます。教材からコピーしてください。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# Vite の設定ファイルをコピー
cp ../../materials/04-vite-build/vite.config.js .
```

中身は次のとおりです。

```js
// Vite の設定を書くための関数を読み込む（書き間違いを VS Code が教えてくれるようになる）
import { defineConfig } from 'vite';

// Vite の設定（項目の一覧: https://vite.dev/config/）
export default defineConfig({
  // 公開する場所の起点。'./' にすると、どのフォルダに置いても読み込めるようになる
  // https://vite.dev/config/shared-options.html#base
  base: './',
  build: {
    // npm run build の出力先のフォルダ（既定値も 'dist'。変えたいときはここを書き換える）
    // https://vite.dev/config/build-options.html#build-outdir
    outDir: 'dist',
  },
});
```

| 設定 | 値 | 意味 |
| :--- | :--- | :--- |
| `base` | `'./'` | ビルドした HTML から、ほかのファイルを「自分と同じ場所から数えた場所」で読み込む |
| `build.outDir` | `'dist'` | ビルドの出力先。既定値と同じだが、どこで変えるかを示すために書いている |

もう一度ビルドして、サブフォルダで開いてみます。

```bash
# 設定を反映してビルドし直す
npm run build

# assets を読み込んでいる行を表示（先頭が ./ に変わる）
grep assets dist/index.html
# =>     <script type="module" crossorigin src="./assets/index-HCyCs9Y5.js"></script>
# =>     <link rel="stylesheet" crossorigin href="./assets/index-xlTCzJZZ.css">

# サーバーを起動し、ブラウザで /dist/ を開く
node ../../materials/02-why-build-tools/server.js
```

今度はメッセージが表示され、見出しも青色になります。ターミナルにも `200` が並びます。

```text
200 /dist/
200 /dist/assets/index-HCyCs9Y5.js
200 /dist/assets/index-xlTCzJZZ.css
```

確認できたら、Ctrl + C でサーバーを止めます。

**Why**: 開発サーバーでは、いつもサーバーの一番上で動くため、この問題は起きません。公開する場所に合わせた設定が必要になるのは、ビルドした結果だけです。だからこそ、公開する前に本番用のファイルで確かめる必要があります。

💼 **現場Tip**: 公開する場所が `https://example.com/my-app/` のように決まっているときは、`base: '/my-app/'` と書くこともあります。どちらにするかは、公開先のサーバーに合わせて決めます。

- Vite の設定の一覧: <https://vite.dev/config/>
- 本番環境用のビルド: <https://vite.dev/guide/build>

## 動作確認

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# ビルドが成功すること
npm run build

# dist/ に 3 つのファイルがあること
find dist -type f
# => dist/index.html
# => dist/assets/index-HCyCs9Y5.js
# => dist/assets/index-xlTCzJZZ.css

# ブラウザでポート 4173 を開き、画面が表示されること
npm run preview
```

完成形は `answer/04-vite-build/my-app/` にあります。

## Java / Maven との対比

| JavaScript（Vite） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `npm run build` | `mvn package` | どちらも、公開・配布するためのファイルを作る |
| `dist/` | `target/` | どちらもコミットしない出力先 |
| `vite.config.js` | `pom.xml` の `<build>` | Vite の設定は JavaScript で書く |
| `npm run dev`（HMR） | （近いものなし） | Java では、変更のたびにコンパイルと再起動が必要になることが多い |

## もっと良くしてみよう

### 理解確認

1. `npm run dev` と `npm run build` は、それぞれ何のために使いますか
2. ビルドしたファイルの名前にハッシュが付いているのはなぜですか
3. `base` を設定する前、サブフォルダに置いた画面が正しく表示されなかったのはなぜですか

### 発展改善クイズ

1. いまの手順では、ビルドした後に `npm run preview` を自分で実行して確かめています。公開の前の確認を忘れないために、どんな工夫ができるでしょうか
2. `dist/` は `.gitignore` で除外しているため、Git には入りません。では、`dist/` の中身はどこで作り、どうやって公開のサーバーに届けるとよいでしょうか

---

| [← 第3章: 空のフォルダからプロジェクトを始める](./03-first-project.md) | [全章目次](./README.md) | [第5章: 依存パッケージを管理する →](./05-dependencies.md) |
| - | :-: | --: |
