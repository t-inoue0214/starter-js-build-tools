# starter-js-build-tools

環境構築不要。ブラウザだけで学べる、JavaScript のビルドツール入門講座へようこそ。

このリポジトリは、**GitHub Codespaces** を使って、ブラウザ上の JavaScript を学んだ新卒プログラマが、Node.js のプロジェクトを始めるための「ビルドとパッケージ管理」を実体験で学べるように作っています。

空のフォルダから npm と Vite でプロジェクトを作り始め、作った小さなモジュールを社内リポジトリ（Sonatype Nexus）に公開して、別のプロジェクトで再利用するところまでを体験します。

> **⚠️ 学習上の重要ルール**
> 以下の公式ドキュメントが「最新かつ正確」な一次情報です。
>
> - [Vite ガイド](https://vite.dev/guide/)
> - [npm Docs](https://docs.npmjs.com/)
> - [Node.js ドキュメント](https://nodejs.org/docs/latest/api/)
> - [Sonatype Nexus Repository: npm Registry](https://help.sonatype.com/en/npm-registry.html)
>
> ここで記載した内容や、もし AI から回答を得た場合であっても、**必ず公式の記載を確認しながら実装する癖** をつけてください。

---

## 📋 0. このリポジトリを始める前に

この講座は、以下の講座を受講済みであることを前提にしています。

- [starter-vanilla-js](https://github.com/t-inoue0214/starter-vanilla-js): ブラウザ上の JavaScript、ES Modules（`import` / `export`）、`fetch`

この講座では **プログラミングは学びません**。JavaScript のコードは教材側で用意してあり、あなたが手を動かすのはコマンドの実行と設定ファイルの記述です。React などのフレームワークは扱いません。後半では、作ったプロジェクトを TypeScript に置き換え、型のチェックをビルドに組み込みます（TypeScript の文法そのものは学びません）。

---

> ========================
>
> このコンテナの起動には、非常に時間がかかります。
> 画面右下に「setting up remote connection building codespace」と表示されるので、クリックすると起動ログをターミナルに表示することができます。
>
> ========================

---

## 💻 1. 開発環境 (Development Environment)

この勉強会では **GitHub Codespaces** を使用します。

面倒な環境構築は不要です。ブラウザさえあれば、すぐに学習を始められます。

1. **GitHubにログイン** してください（アカウントがない場合は作成してください）。

1. このリポジトリをフォークするため、右上の`fork`をクリックする。

    ![start-fork](./assets/start-fork.png)

1. `Create fork`ボタンをクリックして、フォーク（自分のアカウントにコピーして新しいリポジトリを作成）する。

    ![select-fork-option](./assets/select-fork-option.png)

1. `Codespace`を起動するため、`Code`タブに移動し、右上にある緑色の`code`のプルダウンメニューを開き、`Codespace`タブを開き、`Create codespace on main`をクリックする。

    ![success-setting](./assets/start-code-space.png)

1. `Codespace`の生成にはしばらく時間がかかるため、しばらく待つ。

    ![create-now](./assets/create-now.png)

1. `VSCode`が起動するが、画面左下が`リモートを開いています...`の間は待つ。

    ![vscode-setup-now](./assets/vscode-setup-now.png)

1. 画面左下が`Codespace`になった場合は、`Codespace`が起動完了しました

    ![vscode-setup-finish](./assets/vscode-setup-finish.png)

環境が立ち上がったら、左側のファイル一覧から `chapters/README.md` を開いてください。

### Codespaces利用上の注意

- `Github`の`Codespaces`を利用する。`Codespaces`は設定によってはコストがかかるため、[Codespace の利用上の注意](./CODE_SPACES_SERVICE.md) はよく確認すること。
- コストをかけないためにも、セキュリティの意味でも、使い終わったら [停止方法](./CODE_SPACES_SERVICE.md#3-停止方法) に従って停止することを推奨する。
- この講座では社内リポジトリ役の Sonatype Nexus をコンテナ内で動かすため、4 コア・8GB 以上のマシンタイプを使う。

---

## 🚀 2. 学習の始め方

1. **Codespaces を起動**
    - フォーク済みの自分のリポジトリで、`Code` タブ → `Codespaces` タブ → `Create codespace on main` をクリックする。
    - 起動手順の詳細は [1. 開発環境](#-1-開発環境-development-environment) を参照。

1. **環境の準備を待つ**
    - ブラウザで VS Code が起動する。
    - 初回は Node.js の準備と Nexus の起動に数分かかる。
    - 左下のステータスバーなどが落ち着くまで少し待つ。

1. **学習スタート**
    - 左側のファイル一覧から [chapters/README.md](./chapters/README.md)（全章目次）を開く。
    - 第0章から順に、解説を読みながら進める。
    - Markdown ファイルを右クリックして「プレビューを開く (Open Preview)」を選ぶと読みやすくなる。

---

## 📚 3. この講座で学ぶこと

この講座は全 13 章（第0章〜第12章）で構成されています。詳しい目次は [chapters/README.md](./chapters/README.md) を見てください。

| Part | 章 | 学ぶ内容 |
| :--- | :--- | :--- |
| 0. 準備 | 00 | 講座の進め方、`work/` と `answer/` の使い方 |
| A. 基礎 | 01〜02 | Node.js と npm の正体、なぜビルドツールが必要なのか、Vite を選ぶ理由 |
| B. my-app を作る | 03〜05 | 空のフォルダから始めるプロジェクト作成、Vite での開発とビルド、依存パッケージの管理 |
| C. 社内リポジトリで共有する | 06〜09 | Nexus 経由での取得、小さなモジュールの作成、Nexus への公開、別プロジェクトでの再利用 |
| D. TypeScript にする | 10〜11 | 型のチェック、型定義ファイル付きのパッケージの公開と利用 |
| E. まとめ | 12 | ふりかえりと次に学ぶこと |

---

## ⚙️ 4. 動作環境 (Tech Stack)

この講座は以下の環境で動作するように設定されています（自動構築されます）。

- **OS:** Debian GNU/Linux (Bookworm)
- **実行環境:** Node.js 26 LTS（npm 11 同梱）
- **ビルドツール:** Vite 8
- **型のチェック:** TypeScript 7
- **社内リポジトリ:** Sonatype Nexus Repository Community Edition（Docker-in-Docker 上で起動）
- **エディタ:** VS Code (Codespaces)

---

## 📝 重視する思想

このリポジトリでは、「実際に手を動かしてみる」ことを何より重視しています。

エンジニアの技術は、資料を読むだけで覚えたり、理解したりすることは難しいものです。

例えば、自動車教習所の教本を完璧に暗記したとしても、それだけで実際に車を運転できるようにはなりません。

ハンドルを握り、アクセルを踏むという「実体験」がなければ、運転技術は身につきません。

ソフトウェア技術も同じです。

技術的な仕組みを知ることも大切ですが、実際に実行した経験こそが現場で役立ちます。

読むだけで終わらせず、ぜひご自身の手で実行してみてください。
