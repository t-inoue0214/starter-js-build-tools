# 第1章: Node.js と npm の正体

## この章のゴール

`node` コマンドで JavaScript のファイルを実行し、ブラウザと Node.js の違いを説明できるようになります。あわせて、npm と npm レジストリの役割を知ります。

## Why: なぜこれを学ぶのか

前提講座では、JavaScript を「ブラウザの中で動くもの」として学びました。ところが、この講座で使う npm や Vite は、ブラウザの外で JavaScript を動かす **Node.js** の上で動きます。

Node.js が何者かを知らないまま進むと、「このコードはブラウザで動くのか、Node.js で動くのか」の区別がつかず、エラーの原因を探せなくなります。最初に、Node.js でできること・できないことを自分の手で確かめておきましょう。

## 前提

- [第0章](./00-overview.md) を読み終えていること
- ターミナルを開けること

## ステップ1: Node.js と npm のバージョンを確認する

**Node.js** は、JavaScript をブラウザの外で動かすための実行環境です。Codespaces には、最初から Node.js が入っています。

```bash
# リポジトリのルートへ移動
cd /workspaces/starter-js-build-tools

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools

# Node.js のバージョンを表示
node -v
# => v26.13.1

# npm のバージョンを表示
npm -v
# => 11.20.0
```

数字は執筆時点のものです。`v26` で始まっていれば問題ありません。

**Why**: ツールの多くは「Node.js の〇〇以上で動く」という条件を持っています。たとえば Vite 8 は、Node.js 20.19 以上または 22.12 以上が必要です。エラーが出たとき、最初に確かめるのがバージョンです。

Node.js には、長期間サポートされる **LTS（Long Term Support）** 版があります。これまでは偶数番号のバージョン（22、24、26 など）が LTS になり、リリースから約 3 年間はセキュリティの修正が提供されてきました。仕事で使うときは LTS 版を選ぶのが基本です。予定は変わることがあるため、公式の予定表で確かめる習慣をつけましょう。

- 公式のリリース予定表: <https://nodejs.org/en/about/previous-releases>

💼 **現場Tip**: チームで開発するときは、全員が同じ Node.js のメジャーバージョンを使うようにそろえます。バージョンが違うと「自分の環境では動くのに、他の人の環境では動かない」という問題が起きるからです。

## ステップ2: Node.js でスクリプトを実行する

教材側で用意したスクリプトを、`node` コマンドで実行します。

```bash
# 第1章の教材フォルダへ移動
cd /workspaces/starter-js-build-tools/materials/01-node-basics

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/materials/01-node-basics

# hello.js を Node.js で実行
node hello.js
# => Hello, Node.js!
# => Node.js のバージョン: v26.13.1
```

ブラウザでは、`console.log` の結果は開発者ツールの Console に表示されました。Node.js では、ターミナルに表示されます。

**Why**: `node ファイル名` は「このファイルの JavaScript を、いますぐ実行して」という命令です。HTML も、ブラウザも必要ありません。後の章で使う npm や Vite も、中身は Node.js で動く JavaScript のプログラムです。

## ステップ3: ブラウザにあって Node.js にないものを確かめる

前提講座で使った `document`（HTML の画面を操作するためのオブジェクト）を、Node.js で使うとどうなるでしょうか。

```bash
# 第1章の教材フォルダへ移動
cd /workspaces/starter-js-build-tools/materials/01-node-basics

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/materials/01-node-basics

# document を使うスクリプトを実行
node browser-only.js
```

次のようなエラーが表示されます（`at ...` の行は省略しています）。

```text
console.log(document.title);
            ^

ReferenceError: document is not defined
```

`ReferenceError: document is not defined` は「`document` という名前のものは定義されていない」という意味です。Node.js には、表示する HTML の画面がありません。そのため `document` も存在しないのです。

続けて、何があって何がないかを一覧で確かめます。

```bash
# あるもの・ないものを調べるスクリプトを実行
node where-am-i.js
# => window はある？ false
# => document はある？ false
# => process はある？ true
# => OS の種類: linux
```

| | ブラウザ | Node.js |
| :--- | :--- | :--- |
| 動く場所 | Web ページの中 | ターミナル（パソコンやサーバーの上） |
| `window` / `document` | ある | ない |
| `process`（動いているパソコンの情報） | ない | ある |
| パソコンのファイルの読み書き | できない | できる |
| 主な用途 | 画面の表示と操作 | ツール、サーバー、スクリプト |

**Why**: 同じ JavaScript でも、どこで動くかによって使える機能が違います。この講座では、Node.js の上で npm や Vite を動かし、ブラウザで動く Web アプリを作ります。「いま書いているものはどちらで動くのか」を意識すると、エラーの原因を見つけやすくなります。

- Node.js のグローバルオブジェクト: <https://nodejs.org/docs/latest/api/globals.html>

## ステップ4: Node.js はファイルを読める

ブラウザの JavaScript は、安全のために、パソコンのファイルを自由に読めません。Node.js は読めます。

```bash
# 第1章の教材フォルダへ移動
cd /workspaces/starter-js-build-tools/materials/01-node-basics

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/materials/01-node-basics

# message.txt を読み込むスクリプトを実行
node read-file.js
# => message.txt の中身: このファイルは Node.js が読み込みました。
```

**Why**: ビルドツールの仕事は「たくさんのファイルを読み、1 つにまとめて、別のファイルに書き出す」ことです。ファイルを読み書きできる Node.js の上で動くのは、そのためです。

🔍 **確認・実験してみよう**: `message.txt` の中身を書き換えてから、もう一度 `node read-file.js` を実行してみましょう。表示がどう変わるか、実行する前に予想してください。

## ステップ5: npm と npm レジストリの役割を知る

**npm** は、Node.js に同梱されているパッケージマネージャーです。**パッケージ**とは、他の人が作って公開した JavaScript の部品のことです。公開されたパッケージは、**npm レジストリ**（<https://www.npmjs.com/>）というインターネット上の置き場に集められています。

npm でレジストリに問い合わせて、Vite の最新バージョンを調べてみましょう。

```bash
# 第1章の教材フォルダへ移動
cd /workspaces/starter-js-build-tools/materials/01-node-basics

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/materials/01-node-basics

# npm レジストリにある vite の最新バージョンを表示
npm view vite version
# => 8.3.8
```

数字は執筆時点のものです。あなたが実行した日によって、もっと新しい数字が表示されます。

この講座で出てくる 3 つの言葉を整理します。

| 名前 | 役割 | この講座で使う場面 |
| :--- | :--- | :--- |
| npm レジストリ | パッケージの置き場（インターネット上のサーバー） | 第2章から |
| `npm` コマンド | レジストリからパッケージをダウンロードし、プロジェクトに入れる | 第2章から |
| `npx` コマンド | パッケージに入っているコマンドを、その場で実行する | 第2章から |

```mermaid
sequenceDiagram
    participant You as あなた（ターミナル）
    participant npm as npm コマンド
    participant Reg as npm レジストリ<br>registry.npmjs.org
    You->>npm: npm view vite version
    npm->>Reg: vite の情報をください
    Reg-->>npm: 最新は 8.3.8 です
    npm-->>You: 8.3.8 と表示
```

npm がどのレジストリに問い合わせているかは、次のコマンドで確かめられます。

```bash
# npm が使っているレジストリの URL を表示
npm config get registry
# => https://registry.npmjs.org/
```

**Why**: この URL は、第6章で社内リポジトリ（Nexus）の URL に切り替えます。「npm は、設定された 1 つの URL へパッケージを取りに行く」と覚えておいてください。

- npm の公式ドキュメント: <https://docs.npmjs.com/about-npm>
- `npm view`: <https://docs.npmjs.com/cli/commands/npm-view>

## 動作確認

次のコマンドがすべて期待どおりに表示されれば、この章は完了です。

```bash
# 第1章の教材フォルダへ移動
cd /workspaces/starter-js-build-tools/materials/01-node-basics

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/materials/01-node-basics

# Node.js のバージョンが v26 で始まること
node -v

# Hello, Node.js! と表示されること
node hello.js

# レジストリの URL が表示されること
npm config get registry
# => https://registry.npmjs.org/
```

## Java / Maven との対比

前提として学んだ Java と比べると、次のように対応します。

| JavaScript（Node.js） | Java | 注意すべき違い |
| :--- | :--- | :--- |
| Node.js | JVM（`java` コマンド） | Node.js はコンパイルせず、`.js` のソースをそのまま実行する |
| `node hello.js` | `java Hello` | `javac` にあたる手順がない |
| npm | Maven / Gradle | npm はパッケージの取得が主な仕事で、ビルドの機能はほぼ持たない |
| npm レジストリ（registry.npmjs.org） | Maven Central | どちらも誰でも公開・取得できる公開リポジトリ |
| パッケージ | ライブラリ（`.jar`） | npm のパッケージは `.tgz`（圧縮したフォルダ）で配られる |

## もっと良くしてみよう

### 理解確認

1. `node browser-only.js` を実行すると、なぜ `ReferenceError` になったのですか
2. ビルドツールが、ブラウザではなく Node.js の上で動くのはなぜですか
3. `npm view vite version` を実行したとき、npm はどこに問い合わせていましたか

### 発展改善クイズ

1. チームの全員に同じメジャーバージョンの Node.js を使ってもらいたいとき、どんな方法が考えられるでしょうか。「口頭で伝える」以外の方法を考えてみましょう
2. `npm view` で表示されるバージョンは、日によって変わります。教材の手順を将来も同じ結果にするには、どんな工夫が必要でしょうか

---

| [← 第0章: これから学ぶことと進め方](./00-overview.md) | [全章目次](./README.md) | [第2章: なぜビルドツールが必要なのか →](./02-why-build-tools.md) |
| - | :-: | --: |
