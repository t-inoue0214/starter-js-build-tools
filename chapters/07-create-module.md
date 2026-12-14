# 第7章: 小さなモジュールを作る

## この章のゴール

入力チェックの関数をまとめた小さなモジュール `@starter/validators` を、新しいプロジェクトとして作ります。Vite のライブラリモードでビルドし、`npm pack` でパッケージの中身を確かめられるようになります。

## Why: なぜこれを学ぶのか

前提講座では、郵便番号や電話番号の入力チェックを書きました。別のアプリでも同じチェックが必要になったら、どうするでしょうか。

いちばん簡単なのは、コードをコピーして貼り付けることです。しかし、コピーしたコードにバグが見つかると、コピーしたすべての場所を探して直さなければなりません。どこにコピーしたかを、誰も覚えていないこともあります。

そこで、共通の関数を **パッケージ** として 1 か所にまとめ、必要なプロジェクトが npm でインストールして使うようにします。直すのはパッケージの 1 か所だけで、使う側はバージョンを上げれば修正を取り込めます。Node.js の世界では、このように「1 つのことだけをする小さなパッケージ」を組み合わせて使うのが一般的です。

この章では、パッケージを作ってビルドするところまでを行います。社内に公開するのは第8章、my-app で使うのは第9章です。

## 前提

- [第6章](./06-nexus-proxy.md) を終えていること
- Nexus に `npm-proxy` と `npm-group` が作られていること
- `work/` の中に `validators/` がまだないこと

## ステップ1: パッケージ用のプロジェクトを作る

my-app とは別に、新しいプロジェクトを作ります。

```bash
# 作業場所へ移動
cd /workspaces/starter-js-build-tools/work

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work

# パッケージ用のフォルダを作って移動
mkdir validators
cd validators

# 現在地を確認（末尾が work/validators であること）
pwd
# => /workspaces/starter-js-build-tools/work/validators

# package.json のひな形を作る
npm init -y
```

VS Code で `work/validators/package.json` を開き、中身をすべて次の内容に置き換えて保存してください。

```json
{
  "name": "@starter/validators",
  "version": "1.0.0",
  "type": "module"
}
```

`name` が `@starter/validators` になっています。`@starter/` の部分を **スコープ** と呼びます。

**Why（スコープ）**: npm のパッケージ名は、同じレジストリの中で重複できません。`validators` のような一般的な名前は、すでに npm レジストリで誰かが使っています。会社やチームの名前をスコープとして付けると、社内のパッケージと公開のパッケージの名前がぶつかりません。どのパッケージが社内製なのかも、名前を見ればわかります。

my-app と違い、`"private": true` は書きません。このパッケージは、第8章で公開するからです。

続けて、第6章の my-app と同じ `.npmrc` を `work/validators/` に作ります。このプロジェクトも、社内の Nexus からパッケージを取得するためです。

```ini
# npm がパッケージを取りに行く場所（レジストリ）を、社内の Nexus の npm-group に切り替える
# 末尾の / は省略しない
registry=http://localhost:8081/repository/npm-group/
```

## ステップ2: 教材のコードを置いて試す

パッケージの中身になるコードを、教材からコピーします。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# 教材のソースコード・説明書・試し用のスクリプトをコピー
cp -r ../../materials/07-create-module/src ../../materials/07-create-module/README.md ../../materials/07-create-module/try.js .

# 作った関数を Node.js で試す
node try.js
# => isPostalCode("123-4567") = true
# => isPostalCode("1234567")  = false
# => isPhoneNumber("090-1234-5678") = true
# => isPhoneNumber("12-3456")       = false
```

```text
validators/
├── README.md              ← パッケージの説明書
├── try.js                 ← 試し用のスクリプト（パッケージには含めたくない）
└── src/
    ├── index.js           ← パッケージの入口。2 つの関数をまとめて公開する
    ├── postal-code.js     ← 郵便番号のチェック
    └── phone-number.js    ← 電話番号のチェック
```

このパッケージは、ほかのパッケージを使いません。外から使える関数は `isPostalCode` と `isPhoneNumber` の 2 つだけです。

## ステップ3: ライブラリモードでビルドする

my-app と同じように、Vite をインストールします。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# Vite をインストールする（Nexus 経由で取得される）
npm install -D vite

# ライブラリ用の Vite の設定ファイルをコピー
cp ../../materials/07-create-module/vite.config.js .
```

`vite.config.js` の中身は次のとおりです。

```js
// Vite の設定を書くための関数を読み込む
import { defineConfig } from 'vite';

// Vite の設定（項目の一覧: https://vite.dev/config/）
export default defineConfig({
  build: {
    // ライブラリモード: index.html ではなく、JavaScript のファイルを入口にしてビルドする
    // https://vite.dev/guide/build#library-mode
    lib: {
      // パッケージの入口になるファイル
      entry: 'src/index.js',
      // 出力する形式。'es' は import / export で読み込める ES Modules の形式
      formats: ['es'],
      // 出力するファイルの名前（dist/validators.js になる）
      fileName: 'validators',
    },
  },
});
```

**Why（ライブラリモード）**: my-app は、ブラウザで開く `index.html` が入口でした。パッケージは画面を持たず、他のプロジェクトから `import` されて使われます。そのため、`build.lib` で JavaScript のファイルを入口に指定します。

`package.json` に `scripts` を追加して、ビルドします。`package.json` を次の内容にして保存してください。

```json
{
  "name": "@starter/validators",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "vite build"
  },
  "devDependencies": {
    "vite": "^8.3.8"
  }
}
```

```bash
# ビルドする
npm run build
# => dist/validators.js  0.28 kB │ gzip: 0.21 kB

# ビルドされたファイルを表示
cat dist/validators.js
```

```js
// src/postal-code.js
function e(e) {
  return /^\d{3}-\d{4}$/.test(e);
}
// src/phone-number.js
function t(e) {
  let t = /^0\d{1,4}-\d{1,4}-\d{4}$/, n = e.replaceAll("-", "").length;
  return t.test(e) && (n === 10 || n === 11);
}
export { t as isPhoneNumber, e as isPostalCode };
```

3 つのファイルが、1 つの `dist/validators.js` にまとまりました。コメントが取り除かれ、変数の名前も短くなっています。

lock ファイルも見てみましょう。

```bash
# lock ファイルに記録された取得元を、先頭の 1 件だけ表示
grep -m1 '"resolved"' package-lock.json
# =>       "resolved": "http://localhost:8081/repository/npm-group/@emnapi/core/-/core-2.0.0-beta.2.tgz",
```

my-app の lock ファイルと違い、`localhost:8081`（Nexus）の URL が書かれています。Nexus を設定してからインストールしたためです。この lock ファイルは、Nexus に接続できる環境でしか使えません。

💼 **現場Tip**: この教材のように依存のないパッケージなら、`src/` のファイルをそのまま公開することもあります。ビルドするのは、複数のファイルを 1 つにまとめたいときや、TypeScript などを JavaScript に変換したいときです。現場で TypeScript を使うようになると、ビルドが欠かせなくなります。第10章で、このパッケージを TypeScript で書き直します。

## ステップ4: npm pack で中身を確かめる（問題あり）

パッケージを公開すると、どのファイルが含まれるのでしょうか。`npm pack --dry-run` を使うと、実際にはファイルを作らずに、パッケージの中身を一覧で表示できます。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# .gitignore を作る（node_modules/ と dist/ と、npm pack が作る .tgz を除外する）
printf 'node_modules/\ndist/\n*.tgz\n' > .gitignore

# パッケージに含まれるファイルを表示する（ファイルは作らない）
npm pack --dry-run
```

```text
npm warn gitignore-fallback No .npmignore file found, using .gitignore for file exclusion. Consider creating a .npmignore file to explicitly control published files.
npm notice 📦  @starter/validators@1.0.0
npm notice Tarball Contents
npm notice 555B README.md
npm notice 173B package.json
npm notice 200B src/index.js
npm notice 662B src/phone-number.js
npm notice 353B src/postal-code.js
npm notice 520B try.js
npm notice 705B vite.config.js
npm notice total files: 7
```

2 つの問題があります。

| 問題 | 何が困るか |
| :--- | :--- |
| `dist/validators.js` が入っていない | ビルドしたファイルがないので、使う側は動かせない |
| `try.js` や `vite.config.js` が入っている | 使う側には不要なファイルまで配られる。秘密の情報が入ったファイルを誤って公開することもある |

`dist/` が入っていないのは、`.gitignore` で除外したからです。npm は、ほかに指定がないと `.gitignore` を使ってパッケージに含めないファイルを決めます（警告の `gitignore-fallback` はそのことを伝えています）。

## ステップ5: 公開用の項目を package.json に書く

`package.json` を次の内容にして保存してください。

```json
{
  "name": "@starter/validators",
  "version": "1.0.0",
  "description": "郵便番号や電話番号などの入力チェックをまとめた社内向けパッケージ",
  "type": "module",
  "main": "./dist/validators.js",
  "exports": {
    ".": "./dist/validators.js"
  },
  "files": [
    "dist"
  ],
  "scripts": {
    "build": "vite build"
  },
  "devDependencies": {
    "vite": "^8.3.8"
  }
}
```

| 項目 | 意味 |
| :--- | :--- |
| `description` | パッケージの短い説明。Nexus の画面や `npm view` で表示される |
| `exports` | 使う側が `import ... from '@starter/validators'` と書いたときに読まれるファイル |
| `main` | `exports` を知らない古いツール向けに、同じファイルを指定する |
| `files` | パッケージに含めるファイルやフォルダ。ここに書いたものだけが含まれる |

もう一度確かめます。

```bash
# パッケージに含まれるファイルを表示する
npm pack --dry-run
# => npm notice 555B README.md
# => npm notice 280B dist/validators.js
# => npm notice 405B package.json
# => npm notice total files: 3
```

`dist/validators.js` が入り、`try.js` などは入らなくなりました。`package.json` と `README.md` は、`files` に書かなくても必ず含まれます。

**Why**: `files` は「含めるもの」を書く方式です。「除外するもの」を書く方式（`.npmignore`）だと、新しく作ったファイルを除外し忘れる危険があります。含めるものを書いておけば、知らないファイルが勝手に公開されることはありません。

⚠️ **よくある失敗**: `npm run build` を忘れたまま公開すると、`dist/` が空のパッケージができてしまいます。公開する前に、必ずビルドして `npm pack --dry-run` で中身を確かめます。

- `files`: <https://docs.npmjs.com/cli/configuring-npm/package-json#files>
- `exports`: <https://nodejs.org/docs/latest/api/packages.html#exports>

## ステップ6: npm pack でパッケージのファイルを作る

最後に、実際にパッケージのファイルを作ります。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# パッケージのファイル（.tgz）を作る
npm pack
# => starter-validators-1.0.0.tgz

# .tgz の中身を一覧表示する
tar tzf starter-validators-1.0.0.tgz
# => package/dist/validators.js
# => package/package.json
# => package/README.md
```

`.tgz` は、フォルダをまとめて圧縮したファイルです。`npm publish`（第8章）を実行すると、npm はこれと同じファイルを作ってレジストリに送ります。

🔍 **確認・実験してみよう**: `package.json` の `files` から `"dist"` を消して `npm pack --dry-run` を実行すると、どうなるでしょうか。実行する前に予想してから確かめ、確認できたら元に戻しましょう。

## 動作確認

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# ビルドが成功すること
npm run build

# パッケージに dist/validators.js・package.json・README.md の 3 つだけが含まれること
npm pack --dry-run
```

完成形は `answer/07-create-module/validators/` にあります。

## Java / Maven との対比

| JavaScript（npm） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `@starter/validators` | `groupId:artifactId`（`com.example:validators`） | スコープは省略できる。社内パッケージには付けるのが一般的 |
| `npm pack` で作る `.tgz` | `mvn package` で作る `.jar` | `.tgz` はソースに近い JavaScript を含む。`.jar` はコンパイル済みのクラスを含む |
| `files` | `<build><resources>` など | npm は、`files` がないと多くのファイルを含めてしまう |
| `exports` | （近いものなし） | パッケージの外から使ってよいファイルを決める |

## もっと良くしてみよう

### 理解確認

1. パッケージ名に `@starter/` というスコープを付けたのはなぜですか
2. `files` を書く前、`dist/validators.js` がパッケージに入らなかったのはなぜですか
3. `exports` は、使う側のどんな書き方に関係していますか

### 発展改善クイズ

1. いまは、公開する前に `npm run build` を自分で実行する必要があります。ビルドを忘れたまま公開しないようにするには、どんな工夫ができるでしょうか。npm のドキュメントで `prepublishOnly` を調べてみましょう
2. `try.js` で関数を試していますが、結果が正しいかどうかは目で見て判断しています。この確認を自動にするには、どんな仕組みがあるとよいでしょうか

---

| [← 第6章: Nexus を経由してパッケージを取得する](./06-nexus-proxy.md) | [全章目次](./README.md) | [第8章: Nexus へ公開する →](./08-nexus-publish.md) |
| - | :-: | --: |
