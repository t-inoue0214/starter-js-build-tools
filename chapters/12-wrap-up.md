# 第12章: ふりかえりと次の一歩

## この章のゴール

この講座で体験した「作る → ビルドする → 公開する → 再利用する」の流れを、図を使って説明できるようになります。他の人のプロジェクトを開いたときの読み方を知り、次に学ぶことを選べるようになります。

## Why: なぜふりかえるのか

この講座では、コマンドを 1 つずつ実行して、その結果を観察してきました。1 つひとつの手順は理解できても、全体のつながりは見えにくいものです。

現場では、すでに出来上がったプロジェクトに途中から参加することがほとんどです。そのとき役に立つのは、手順の暗記ではなく「このファイルは何のためにあるのか」という全体の地図です。最後に、その地図を作りましょう。

## 前提

- [第11章](./11-typescript-app.md) を終えていること

## ステップ1: 全体の流れをふりかえる

この講座で作った 2 つのプロジェクトと、Nexus の関係を 1 枚にまとめます。

```mermaid
flowchart LR
    subgraph Dev["あなたのパソコン（Codespaces）"]
        V["work/validators<br>（作る人）"]
        A["work/my-app<br>（使う人）"]
    end
    subgraph Nexus["社内の Nexus"]
        H["npm-hosted<br>社内パッケージ"]
        G["npm-group<br>窓口"]
        P["npm-proxy<br>キャッシュ"]
    end
    R["npm レジストリ<br>registry.npmjs.org"]
    V -- "npm publish（第8章）" --> H
    H -- "@starter/validators（第9章）" --> A
    G -- "date-fns・vite（第6章）" --> A
    G --- H
    G --- P
    P -- "キャッシュがなければ取得" --> R
```

それぞれの章で解決した問題を並べると、次のようになります。

| 章 | 体験した問題 | 解決したもの |
| :--- | :--- | :--- |
| 第2章 | ブラウザで `import 'date-fns'` が動かない | ビルドツール（Vite） |
| 第2章 | `node_modules/` のパスを手で書くと、ファイルの数が多くてつらい | バンドル |
| 第3章 | `npx vite` だと、使う Vite のバージョンが決まらない | `package.json` と `devDependencies` |
| 第4章 | サブフォルダに置くと、ビルドした画面が表示されない | `vite.config.js` の `base` |
| 第5章 | 人によってインストールされるバージョンが違う | `package-lock.json` と `npm ci` |
| 第6章 | 社内のネットワークから npm レジストリに直接つなげない | Nexus の proxy と group |
| 第7章 | 必要なファイルがパッケージに入らず、不要なファイルが入る | `files` と `npm pack --dry-run` |
| 第8章 | 同じバージョンで上書きして公開できない | `npm version` とセマンティックバージョニング |
| 第9章 | 社内パッケージを社外から取ってしまうおそれがある | `@starter:registry` |
| 第10章 | 打ち間違いに、実行するまで気づけない | TypeScript と `tsc` |
| 第11章 | 型定義ファイルのないパッケージは、型をチェックできない | パッケージに含める `.d.ts` と `exports` の `types` |
| 第11章 | Vite は型の間違いがあってもビルドしてしまう | `tsc && vite build` |

## ステップ2: プロジェクトのファイルの役割をふりかえる

最終的に、my-app には次のファイルがそろいました。

```text
my-app/
├── .gitignore          ← Git に入れないもの（node_modules/ と dist/）       第3章
├── .npmrc              ← パッケージの取得先（Nexus）                         第6章・第9章
├── index.html          ← 画面の入口。Vite はここから読み始める               第3章
├── main.ts             ← 画面の TypeScript（第3章では main.js）              第11章
├── style.css           ← 画面の CSS                                          第3章
├── package.json        ← プロジェクトの設計図（依存・scripts）               第3章
├── package-lock.json   ← 実際に入れたバージョンの記録                       第3章・第5章
├── vite.config.js      ← Vite の設定                                         第4章
├── tsconfig.json       ← TypeScript の設定                                   第11章
├── node_modules/       ← ダウンロードしたパッケージ（コミットしない）       第3章
└── dist/               ← 本番用のファイル（コミットしない）                 第4章
```

| コミットするもの | コミットしないもの |
| :--- | :--- |
| `package.json`、`package-lock.json`、`.npmrc`（取得先だけ）、`vite.config.js`、`tsconfig.json`、ソースコード | `node_modules/`、`dist/`、`*.tgz`、トークンを含む `~/.npmrc` |

コミットしないものは、すべて「コミットするものから作り直せるもの」か「秘密の情報」です。

## ステップ3: 他の人のプロジェクトを読む順番

現場で新しいプロジェクトを開いたら、次の順番で読むと全体をつかみやすくなります。

1. **`package.json` の `scripts`**: どう起動し、どうビルドするのかがわかる。`dev`・`build`・`test` などの名前を探す
2. **`package.json` の `dependencies` と `devDependencies`**: 何を使って作られているかがわかる。`vite` があれば Vite、`webpack` があれば webpack を使っている
3. **`.npmrc`**: パッケージをどこから取得しているかがわかる。社内リポジトリの URL が書かれていることが多い
4. **ビルドツールの設定ファイル**（`vite.config.js`・`tsconfig.json` など）: 出力先や公開する場所、型のチェックの厳しさがわかる
5. **`README.md`**: 上の 4 つで見当をつけてから読むと、内容が頭に入りやすい

最初に実行するコマンドは、たいてい次の 2 つです。

```bash
# lock ファイルのとおりに依存パッケージをインストールする
npm ci

# 開発サーバーを起動する（scripts に dev がある場合）
npm run dev
```

## ステップ4: Java / Maven との最終対比

| 目的 | JavaScript（npm + Vite） | Java（Maven） |
| :--- | :--- | :--- |
| 実行環境 | Node.js | JVM |
| プロジェクトの設計図 | `package.json` | `pom.xml` |
| ひな形の作成 | `npm init` / `npm create vite@latest` | `mvn archetype:generate` |
| 依存の追加 | `npm install パッケージ名` | `<dependency>` を書く |
| 依存の置き場 | プロジェクトの `node_modules/` | ユーザーの `~/.m2/repository` |
| バージョンの固定 | `package-lock.json` | `pom.xml` に固定のバージョンを書く |
| 環境の再現 | `npm ci` | （近いものなし。`pom.xml` の固定のバージョンで再現する） |
| 型のチェック | `tsc`（`tsconfig.json`） | `javac`（コンパイル） |
| ビルド | `npm run build`（`tsc` と Vite） | `mvn package` |
| 出力先 | `dist/` | `target/` |
| 配布する形 | `.tgz`（`npm pack`） | `.jar` |
| 公開 | `npm publish` | `mvn deploy` |
| 取得先の設定 | `.npmrc` | `~/.m2/settings.xml` |
| 公開先の設定 | `publishConfig` | `<distributionManagement>` |
| 認証情報の置き場 | `~/.npmrc` | `~/.m2/settings.xml` |
| 開発中のお試し版 | プレリリース版（`1.1.0-beta.0`）と dist-tag | `-SNAPSHOT` |

大きな違いは 2 つです。npm はビルドの機能をほとんど持たず、ビルドは Vite などの別のツールに任せます。また、依存パッケージをプロジェクトごとに `node_modules/` へ置きます。

## ステップ5: 次に学ぶこと

この講座では、ビルドとパッケージ管理の仕組みに集中するため、多くのことを扱いませんでした。次に学ぶものを選ぶときの参考にしてください。

| 学ぶこと | 内容 | この講座とのつながり |
| :--- | :--- | :--- |
| フレームワーク（React / Vue など） | 画面を部品に分けて作る仕組み | `npm create vite@latest -- --template react-ts` のように、Vite のテンプレートから始められる |
| Vitest | Vite と同じ設定で動くテストツール | 第7章の `try.js` の確認を自動にできる |
| ESLint / Prettier | コードの書き方を検査・整形するツール | `devDependencies` に入れて、`scripts` から実行する |
| pnpm | npm と同じ役割の、速くてディスクを節約するパッケージマネージャー | `package.json` はそのまま使える。lock ファイルは `pnpm-lock.yaml` になる |
| npm workspaces | 1 つのリポジトリで複数のパッケージを管理する仕組み | my-app と validators を 1 つのリポジトリにまとめられる |
| CI（GitHub Actions など） | 変更のたびに自動でビルド・テスト・公開する仕組み | 第5章の `npm ci` と第8章の `npm publish` を自動で実行する |

どれを学ぶ場合でも、この講座で使った `package.json`・`node_modules/`・lock ファイル・`.npmrc` の知識は、そのまま土台になります。

- Vite のガイド: <https://vite.dev/guide/>
- npm のドキュメント: <https://docs.npmjs.com/>
- Node.js のドキュメント: <https://nodejs.org/docs/latest/api/>
- Sonatype Nexus Repository: <https://help.sonatype.com/en/npm-registry.html>

## 動作確認

次のことを、何も見ずに説明できるか確かめてみましょう。

- ブラウザで `import 'date-fns'` が動かない理由と、Vite がそれをどう解決するか
- `npm install` と `npm ci` の違い
- `npm-proxy`・`npm-hosted`・`npm-group` の役割
- 同じバージョンで再公開できない理由

説明に詰まったところがあれば、その章に戻って、もう一度コマンドを実行してみてください。

## もっと良くしてみよう

### 理解確認

1. ステップ1の図を見ずに、`@starter/validators` が my-app に届くまでの流れを説明できますか
2. 新しいプロジェクトに参加したとき、最初に `package.json` の `scripts` を読むのはなぜですか
3. コミットしないファイルに共通する性質は何ですか

### 発展改善クイズ

1. この講座では、validators を公開するたびに手でコマンドを実行しました。CI を使って自動で公開するなら、どんな手順を自動にするとよいでしょうか。また、そのときトークンはどこに置くべきでしょうか
2. my-app と validators を、別々のリポジトリではなく 1 つのリポジトリで管理するとしたら、どんな利点と欠点があるでしょうか

---

| [← 第11章: my-app を TypeScript にする](./11-typescript-app.md) | [全章目次](./README.md) | |
| - | :-: | --: |
