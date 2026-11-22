# 第2章: なぜビルドツールが必要なのか

## この章のゴール

ビルドツールを使わずに npm のパッケージをブラウザで使おうとして、失敗する体験をします。そのうえで、ビルドツールが何を解決するのかと、この講座で Vite を選ぶ理由を説明できるようになります。

## Why: なぜこれを学ぶのか

前提講座では、自分で書いた `.js` ファイルを `import` してブラウザで動かしました。現場では、他の人が作ったパッケージを npm でダウンロードして使います。

ところが、npm でダウンロードしたパッケージは、そのままではブラウザで使えません。ビルドツールは「なんとなく必要らしいもの」ではなく、この問題を解決するための道具です。まず問題を体験してから、解決策を見ていきましょう。

## 前提

- [第1章](./01-node-basics.md) を終えていること
- この章では、作業用のフォルダ `work/try-no-build/` を新しく作ります。この章だけで使う試し用のフォルダです

## ステップ1: 試し用のフォルダに HTML と JavaScript を置く

```bash
# 作業場所へ移動
cd /workspaces/starter-js-build-tools/work

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work

# 試し用のフォルダを作って移動
mkdir try-no-build
cd try-no-build

# 現在地を確認（末尾が work/try-no-build であること）
pwd
# => /workspaces/starter-js-build-tools/work/try-no-build

# 教材のファイルをコピー
cp ../../materials/02-why-build-tools/index.html ../../materials/02-why-build-tools/main.js .

# コピーできたか確認
ls
# => index.html  main.js
```

`main.js` の先頭には、次の 1 行があります。日付を扱うパッケージ **date-fns** から、`format` という関数を読み込む書き方です。

```js
import { format } from 'date-fns';
```

前提講座では `'./utils.js'` のように、`./` で始まるファイルの場所を書きました。ここでは `'date-fns'` とパッケージの名前だけを書いています。このような書き方を **bare specifier**（裸の指定子）と呼びます。

## ステップ2: ビルドツールなしで開いてみる

HTML をブラウザに届けるため、教材側で用意した小さな Web サーバーを Node.js で起動します。このサーバーは、ブラウザから求められたファイルをそのまま返し、返したファイルの名前をターミナルに記録します。

```bash
# 試し用のフォルダへ移動
cd /workspaces/starter-js-build-tools/work/try-no-build

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/try-no-build

# このフォルダのファイルを返す Web サーバーを起動
node ../../materials/02-why-build-tools/server.js
# => http://localhost:3000/ で待ち受けています（止めるには Ctrl + C）
```

サーバーが動いている間、ターミナルは入力を受け付けません。これで正常です。

画面の右下に「ポート 3000 で実行されているアプリケーションを使用できます」という通知が出たら、「ブラウザーで開く」をクリックします。通知を見逃したときは、画面下のパネルの「ポート」タブを開き、ポート 3000 の行にある地球のアイコンをクリックします。

ブラウザに「今日の日付」と表示されますが、日付は表示されません。キーボードの F12 キーで開発者ツールを開き、Console タブを見てください。

```text
Uncaught TypeError: Failed to resolve module specifier "date-fns".
Relative references must start with either "/", "./", or "../".
```

「`date-fns` というモジュールの場所を解決できない。相対的な場所は `/`、`./`、`../` で始めること」という意味です。

ターミナルを見ると、ブラウザが受け取ったファイルは `/`（index.html）と `/main.js` だけだとわかります。

```text
200 /
200 /main.js
404 /favicon.ico
```

`/favicon.ico` は、ブラウザがタブのアイコンを探しに来たものです。この章では気にしなくてかまいません。

**Why**: ブラウザは、`'date-fns'` という名前だけを見ても、どのファイルを取りに行けばよいかを知りません。ブラウザにわかるのは URL だけです。

## ステップ3: npm でインストールしても動かない

「パッケージをインストールしていないからでは」と考えた人もいるでしょう。npm で date-fns をインストールしてみます。

ターミナルで Ctrl + C を押してサーバーを止めてから、次を実行します。

```bash
# 試し用のフォルダへ移動
cd /workspaces/starter-js-build-tools/work/try-no-build

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/try-no-build

# npm レジストリから date-fns をダウンロード
npm install date-fns
# => added 1 package in 7s

# 何が増えたか確認
ls
# => index.html  main.js  node_modules  package-lock.json  package.json
```

`node_modules/` というフォルダの中に、date-fns がダウンロードされました。`package.json` と `package-lock.json` も自動で作られています。この 2 つのファイルは、第3章と第5章でくわしく学びます。

もう一度サーバーを起動し、ブラウザの画面を再読み込み（F5 キー）してください。

```bash
# Web サーバーを起動
node ../../materials/02-why-build-tools/server.js
```

Console には、ステップ2と同じエラーが表示されます。

**Why**: npm は、パッケージを `node_modules/` フォルダに置くだけです。「`'date-fns'` は `node_modules/date-fns/` にある」と知っているのは Node.js と npm であり、ブラウザは知りません。

## ステップ4: パスを手で書けば動くが、つらい

それなら、ブラウザにわかるように、ファイルの場所を直接書いてみましょう。VS Code で `work/try-no-build/main.js` を開き、先頭の 1 行だけを次のように書き換えて保存します。

```js
import { format } from './node_modules/date-fns/format.js';
```

ブラウザの画面を再読み込みすると、今度は日付が表示されます。ターミナルを見てください。

```text
200 /
200 /main.js
200 /node_modules/date-fns/format.js
200 /node_modules/date-fns/_lib/defaultLocale.js
200 /node_modules/date-fns/_lib/defaultOptions.js
（以下、たくさん続く）
```

`format` という関数を 1 つ使うだけで、ブラウザは `node_modules/` の中から **37 個** のファイルを 1 つずつ取りに来ています。`format.js` が別のファイルを `import` し、そのファイルがまた別のファイルを `import` しているためです。

動くようにはなりましたが、この方法には次の問題があります。

| 問題 | 何が困るか |
| :--- | :--- |
| パスを手で書く | パッケージの中のフォルダ構成を、使う側が調べて書かなければならない |
| ファイルの数が多い | 本番のサーバーで 1 つずつ取りに行くと、画面が表示されるまで時間がかかる |
| `node_modules/` ごと公開する | 使わないファイルまで含めて、数千個のファイルをサーバーに置くことになる |
| キャッシュが更新されない | ファイルを直しても、ブラウザが古いファイルを使い続けることがある |

```bash
# node_modules の中のファイルの数を数える（別のターミナルで実行）
cd /workspaces/starter-js-build-tools/work/try-no-build
pwd
# => /workspaces/starter-js-build-tools/work/try-no-build
find node_modules -type f | wc -l
# => 5137
```

確認できたら、Ctrl + C でサーバーを止めます。

⚠️ **よくある誤解**: 「動いたからこれでよい」と考えたくなります。しかし、パッケージを更新してフォルダ構成が変わると、手で書いたパスはすぐに動かなくなります。この方法は、仕組みを理解するための実験だと考えてください。

## ステップ5: ビルドツールを通すと動く

`main.js` を教材の元の状態（`import { format } from 'date-fns';`）に戻し、ビルドツールの **Vite** で配信してみます。

```bash
# 試し用のフォルダへ移動
cd /workspaces/starter-js-build-tools/work/try-no-build

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/try-no-build

# main.js を教材の元の状態に戻す
cp ../../materials/02-why-build-tools/main.js .

# Vite の開発サーバーをその場で実行する
npx vite
```

初めて実行するときは、次のように聞かれます。`y` を入力して Enter を押してください。

```text
Need to install the following packages:
vite@8.3.8
Ok to proceed? (y)
```

`npx` は、パッケージに入っているコマンドを、ダウンロードしてその場で実行するコマンドでした（第1章）。しばらくすると、次のように表示されます。

```text
  VITE v8.3.8  ready in 146 ms

  ➜  Local:   http://localhost:5173/
```

ポート 5173 をブラウザで開くと、bare specifier のまま日付が表示されます。開発者ツールの Network タブを見ると、date-fns は `date-fns.js` という 1 つのファイルにまとめて届いています。

確認できたら、Ctrl + C で Vite を止めます。

**Why**: Vite は、`'date-fns'` という名前を `node_modules/` の中の実際のファイルに置き換えてから、ブラウザに届けます。たくさんのファイルも、1 つにまとめてから届けます。ブラウザが知らない「npm の世界のルール」を、ブラウザがわかる形に変換するのがビルドツールの役割です。

## ステップ6: ビルドツールの役割を整理する

ビルドツールが行う主な仕事は次のとおりです。第3章と第4章で、1 つずつ確かめていきます。

| 仕事 | 内容 | この章の問題との関係 |
| :--- | :--- | :--- |
| 依存の解決 | `'date-fns'` のような名前を、実際のファイルの場所に置き換える | ステップ2・3の問題を解決する |
| バンドル | たくさんのファイルを、少ない数のファイルにまとめる | ステップ4のファイルの数の問題を解決する |
| 圧縮（minify） | 空白や改行を取り除き、ファイルを小さくする | 表示を速くする |
| ファイル名のハッシュ | 中身が変わるとファイル名も変わるようにする | キャッシュの問題を解決する |
| 開発サーバー | 保存するとすぐ画面に反映される仕組みを提供する | 開発中の確認を速くする |

## ステップ7: 現在使われているビルドツールを整理する

JavaScript のビルドツールはたくさんあります。現場で名前を聞いたときに、どんな位置づけのものかわかるように整理しておきましょう。

| ツール | 位置づけ | 現場で出会う場面 |
| :--- | :--- | :--- |
| webpack | 長く標準だったバンドラー | 既存の大規模プロジェクト |
| Rollup | ライブラリ向けのバンドラー | Vite 7 までの本番ビルドの土台、ライブラリの開発 |
| esbuild | Go 言語で作られた高速なツール | Vite 7 までの開発時の変換、単体のスクリプトの変換 |
| Rolldown | Rust 言語で作られた、Rollup と互換性のあるバンドラー | Vite 8 以降の内部（開発・本番とも） |
| Parcel | 設定がいらないことを重視したバンドラー | 小規模なプロジェクト |
| Rspack / Rsbuild | Rust 言語で作られた、webpack と互換性のあるツール | webpack からの移行先 |
| Turbopack | Next.js 専用のバンドラー | Next.js を使う場合 |
| Bun | 実行環境・パッケージ管理・バンドラーを兼ねるツール | 新しめのプロジェクト |
| **Vite** | 開発サーバーと本番ビルドをまとめて提供するツール | 新しく始めるプロジェクトの多く |

この講座では **Vite** を使います。理由は次の 4 つです。

1. **事実上の標準になっている**: Vue、React、Svelte などの主要なフレームワークが、新しいプロジェクトの作り方として Vite を案内しています。フレームワークを学ぶときも、そのまま知識が使えます
2. **設定が少ない**: この章のステップ5のように、設定ファイルがなくても動きます。必要になったときだけ設定を足せます
3. **開発サーバーが速い**: 保存してから画面に反映されるまでが速く、試行錯誤しやすくなります
4. **ライブラリも作れる**: アプリだけでなく、第7章で作る小さなモジュールのビルドにも使えます

Vite は、内部でバンドラーを使っています。Vite 7 までは開発時に esbuild、本番ビルドに Rollup を使っていました。Vite 8 からは、どちらも Rolldown に統一されています。表のツールの名前は、Vite のエラーメッセージや設定の中で目にすることがあります。

- Vite を選ぶ理由（公式）: <https://vite.dev/guide/why>
- ES Modules の bare specifier（MDN）: <https://developer.mozilla.org/ja/docs/Web/JavaScript/Guide/Modules>

💼 **現場Tip**: 既存のプロジェクトでは、webpack などの古いツールがまだたくさん使われています。どのツールを使っているかは、`package.json` の中を見ればわかります（第3章で学びます）。

## 動作確認

次の 3 つを体験できていれば、この章は完了です。

- `'date-fns'` のまま開くと、Console に `Failed to resolve module specifier` と表示された
- パスを手で書くと動いたが、ターミナルにたくさんのファイルが記録された
- `npx vite` で開くと、`'date-fns'` のまま日付が表示された

`work/try-no-build/` は、第5章でビルド結果と比べるときに使います。消さずに残しておいてください。

## Java / Maven との対比

| JavaScript | Java | 注意すべき違い |
| :--- | :--- | :--- |
| bare specifier（`'date-fns'`） | `import org.apache...` | Java は Maven が用意したクラスパスから JVM が探す。ブラウザには探す仕組みがない |
| `node_modules/` | クラスパス上の `.jar` | `node_modules/` はプロジェクトのフォルダの中に作られる |
| バンドル | fat jar（依存をまとめた `.jar`） | バンドルは、使っている部分だけを取り出してまとめることもできる |

## もっと良くしてみよう

### 理解確認

1. `npm install date-fns` をした後も、ブラウザで `'date-fns'` が見つからなかったのはなぜですか
2. パスを手で書いて動かす方法には、どんな問題がありましたか。2 つ挙げてください
3. ビルドツールの「依存の解決」と「バンドル」は、それぞれこの章のどの問題を解決しますか

### 発展改善クイズ

1. この章では `npx vite` で Vite を一時的にダウンロードして使いました。チームの全員が同じバージョンの Vite を使うには、どうすればよいでしょうか
2. `npm install date-fns` を実行すると、`package.json` が自動で作られました。プロジェクトの名前などの情報が入っていないこのファイルには、どんな問題があるでしょうか

---

| [← 第1章: Node.js と npm の正体](./01-node-basics.md) | [全章目次](./README.md) | [第3章: 空のフォルダからプロジェクトを始める →](./03-first-project.md) |
| - | :-: | --: |
