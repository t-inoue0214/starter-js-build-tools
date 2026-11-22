# 第3章: 空のフォルダからプロジェクトを始める

## この章のゴール

空のフォルダから npm と Vite のプロジェクト `work/my-app/` を作り、開発サーバーで画面を表示できるようになります。プロジェクトを始めるときに必要なファイルと、その役割を説明できるようになります。

## Why: なぜこれを学ぶのか

第2章では、試し用のフォルダで `npm install date-fns` を実行し、`npx vite` で Vite を動かしました。この方法には 2 つの問題がありました。

- 自動で作られた `package.json` には、プロジェクトの名前などの情報がない
- `npx vite` は、実行するたびに、その時点の最新版の Vite を使ってしまう

現場のプロジェクトは、`package.json` を正しく用意するところから始まります。この章では、空のフォルダから 1 つずつファイルを作り、それぞれのファイルが何のためにあるのかを確かめます。

現場では、テンプレートを生成するコマンド（`npm create vite@latest`）で一気に作ることがほとんどです。それでも最初に手作業で作るのは、テンプレートが作ったファイルの意味を理解できるようにするためです。

## 前提

- [第2章](./02-why-build-tools.md) を終えていること
- `work/` の中に `my-app/` がまだないこと

## ステップ1: 空のフォルダを作る

```bash
# 作業場所へ移動
cd /workspaces/starter-js-build-tools/work

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work

# プロジェクトのフォルダを作って移動
mkdir my-app
cd my-app

# 現在地を確認（末尾が work/my-app であること）
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 中身が空であることを確認（-a は . で始まる隠しファイルも表示する）
ls -a
# => .  ..
```

まだ何もありません。ここから、プロジェクトに必要なファイルを 1 つずつ作っていきます。

## ステップ2: `npm init` で package.json を作る

**`package.json`** は、プロジェクトの設計図です。プロジェクトの名前、使うパッケージ、実行するコマンドなどを書きます。npm は、このファイルを見てプロジェクトを操作します。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# package.json のひな形を作る（-y はすべての質問に「はい」と答える）
npm init -y
```

次の内容の `package.json` が作られます。

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs"
}
```

ひな形には、この講座で使わない項目も入っています。VS Code で `work/my-app/package.json` を開き、**中身をすべて次の内容に置き換えて** 保存してください。

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "private": true,
  "type": "module"
}
```

| 項目 | 値 | 意味 |
| :--- | :--- | :--- |
| `name` | `"my-app"` | プロジェクト（パッケージ）の名前。フォルダ名から自動で付けられた |
| `version` | `"1.0.0"` | プロジェクトのバージョン。第8章で公開するときに重要になる |
| `private` | `true` | 「このプロジェクトは公開しない」という宣言 |
| `type` | `"module"` | `.js` ファイルを ES Modules として扱う |

**Why（`private`）**: アプリは部品として配るものではありません。`"private": true` を書いておくと、間違えて `npm publish`（公開するコマンド）を実行しても、npm が公開を拒否してくれます。

**Why（`type`）**: npm 11 のひな形は `"type": "commonjs"` になっています。CommonJS は、ES Modules が生まれる前から Node.js で使われてきた、`require()` を使う古い書き方です。この講座では、前提講座で学んだ `import` / `export` を使うため、`"module"` に変えます。

⚠️ **よくある失敗**: `package.json` は JSON という形式のファイルです。最後の項目の後ろにカンマ（`,`）を付けたり、コメントを書いたりするとエラーになります。

- package.json の項目一覧: <https://docs.npmjs.com/cli/configuring-npm/package-json>

## ステップ3: Vite をインストールする

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# Vite をインストールする（-D は「開発のときだけ使う」という意味）
npm install -D vite
# => added 15 packages, and audited 16 packages in 2s
```

`package.json` を開き直すと、`devDependencies` という項目が増えています。

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "devDependencies": {
    "vite": "^8.3.8"
  }
}
```

フォルダの中も確かめましょう。

```bash
# 何が増えたか確認
ls -a
# => .  ..  node_modules  package-lock.json  package.json

# このプロジェクトが使っているパッケージを表示
npm ls
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => └── vite@8.3.8
```

| 増えたもの | 役割 |
| :--- | :--- |
| `devDependencies` | 開発のときだけ使うパッケージの一覧。`npm install -D` で追加される |
| `node_modules/` | ダウンロードしたパッケージの置き場 |
| `package-lock.json` | 実際にインストールしたバージョンの記録（第5章でくわしく学ぶ） |

インストールしたのは Vite だけですが、出力には `added 15 packages` とあります。Vite が動くために必要な別のパッケージも、npm が自動でインストールしたからです。

```bash
# node_modules の中を表示
ls node_modules
# => @oxc-project  @rolldown  ...  rolldown  ...  vite
```

第2章で整理した Rolldown が入っていることがわかります。Vite の内部で使われるバンドラーです。

**Why**: `npx vite` と違い、プロジェクトに Vite をインストールすると、使うバージョンが `package.json` と `package-lock.json` に記録されます。誰がいつ作業しても、同じバージョンの Vite を使えるようになります。

## ステップ4: 画面のファイルを置く

Web アプリの画面になる 3 つのファイルを、教材からコピーします。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 教材のファイルをコピー
cp ../../materials/03-first-project/index.html ../../materials/03-first-project/main.js ../../materials/03-first-project/style.css .

# コピーできたか確認
ls
# => index.html  main.js  node_modules  package-lock.json  package.json  style.css
```

| ファイル | 役割 |
| :--- | :--- |
| `index.html` | 画面の入口。Vite はプロジェクトのフォルダにある `index.html` から読み始める |
| `main.js` | `index.html` から読み込まれる JavaScript |
| `style.css` | `index.html` から読み込まれる CSS |

`index.html` の中では、`main.js` を `/main.js` と書いて読み込んでいます。

```html
<script type="module" src="/main.js"></script>
```

**Why**: Vite は `index.html` を起点にして、そこから読み込まれるファイルをたどります。そのため `index.html` は、プロジェクトのフォルダの直下に置きます。

## ステップ5: scripts に dev / build / preview を書く

`package.json` の `scripts` には、プロジェクトでよく使うコマンドに名前を付けて登録します。`package.json` を次のように書き換えて保存してください（`scripts` の 5 行を追加します）。

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "devDependencies": {
    "vite": "^8.3.8"
  }
}
```

| 名前 | 実行されるコマンド | 用途（第4章でくわしく学ぶ） |
| :--- | :--- | :--- |
| `dev` | `vite` | 開発サーバーを起動する |
| `build` | `vite build` | 本番用のファイルを作る |
| `preview` | `vite preview` | 本番用のファイルを確認する |

登録したコマンドは `npm run 名前` で実行します。開発サーバーを起動してみましょう。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 開発サーバーを起動
npm run dev
```

```text
> my-app@1.0.0 dev
> vite

  VITE v8.3.8  ready in 234 ms

  ➜  Local:   http://localhost:5173/
```

通知の「ブラウザーで開く」か、「ポート」タブのポート 5173 の地球のアイコンをクリックします。「my-app」という見出しと「Vite で動いています。」というメッセージが表示されれば成功です。確認できたら、Ctrl + C で止めます。

**Why**: ターミナルで `vite` とだけ入力しても、「command not found」になります。`vite` コマンドは `node_modules/.bin/` の中にあり、ターミナルはそこを探さないからです。`npm run` で実行すると、npm が `node_modules/.bin/` を探す場所に加えてくれます。

💼 **現場Tip**: 他の人のプロジェクトを開いたら、まず `package.json` の `scripts` を読みます。「このプロジェクトはどう起動するのか」「どうビルドするのか」が、ここに書かれているからです。

⚠️ **よくある失敗**: `work/` で `npm run dev` を実行すると、次のエラーになります。

```text
npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '/workspaces/starter-js-build-tools/work/package.json'
```

「`work/package.json` が見つからない」という意味です。npm は、いまいるフォルダの `package.json` を読みます。エラーが出たら、まず `pwd` で現在地を確かめてください。

## ステップ6: .gitignore を書く

`node_modules/` には、たくさんのファイルが入っています。これを Git にコミットしてはいけません。VS Code で `work/my-app/` に `.gitignore` という名前のファイルを作り、次の 2 行を書いて保存してください。

```gitignore
# npm でダウンロードしたパッケージ（npm install で再現できる）
node_modules/

# Vite が作る本番用のファイル（npm run build で再現できる）
dist/
```

正しく除外されるかを、Git に確かめさせます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# node_modules が、どのファイルのどの行で除外されているかを表示
git check-ignore -v node_modules
# => work/my-app/.gitignore:2:node_modules/    node_modules
```

`work/my-app/.gitignore` の 2 行目（`node_modules/`）で除外されていることがわかります。ファイルの場所は、リポジトリのルートから数えた形で表示されます。

**Why**: `node_modules/` の中身は、`package.json` と `package-lock.json` があれば `npm install` でいつでも再現できます。再現できるものはコミットしません。コミットするとリポジトリが重くなります。さらに、OS ごとに中身の違うファイルが混ざってしまいます。`dist/` も同じ理由で除外します。

この講座のリポジトリでは、書き忘れても事故にならないよう、リポジトリのルートの `.gitignore` でも `node_modules/` を除外しています。それでも、プロジェクトごとに `.gitignore` を書く習慣をつけましょう。`my-app` を独立したリポジトリにしたときも困りません。

## ステップ7: テンプレートで作ったものと比べる

ここまで手作業で作ったものを、Vite の公式テンプレートが作るものと比べてみます。試し用に、別のフォルダへテンプレートを生成します。

```bash
# 作業場所へ移動
cd /workspaces/starter-js-build-tools/work

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work

# Vite の公式テンプレート（フレームワークなしの vanilla）を生成
npm create vite@latest template-demo -- --template vanilla --no-interactive

# 生成されたファイルを確認
ls -a template-demo
# => .  ..  .gitignore  index.html  package.json  public  src
```

`template-demo/package.json` を開くと、手作業で作ったものとほとんど同じ内容です。

```json
{
  "name": "template-demo",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "devDependencies": {
    "vite": "^8.3.6"
  }
}
```

| | 手作業（my-app） | テンプレート（template-demo） |
| :--- | :--- | :--- |
| `private` / `type` | 自分で書いた | 最初から書かれている |
| `scripts` | 自分で書いた | 最初から同じ 3 つが書かれている |
| `.gitignore` | 2 行だけ | ログやエディタのファイルなども除外している |
| `node_modules/` | ある | まだない（`npm install` が必要） |
| フォルダ構成 | すべて直下に置いた | `src/`（ソース）と `public/`（そのまま配るファイル）に分けている |

確認できたら、試し用のフォルダを削除します。

```bash
# 作業場所へ移動
cd /workspaces/starter-js-build-tools/work

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work

# テンプレートの試し用フォルダを削除
rm -rf template-demo
```

**Why**: テンプレートは、この章の手作業の結果へ、便利なものを足した形になっています。中身の意味がわかっていれば、テンプレートが作ったファイルを安心して使い、必要に応じて直せます。

- Vite のはじめに（テンプレートの一覧）: <https://vite.dev/guide/>

💼 **現場Tip**: 新しくプロジェクトを始めるときは、テンプレートを使うのが普通です。フレームワークを使う場合も、`--template react` のように指定して生成します。

## 動作確認

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# ファイルがそろっているか確認
ls -a
# => .  ..  .gitignore  index.html  main.js  node_modules  package-lock.json  package.json  style.css

# 開発サーバーを起動し、ブラウザで「Vite で動いています。」と表示されることを確認
npm run dev
```

完成形は `answer/03-first-project/my-app/` にあります。違いがあれば、第0章の方法で見比べてください。

```bash
# リポジトリのルートへ移動
cd /workspaces/starter-js-build-tools

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools

# 自分の package.json と完成形を比べる（何も表示されなければ同じ）
diff work/my-app/package.json answer/03-first-project/my-app/package.json
```

Vite のバージョンの数字（`^8.3.8` の部分）は、あなたが作業した日によって違うことがあります。そこ以外が同じなら問題ありません。

## Java / Maven との対比

| JavaScript（npm） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `npm init -y` | `mvn archetype:generate` | npm はひな形の `package.json` を 1 つ作るだけ |
| `package.json` | `pom.xml` | JSON で書く。ビルドの手順は `scripts` に「コマンド」として書く |
| `devDependencies` | `<scope>test</scope>` などの依存スコープ | 「開発のときだけ使う」という分け方 |
| `node_modules/` | `~/.m2/repository` | npm はプロジェクトのフォルダの中にパッケージを置く |
| `npm run dev` | `mvn exec:java` など | `scripts` に名前を付けておけば、どんなコマンドでも登録できる |

## もっと良くしてみよう

### 理解確認

1. `"private": true` を書くと、どんな失敗を防げますか
2. ターミナルで `vite` と入力すると動かないのに、`npm run dev` だと動くのはなぜですか
3. `node_modules/` を Git にコミットしないのはなぜですか

### 発展改善クイズ

1. いまの `.gitignore` は 2 行だけです。テンプレートの `.gitignore` と比べて、ほかに除外したほうがよいファイルはあるでしょうか
2. いまの my-app は、すべてのファイルをプロジェクトの直下に置いています。ファイルが増えてきたとき、どんなフォルダ構成にすると整理しやすいでしょうか。テンプレートの構成を参考に考えてみましょう

---

| [← 第2章: なぜビルドツールが必要なのか](./02-why-build-tools.md) | [全章目次](./README.md) | [第4章: Vite で開発・ビルドする →](./04-vite-build.md) |
| - | :-: | --: |
