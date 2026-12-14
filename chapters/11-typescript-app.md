# 第11章: my-app を TypeScript にする

## この章のゴール

my-app の `main.js` を TypeScript に置き換えます。第10章で公開した型定義ファイルが使う側でどう役立つかを確かめ、型のチェックを通らないとビルドできない仕組みを作れるようになります。

## Why: なぜこれを学ぶのか

第10章では、パッケージを作る人の立場で型定義ファイルを公開しました。この章では、使う人の立場に戻ります。

使う側のプロジェクトを TypeScript にすると、パッケージの関数に間違った値を渡したり、関数の名前を打ち間違えたりしたときに、ビルドの前に気づけます。ただし、そのためにはパッケージ側が型定義ファイルを配っている必要があります。型定義ファイルがないと何が起きるかを、先に体験しましょう。

## 前提

- [第10章](./10-typescript-module.md) を終えていること
- `work/my-app/` が `answer/09-reuse-module/my-app/` と同じ状態であること（`@starter/validators` は `1.1.0`）
- Nexus に `@starter/validators` の `1.2.0` が公開されていること

## ステップ1: main.js を main.ts に置き換える

my-app にも TypeScript をインストールし、`main.js` を TypeScript 版に置き換えます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認（末尾が work/my-app であること）
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# TypeScript をインストールする（Nexus 経由で取得される）
npm install -D typescript

# JavaScript の main.js を消し、TypeScript 版の main.ts と設定ファイルをコピーする
rm main.js
cp ../../materials/11-typescript-app/main.ts ../../materials/11-typescript-app/tsconfig.json .
```

`main.ts` は、`main.js` に型を書き足したものです。たとえば、入力をチェックする関数を受け取る部分には、次の型が付いています。

```ts
function watch(inputId: string, check: (value: string) => boolean): void {
```

`check: (value: string) => boolean` は「`check` は、文字列を受け取って true か false を返す関数」という意味です。

次に、`index.html` が読み込むファイルを変えます。`index.html` の最後のほうにある `<script>` の行を、次のように書き換えて保存してください。

```html
    <!-- 書き換える前 -->
    <script type="module" src="/main.js"></script>
    <!-- 書き換えた後 -->
    <script type="module" src="/main.ts"></script>
```

開発サーバーを起動します。

```bash
# 開発サーバーを起動
npm run dev
```

ブラウザでポート 5173 を開くと、第9章と同じ画面が表示されます。郵便番号の欄に `1234567` を入力すると OK になります。確認できたら、Ctrl + C で止めます。

**Why**: ブラウザは TypeScript を読めません。それでも動いたのは、Vite が `main.ts` から型を取り除き、JavaScript にしてからブラウザへ送っているからです。HTML から `.ts` のファイルを直接指定できるのは、Vite を使っているからです。

## ステップ2: 型定義ファイルのないパッケージで困る

画面は動きました。では、型は正しいのでしょうか。`tsc` で型をチェックします。`tsconfig.json` に `"noEmit": true` と書いてあるので、`tsc` は型のチェックだけを行い、ファイルは出力しません。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 型をチェックする
npx tsc
```

エラーになります。

```text
main.ts(4,45): error TS7016: Could not find a declaration file for module '@starter/validators'. '/workspaces/starter-js-build-tools/work/my-app/node_modules/@starter/validators/dist/validators.js' implicitly has an 'any' type.
  Try `npm i --save-dev @types/starter__validators` if it exists or add a new declaration (.d.ts) file containing `declare module '@starter/validators';`
```

「`@starter/validators` の型定義ファイル（declaration file）が見つからない」という意味です。いま my-app に入っているのは `1.1.0` で、型定義ファイルを含んでいません。TypeScript は、`isPostalCode` が何を受け取り、何を返すのかを知ることができません。

一方、`date-fns` についてはエラーが出ていません。`date-fns` は、型定義ファイルを含めて公開されているからです。

```bash
# date-fns に含まれる型定義ファイルを、先頭の 3 件だけ表示
ls node_modules/date-fns/*.d.ts | head -3
# => node_modules/date-fns/add.d.ts
# => node_modules/date-fns/addBusinessDays.d.ts
# => node_modules/date-fns/addDays.d.ts
```

💼 **現場Tip**: 型定義ファイルを含まない有名なパッケージの場合、有志の作った型定義ファイルが `@types/パッケージ名` という名前で公開されていることがあります。エラーメッセージの `npm i --save-dev @types/...` は、その案内です。社内パッケージには `@types` はないので、パッケージ側で型定義ファイルを配るのが一番の解決策です。

## ステップ3: 型定義ファイル付きの 1.2.0 に更新する

第10章で公開した `1.2.0` に更新します。

```mermaid
sequenceDiagram
    participant npm as npm（my-app）
    participant H as Nexus<br>npm-hosted
    participant TSC as tsc（my-app）
    npm->>H: @starter/validators の新しいバージョンはありますか
    H-->>npm: 1.2.0 があります
    npm->>H: 1.2.0 をください
    H-->>npm: JavaScript と型定義ファイルを含む .tgz
    npm->>npm: node_modules/@starter/validators/ に展開する
    TSC->>TSC: package.json の exports の types から<br>dist/index.d.ts を読む
```

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 新しいバージョンがあるパッケージを表示
npm outdated
# => Package              Current  Wanted  Latest  Location                          Depended by
# => @starter/validators    1.1.0   1.2.0   1.2.0  node_modules/@starter/validators  my-app

# package.json の範囲（^1.0.1）の中で、最新版に更新する
npm update

# 型定義ファイルが入ったことを確認する
ls node_modules/@starter/validators/dist
# => index.d.ts  phone-number.d.ts  postal-code.d.ts  validators.js

# もう一度、型をチェックする（何も表示されなければ成功）
npx tsc
```

今度は何も表示されません。型のチェックに成功しました。

VS Code で `main.ts` を開き、最後の行の `isPostalCode` にマウスを乗せてみてください。`isPostalCode(value: string): boolean` という使い方と、第10章で書いた説明が表示されます。型定義ファイルは、使い方の説明書の役割も果たします。

**Why**: パッケージ側が型定義ファイルを配ると、使う側はインストールするだけで型のチェックと説明を受けられます。作る人の小さな手間で、使う人全員が助かります。

## ステップ4: 型のチェックをビルドに組み込む

Vite は型を取り除くだけで、型の間違いはチェックしません。わざと間違えて確かめます。`main.ts` の最後の行の `isPhoneNumber` を、`N` が小文字の `isPhonenumber` へ書き換えて保存してください。VS Code が赤い波線を引きます。

```ts
// 書き換える前
watch('phone-number', isPhoneNumber);
// 書き換えた後（わざと間違える）
watch('phone-number', isPhonenumber);
```

この状態で、Vite だけでビルドしてみます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# Vite だけでビルドする（成功してしまう）
npx vite build
# => ✓ built in 80ms
```

ビルドは成功します。このまま公開すると、画面を開いたときに `isPhonenumber is not defined` というエラーで止まります。

そこで、`package.json` の `scripts` の `build` を、次のように書き換えて保存します。

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
```

```bash
# 型のチェックとビルドを続けて実行する
npm run build
# => main.ts(26,23): error TS2552: Cannot find name 'isPhonenumber'. Did you mean 'isPhoneNumber'?
```

`tsc` がエラーで止まったので、`&&` の後の `vite build` は実行されません。型の間違いがあるうちは、本番用のファイルが作られなくなりました。

`isPhonenumber` を `isPhoneNumber` に戻して保存し、もう一度 `npm run build` を実行します。今度はビルドが成功します。

**Why（順番）**: my-app の `tsc` はファイルを出力しない（`noEmit`）ので、先に実行しても `dist/` を壊しません。先に型をチェックし、間違いがあればビルドの前に止めます。validators では順番が逆でした（第10章）。それぞれの `tsc` が何を出力するかで、順番が決まります。

⚠️ **よくある誤解**: 開発サーバー（`npm run dev`）が動いているから、型も正しいと考えたくなります。しかし、開発サーバーも Vite なので、型のチェックをしません。開発中は VS Code の赤い波線で気づき、最後は `npm run build` の `tsc` で確実に止めます。

💼 **現場Tip**: Vite の公式テンプレート（`npm create vite@latest -- --template vanilla-ts`）も、`build` に `tsc && vite build` と書いてあります。CI で `npm run build` を実行すれば、型の間違いがあるコードはチームに入りません。

- Vite と TypeScript: <https://vite.dev/guide/features.html#typescript>

## ステップ5: キャッシュを消して、Nexus だけから再現できるか確かめる

第9章と同じように、新しいメンバーが clone した場面を再現します。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# npm のキャッシュとダウンロードしたパッケージを消す
npm cache clean --force
rm -rf node_modules

# lock ファイルのとおりに、Nexus から取得し直す
npm ci

# 型をチェックしてからビルドし、本番用のファイルで確認する
npm run build
npm run preview
```

ポート 4173 をブラウザで開き、郵便番号の欄に `1234567` を入力して OK になることを確かめます。確認できたら、Ctrl + C で止めます。

## 動作確認

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 4 つのパッケージが入っていること
npm ls
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => ├── @starter/validators@1.2.0
# => ├── date-fns@4.4.0
# => ├── typescript@7.0.2
# => └── vite@8.3.8

# 型のチェックで何も表示されないこと
npx tsc
```

my-app のファイルは、次のようになりました。

```text
my-app/
├── index.html          ← 読み込むファイルを /main.ts に変えた         第11章
├── main.ts             ← main.js に型を書き足したもの                第11章
├── tsconfig.json       ← TypeScript の設定（型のチェックだけ）        第11章
├── package.json        ← build に tsc を追加した                     第11章
└── （その他は第9章と同じ）
```

完成形は `answer/11-typescript-app/my-app/` にあります。

## Java / Maven との対比

| TypeScript（npm + Vite） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `tsc && vite build` | `mvn package`（コンパイルしてから `.jar` にする） | npm では、型のチェックとビルドを別々のコマンドでつなぐ |
| パッケージに含まれる `.d.ts` | `.jar` の中のクラスファイル | Java では型の情報が `.jar` に必ず入る。npm では、作る人が入れないと届かない |
| `@types/パッケージ名` | （近いものなし） | 型定義ファイルだけを、別のパッケージとして配ることができる |
| VS Code の赤い波線 | IDE のコンパイルエラーの表示 | どちらも、保存した時点で間違いを知らせる |

## もっと良くしてみよう

### 理解確認

1. `main.ts` に型の間違いがあっても、`npm run dev` で画面が表示されるのはなぜですか
2. `1.1.0` のままでは `tsc` がエラーになり、`1.2.0` に更新すると通ったのはなぜですか
3. my-app では `tsc && vite build`、validators では `vite build && tsc` の順にしました。順番が違うのはなぜですか

### 発展改善クイズ

1. 型のチェックは `npm run build` のときだけ行われます。開発中に、もっと早く型の間違いに気づくには、どんな工夫ができるでしょうか
2. 型定義ファイルを含まない社外のパッケージを使うことになり、`@types` も公開されていなかったとします。my-app の側でどう対応できるでしょうか

---

| [← 第10章: validators を TypeScript で書き直す](./10-typescript-module.md) | [全章目次](./README.md) | [第12章: ふりかえりと次の一歩 →](./12-wrap-up.md) |
| - | :-: | --: |
