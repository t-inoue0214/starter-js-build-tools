# 全章目次

この講座は全 13 章（第0章〜第12章）で構成されています。第0章から順番に進めてください。

講座を通して、学習者は `work/` フォルダの中に 2 つのプロジェクトを自分で作ります。

- **`work/my-app/`**: 第3章で空のフォルダから作る Web アプリです。第4〜6章で育て、第9章で自作モジュールを組み込みます。第11章で TypeScript にします
- **`work/validators/`**: 第7章で作る小さなモジュール `@starter/validators` です。第8章で社内リポジトリ（Nexus）へ公開します。第10章で TypeScript にします

```mermaid
flowchart LR
    C0["第0章<br>進め方"] --> C1["第1〜2章<br>基礎"]
    C1 --> C3["第3〜5章<br>my-app を作る"]
    C3 --> C6["第6章<br>Nexus 経由で取得"]
    C6 --> C7["第7〜8章<br>validators を作って公開"]
    C7 --> C9["第9章<br>my-app で再利用"]
    C9 --> C10["第10〜11章<br>TypeScript にする"]
    C10 --> C12["第12章<br>ふりかえり"]
```

## Part 0: 準備

| 章 | タイトル | 触るファイル | ゴール |
| :--- | :--- | :--- | :--- |
| 00 | [これから学ぶことと進め方](./00-overview.md) | なし | 講座の全体像と、`work/`・`answer/` の使い方を理解する |

## Part A: 基礎

| 章 | タイトル | 触るファイル | ゴール |
| :--- | :--- | :--- | :--- |
| 01 | [Node.js と npm の正体](./01-node-basics.md) | `materials/01-node-basics/*.js` | `node` でスクリプトを実行し、ブラウザとの違いを説明できる |
| 02 | [なぜビルドツールが必要なのか](./02-why-build-tools.md) | `work/try-no-build/main.js` | ビルドツールなしの失敗を体験し、Vite を選ぶ理由を説明できる |

## Part B: my-app を作る

| 章 | タイトル | 触るファイル | ゴール |
| :--- | :--- | :--- | :--- |
| 03 | [空のフォルダからプロジェクトを始める](./03-first-project.md) | `work/my-app/package.json`, `index.html`, `.gitignore` | 空のフォルダから Vite プロジェクトを作り、開発サーバーを起動できる |
| 04 | [Vite で開発・ビルドする](./04-vite-build.md) | `work/my-app/vite.config.js` | `dev` / `build` / `preview` の違いと `dist/` の中身を説明できる |
| 05 | [依存パッケージを管理する](./05-dependencies.md) | `work/my-app/package.json`, `package-lock.json` | semver と lock ファイルを理解し、`npm ci` で環境を再現できる |

## Part C: 社内リポジトリで共有する

| 章 | タイトル | 触るファイル | ゴール |
| :--- | :--- | :--- | :--- |
| 06 | [Nexus を経由してパッケージを取得する](./06-nexus-proxy.md) | `work/my-app/.npmrc` | npm の取得先を Nexus に切り替え、proxy 経由でインストールできる |
| 07 | [小さなモジュールを作る](./07-create-module.md) | `work/validators/package.json`, `.npmrc`, `vite.config.js` | ライブラリモードでビルドし、`npm pack` で中身を確認できる |
| 08 | [Nexus へ公開する](./08-nexus-publish.md) | `work/validators/package.json`, `~/.npmrc` | 認証を設定して `npm publish` し、バージョンを上げて再公開できる |
| 09 | [my-app でモジュールを再利用する](./09-reuse-module.md) | `work/my-app/.npmrc`, `package.json` | Nexus から自作モジュールを取得し、更新を取り込める |

## Part D: TypeScript にする

| 章 | タイトル | 触るファイル | ゴール |
| :--- | :--- | :--- | :--- |
| 10 | [validators を TypeScript で書き直す](./10-typescript-module.md) | `work/validators/tsconfig.json`, `package.json`, `vite.config.js` | `tsc` で型をチェックし、型定義ファイル付きのパッケージを公開できる |
| 11 | [my-app を TypeScript にする](./11-typescript-app.md) | `work/my-app/tsconfig.json`, `package.json`, `index.html` | 型定義ファイルの役割を説明でき、型のチェックをビルドに組み込める |

## Part E: まとめ

| 章 | タイトル | 触るファイル | ゴール |
| :--- | :--- | :--- | :--- |
| 12 | [ふりかえりと次の一歩](./12-wrap-up.md) | なし | 全体の流れを図で説明でき、次に学ぶことを選べる |

## フォルダの役割

| フォルダ | 役割 |
| :--- | :--- |
| `chapters/` | 各章の解説です。この目次から順に読み進めます |
| `materials/` | 教材側で用意したファイルです。読む・コピーするだけで、書き換える必要はありません |
| `work/` | あなたの作業場所です。各章の手順に従って、ここにプロジェクトを作ります |
| `answer/` | 各章を終えた時点の完成形です。詰まったとき、自分の `work/` と見比べるために使います |
