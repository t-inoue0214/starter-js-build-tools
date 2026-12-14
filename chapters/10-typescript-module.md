# 第10章: validators を TypeScript で書き直す

## この章のゴール

`@starter/validators` のソースコードを TypeScript に置き換えます。ビルドで JavaScript と型定義ファイル（`.d.ts`）を作ります。そして、型の情報が付いたパッケージを Nexus へ公開できるようになります。

## Why: なぜこれを学ぶのか

いまの Node.js の現場では、新しく作るプロジェクトの多くが **TypeScript** で書かれています。TypeScript は、JavaScript に **型**（「この引数は文字列」「この関数は true か false を返す」といった約束）を書き足せる言語です。

型があると、間違いを **実行する前に** 見つけられます。ただし、ブラウザは TypeScript をそのまま読めません。そのため、TypeScript を使うプロジェクトでは、ビルドが欠かせなくなります。第7章の「現場Tip」で予告したとおりです。

この章では、JavaScript のままだと気づけない間違いを先に体験し、TypeScript にするとビルドの手順がどう変わるかを確かめます。

## 前提

- [第9章](./09-reuse-module.md) を終えていること
- `work/validators/` が `answer/09-reuse-module/validators/` と同じ状態であること（バージョンは `1.1.0`）
- 第8章で `npm login` したトークンが、`~/.npmrc` に残っていること

## ステップ1: 実行するまで気づけない間違いを体験する

わざと 1 文字だけ間違えてみます。VS Code で `work/validators/src/phone-number.js` を開き、`replaceAll` の `A` を小文字にして `replaceall` に書き換えて保存してください。

```js
  // 書き換える前
  const digits = value.replaceAll('-', '').length;
  // 書き換えた後（わざと間違える）
  const digits = value.replaceall('-', '').length;
```

この状態でビルドし、試してみます。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認（末尾が work/validators であること）
pwd
# => /workspaces/starter-js-build-tools/work/validators

# ビルドする（成功してしまう）
npm run build
# => ✓ built in 20ms

# 作った関数を試す
node try.js
```

ビルドは成功します。しかし、`try.js` は途中で止まります。

```text
isPostalCode("123-4567") = true
isPostalCode("1234567")  = true
file:///workspaces/starter-js-build-tools/work/validators/src/phone-number.js:10
  const digits = value.replaceall('-', '').length;
                       ^

TypeError: value.replaceall is not a function
```

`value.replaceall is not a function` は「`replaceall` という関数はない」という意味です。JavaScript は、`value` が文字列かどうかを、実行するまで知りません。だから Vite も、この間違いに気づけません。

もしこのまま公開していたら、どうなっていたでしょうか。my-app で電話番号を入力した利用者の画面で、はじめてエラーになります。

確認できたら、`replaceall` を `replaceAll` に戻して保存します。

## ステップ2: TypeScript をインストールする

TypeScript の型をチェックするコマンド `tsc`（TypeScript Compiler）は、npm のパッケージとして配られています。Vite と同じく、開発のときだけ使う道具なので `-D` を付けます。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# TypeScript をインストールする（Nexus 経由で取得される）
npm install -D typescript

# インストールされた TypeScript のバージョンを表示
npx tsc -v
# => Version 7.0.2
```

執筆時点の最新版は 7.0.2 です。最新版は `npm view typescript version` で確認できます。

💼 **現場Tip**: TypeScript 7 は、コンパイラーを Go 言語で書き直した版です。6 以前と比べて、型のチェックがおよそ 10 倍速くなりました。古いプロジェクトでは 5 系を見かけることも多いですが、`tsconfig.json` の書き方はほとんど同じです。

## ステップ3: ソースコードを TypeScript に置き換える

教材の TypeScript 版のソースコードで、`src/` の中身を置き換えます。TypeScript のファイルの拡張子は `.ts` です。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# JavaScript のソースコードを消す
rm src/*.js

# TypeScript のソースコードと、ビルドした結果を試すスクリプトをコピーする
cp ../../materials/10-typescript-module/src/*.ts src/
cp ../../materials/10-typescript-module/try.js .

# src/ の中身を表示
ls src
# => index.ts  phone-number.ts  postal-code.ts
```

JavaScript 版との違いは、関数の引数と戻り値に型が付いたことだけです。

```ts
// JavaScript 版（第7章）
export function isPostalCode(value) {

// TypeScript 版（この章）
export function isPostalCode(value: string): boolean {
```

`value: string` は「引数 `value` は文字列」、`: boolean` は「戻り値は true か false」という意味です。

## ステップ4: tsconfig.json を置いて型をチェックする

TypeScript の設定は `tsconfig.json` に書きます。教材からコピーしてください。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# TypeScript の設定ファイルをコピー
cp ../../materials/10-typescript-module/tsconfig.json .
```

各行にコメントで説明を書いてあります。この章で特に大切なのは、次の 4 つです。

| 項目 | 値 | 意味 |
| :--- | :--- | :--- |
| `strict` | `true` | 型のチェックを厳しくする。現場では基本的に有効にする |
| `declaration` | `true` | 型定義ファイル（`.d.ts`）を出力する |
| `emitDeclarationOnly` | `true` | 型定義ファイルだけを出力する。JavaScript への変換は Vite に任せる |
| `outDir` | `"dist"` | 型定義ファイルの出力先。Vite と同じ `dist/` にする |

ステップ1と同じ間違いを、もう一度してみます。`src/phone-number.ts` の `replaceAll` を `replaceall` に書き換えて保存してください。保存すると、VS Code が `replaceall` に赤い波線を引きます。

続けて、型だけをチェックします。`--noEmit` は「ファイルを出力しない」という意味です。

```bash
# 型だけをチェックする（ファイルは出力しない）
npx tsc --noEmit
# => src/phone-number.ts(11,24): error TS2551: Property 'replaceall' does not exist on type 'string'. Did you mean 'replaceAll'?
```

「文字列（`string`）には `replaceall` がない。`replaceAll` の間違いではないか」と教えてくれました。`value` が文字列だと型で約束したので、TypeScript は実行する前から間違いを見つけられます。

確認できたら、`replaceall` を `replaceAll` に戻して保存します。もう一度 `npx tsc --noEmit` を実行し、何も表示されないことを確かめてください。

- TypeScript の設定項目: <https://www.typescriptlang.org/tsconfig/>

## ステップ5: JavaScript と型定義ファイルを作るようにビルドを変える

ビルドの手順を、TypeScript 用に変えます。ビルドは 2 つのツールで分担します。

| ツール | 入力 | 出力 |
| :--- | :--- | :--- |
| Vite | `src/index.ts` | `dist/validators.js`（型を取り除き、1 つにまとめた JavaScript） |
| tsc | `src/*.ts` | `dist/*.d.ts`（型の情報だけを書いた型定義ファイル） |

まず、Vite の入口を `src/index.ts` に変えた設定ファイルで、上書きします。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# 入口を src/index.ts に変えた Vite の設定ファイルで上書きする
cp ../../materials/10-typescript-module/vite.config.js .
```

次に、`package.json` の `scripts` の `build` を、次のように書き換えて保存します。

```json
  "scripts": {
    "build": "vite build && tsc"
  },
```

`&&` は「前のコマンドが成功したら、次のコマンドを実行する」という意味です。

```bash
# ビルドする
npm run build
# => dist/validators.js  0.28 kB │ gzip: 0.21 kB

# dist/ の中身を表示
ls dist
# => index.d.ts  phone-number.d.ts  postal-code.d.ts  validators.js

# 型定義ファイルの 1 つを表示
cat dist/postal-code.d.ts
```

```ts
/**
 * 日本の郵便番号として正しいかを調べる。
 * 「123-4567」のほかに、ハイフンのない「1234567」も正しいとみなす。
 * @param value 調べる文字列
 * @returns 正しければ true
 */
export declare function isPostalCode(value: string): boolean;
```

型定義ファイルには、関数の中身がありません。「どんな名前の関数が、何を受け取り、何を返すか」という **使い方の約束** だけが書かれています。使う側のプロジェクトでは、TypeScript と VS Code がこのファイルを読みます。

```text
validators/
├── src/                     ← あなたが書くもの（TypeScript）
│   ├── index.ts
│   ├── phone-number.ts
│   └── postal-code.ts
└── dist/                    ← ビルドで作られるもの（パッケージに入れる）
    ├── validators.js        ← Vite が作る。型を取り除いた JavaScript
    ├── index.d.ts           ← tsc が作る。型の情報だけ
    ├── phone-number.d.ts
    └── postal-code.d.ts
```

**Why（順番）**: `vite build` は、ビルドを始める前に `dist/` の中身を消します。先に `tsc` を実行すると、作った型定義ファイルが Vite に消されてしまいます。そのため、`vite build` を先に、`tsc` を後に書きます。

最後に、ビルドした結果を試します。

```bash
# ビルドした結果（dist/validators.js）を試す
node try.js
# => isPostalCode("123-4567") = true
# => isPostalCode("1234567")  = true
# => isPhoneNumber("090-1234-5678") = true
# => isPhoneNumber("12-3456")       = false
```

新しい `try.js` は、`src/` ではなく `'@starter/validators'` というパッケージの名前で読み込んでいます。パッケージは、自分自身の名前で自分を読み込めます。そのとき、`package.json` の `exports` に書いた `dist/validators.js` が使われます。

🔍 **確認・実験してみよう**: ステップ4と同じ間違い（`replaceall`）をしてから `npx vite build` だけを実行すると、どうなるでしょうか。`npm run build` を実行した場合と比べてみましょう。予想してから確かめ、確認できたら元に戻します。

💼 **現場Tip**: Node.js 26 は、`.ts` のファイルを `node` コマンドでそのまま実行できます。ただし、型を取り除いて実行するだけで、型のチェックはしません。型の間違いを見つけるのは、いつでも `tsc`（と VS Code）の役割です。

- Node.js で TypeScript を実行する: <https://nodejs.org/docs/latest/api/typescript.html>

## ステップ6: 型定義ファイルの場所を package.json に書く

型定義ファイルを作っても、使う側の TypeScript がその場所を知らなければ読めません。`package.json` の `exports` を、次のように書き換えて保存します。

```json
  "main": "./dist/validators.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/validators.js"
    }
  },
```

| 項目 | 意味 |
| :--- | :--- |
| `exports` の `types` | TypeScript が読む型定義ファイルの場所。必ず先頭に書く |
| `exports` の `default` | それ以外（Node.js や Vite）が読む JavaScript の場所 |
| `types` | `exports` を読めない古いツールのための型定義ファイルの場所 |

**Why（`types` を先頭に書く）**: `exports` の中は、上から順に調べられます。`default` を先に書くと、TypeScript も `default` の JavaScript を選んでしまい、型定義ファイルを読みません。

パッケージに含まれるファイルを確かめます。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# パッケージに含まれるファイルを表示する（ファイルは作らない）
npm pack --dry-run
# => npm notice 555B README.md
# => npm notice 100B dist/index.d.ts
# => npm notice 252B dist/phone-number.d.ts
# => npm notice 293B dist/postal-code.d.ts
# => npm notice 281B dist/validators.js
# => npm notice 461B package.json
# => npm notice total files: 6
```

`src/` の TypeScript のファイルと `try.js` は含まれず、`dist/` の 4 つのファイルが含まれています。`files` に `"dist"` と書いてあるからです（第7章）。

- `exports` の条件: <https://nodejs.org/docs/latest/api/packages.html#conditional-exports>
- 型定義ファイルの公開: <https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html>

## ステップ7: 1.2.0 として公開する

型定義ファイルを加えたことで、パッケージの使い方が変わったでしょうか。関数の名前と引数は同じです。使う側は、今までどおり使えます。そこで、機能の追加として MINOR を上げます。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# MINOR を上げる（1.1.0 → 1.2.0）
npm version minor
# => v1.2.0

# ビルドして公開する
npm run build
npm publish
# => + @starter/validators@1.2.0

# 公開されたバージョンを表示
npm view @starter/validators versions
# => [ '1.0.0', '1.0.1', '1.1.0-beta.0', '1.1.0', '1.2.0' ]
```

```mermaid
sequenceDiagram
    participant Dev as 開発者（work/validators）
    participant Vite as Vite
    participant TSC as tsc
    participant H as Nexus<br>npm-hosted
    Dev->>Vite: npm run build（1. vite build）
    Vite-->>Dev: dist/validators.js（型を取り除いた JavaScript）
    Dev->>TSC: npm run build（2. tsc）
    TSC-->>Dev: dist/*.d.ts（型定義ファイル）
    Dev->>H: npm publish（JavaScript と型定義ファイルを含む .tgz）
    H-->>Dev: 公開完了（1.2.0）
```

⚠️ **よくある誤解**: TypeScript で書いたのだから、`.ts` のファイルをそのまま公開すればよい、と考えたくなります。しかし、使う側が TypeScript を使うとは限りません。また、Node.js も `node_modules/` の中の `.ts` は実行しません。パッケージには、JavaScript と型定義ファイルを入れて公開するのが基本です。

## 動作確認

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# 型のチェックで何も表示されないこと
npx tsc --noEmit

# ビルドすると、JavaScript と 3 つの型定義ファイルができること
npm run build
ls dist
# => index.d.ts  phone-number.d.ts  postal-code.d.ts  validators.js

# Nexus の最新版が 1.2.0 であること
npm view @starter/validators version
# => 1.2.0
```

完成形は `answer/10-typescript-module/validators/` にあります。

## Java / Maven との対比

| TypeScript（npm + Vite） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `tsc`（型のチェック） | `javac` | `javac` はクラスファイルを作る。この講座の `tsc` は、型のチェックと型定義ファイルの出力だけを担当する |
| `tsconfig.json` | `pom.xml` の `maven-compiler-plugin` の設定 | TypeScript の設定は、ビルドツールとは別のファイルに書く |
| `.d.ts`（型定義ファイル） | （近いものなし） | `.jar` のクラスファイルには型の情報が含まれる。JavaScript には型がないため、別のファイルで配る |
| 型の間違いでもビルドが通る（Vite だけの場合） | 型の間違いはコンパイルエラー | TypeScript の型は、実行するときには消えている |

## もっと良くしてみよう

### 理解確認

1. ステップ1で、間違えたまま `npm run build` が成功してしまったのはなぜですか
2. `build` のスクリプトを `tsc && vite build` の順に書くと、何が困りますか
3. 型定義ファイルを加えただけの変更で、MAJOR ではなく MINOR を上げたのはなぜですか

### 発展改善クイズ

1. いまの `build` は、`vite build` が成功した後で `tsc` が型の間違いを見つけても、`dist/validators.js` は残ったままです。間違いのあるパッケージを公開してしまわないために、どんな工夫ができるでしょうか
2. `tsconfig.json` の `strict` を `false` にすると、チェックが緩くなります。チームで「最初は緩く、後から厳しく」する方法と、「最初から厳しく」する方法には、それぞれどんな利点と欠点があるでしょうか

---

| [← 第9章: my-app でモジュールを再利用する](./09-reuse-module.md) | [全章目次](./README.md) | [第11章: my-app を TypeScript にする →](./11-typescript-app.md) |
| - | :-: | --: |
