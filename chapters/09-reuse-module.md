# 第9章: my-app でモジュールを再利用する

## この章のゴール

第8章で Nexus に公開した `@starter/validators` を、第3〜6章で育てた my-app にインストールして使います。パッケージ側で新しいバージョンを公開し、使う側でその更新を取り込めるようになります。

## Why: なぜこれを学ぶのか

パッケージは、公開しただけでは役に立ちません。使う側のプロジェクトに取り込んで、はじめて「コピーして貼り付ける」方法から卒業できます。

この章では、パッケージを作る人と使う人の両方の立場を体験します。パッケージで直したことが、使う側の `npm update` だけで届く様子を確かめましょう。

## 前提

- [第8章](./08-nexus-publish.md) を終えていること
- `work/my-app/` が `answer/06-nexus-proxy/my-app/` と同じ状態であること
- `work/validators/` が `answer/08-nexus-publish/validators/` と同じ状態であること
- Nexus に `@starter/validators` の `1.0.0`・`1.0.1`・`1.1.0-beta.0` が公開されていること

## ステップ1: 取得の流れを知る

my-app の npm は、パッケージの名前によって問い合わせ先を使い分けます。

```mermaid
sequenceDiagram
    participant npm as npm（my-app）
    participant H as Nexus<br>npm-hosted
    participant G as Nexus<br>npm-group
    participant P as Nexus<br>npm-proxy
    participant R as npm レジストリ
    npm->>H: @starter/validators をください（@starter: の設定）
    H-->>npm: @starter/validators の本体
    npm->>G: date-fns をください（registry の設定）
    G->>H: date-fns はありますか
    H-->>G: ありません
    G->>P: date-fns はありますか
    P->>R: （キャッシュがなければ）取りに行く
    P-->>G: date-fns の本体
    G-->>npm: date-fns の本体
```

`@starter` で始まる社内パッケージは `npm-hosted` から、それ以外は窓口の `npm-group` から取得します。

## ステップ2: スコープごとに取得先を決める

`work/my-app/.npmrc` の最後に、次の 2 行を追加して保存してください。

```ini
# npm がパッケージを取りに行く場所（レジストリ）を、社内の Nexus の npm-group に切り替える
# 末尾の / は省略しない
registry=http://localhost:8081/repository/npm-group/

# @starter で始まる社内パッケージは、社内パッケージの置き場（npm-hosted）からだけ取得する
@starter:registry=http://localhost:8081/repository/npm-hosted/
```

設定が反映されたかを確かめます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認（末尾が work/my-app であること）
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# @starter スコープの取得先を表示
npm config get @starter:registry
# => http://localhost:8081/repository/npm-hosted/
```

**Why**: 第8章で `npm-hosted` を `npm-group` に加えたので、実はこの設定がなくても `@starter/validators` は取得できます。それでも書いておくのは、社内パッケージを **社外から取ってしまう事故** を防ぐためです。

たとえば、誰かが npm レジストリに `@starter/validators` という名前で、もっと大きなバージョン番号のパッケージを公開したとします。窓口の `npm-group` だけを見ていると、`npm-proxy` 経由でそちらを取ってしまうおそれがあります。この攻撃を **依存関係かく乱（dependency confusion）** と呼びます。スコープの取得先を `npm-hosted` に限っておけば、`@starter` のパッケージが社外から入ることはありません。

- スコープとレジストリ: <https://docs.npmjs.com/cli/using-npm/scope>

## ステップ3: 社内パッケージをインストールする

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 社内パッケージをインストールする
npm install @starter/validators

# インストールされたパッケージを表示
npm ls
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => ├── @starter/validators@1.0.1
# => ├── date-fns@4.4.0
# => └── vite@8.3.8
```

入ったのは `1.0.1` です。`1.1.0-beta.0` のほうが新しいのに入らなかったのは、`npm install` が dist-tag の `latest`（第8章）を選ぶからです。

`package.json` と lock ファイルも確かめます。

```bash
# package.json の dependencies を表示
grep -A3 '"dependencies"' package.json
# =>   "dependencies": {
# =>     "@starter/validators": "^1.0.1",
# =>     "date-fns": "^4.0.0"
# =>   }

# lock ファイルに記録された取得元を表示
grep -A2 '"node_modules/@starter/validators"' package-lock.json
# =>     "node_modules/@starter/validators": {
# =>       "version": "1.0.1",
# =>       "resolved": "http://localhost:8081/repository/npm-hosted/@starter/validators/-/validators-1.0.1.tgz",
```

lock ファイルには `npm-hosted` の URL が記録されています。

## ステップ4: my-app で関数を使う

入力欄を加えた画面と、`@starter/validators` を使う `main.js` を、教材からコピーします。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 入力欄のある画面と、社内パッケージを使う main.js で上書きする
cp ../../materials/09-reuse-module/index.html ../../materials/09-reuse-module/main.js .

# 開発サーバーを起動
npm run dev
```

`main.js` の先頭では、npm レジストリの date-fns と、社内の `@starter/validators` を同じ書き方で読み込んでいます。

```js
import { format } from 'date-fns';
import { isPostalCode, isPhoneNumber } from '@starter/validators';
```

ブラウザでポート 5173 を開き、入力欄に次の値を入れて、右側の表示を確かめてください。

| 入力欄 | 入力する値 | 表示 |
| :--- | :--- | :--- |
| 郵便番号 | `123-4567` | OK |
| 郵便番号 | `1234567` | NG |
| 電話番号 | `090-1234-5678` | OK |
| 電話番号 | `12-3456` | NG |

確認できたら、Ctrl + C で開発サーバーを止めます。

ハイフンのない `1234567` は、`1.0.1` では NG になります。第8章で、この点を改良した `1.1.0-beta.0` を作りました。次のステップで、これを正式な `1.1.0` として公開します。

## ステップ5: パッケージ側で 1.1.0 を公開する

ここからは、パッケージを作る人の立場です。お試し版で問題がなかったので、正式版として公開します。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認（末尾が work/validators であること）
pwd
# => /workspaces/starter-js-build-tools/work/validators

# プレリリース版から正式版にする（1.1.0-beta.0 → 1.1.0）
npm version minor
# => v1.1.0

# ビルドして公開する（正式版なので --tag は不要）
npm run build
npm publish
# => + @starter/validators@1.1.0

# dist-tag を確認する（latest が 1.1.0 に変わる）
npm dist-tag ls @starter/validators
# => beta: 1.1.0-beta.0
# => latest: 1.1.0
```

プレリリース版の `1.1.0-beta.0` から `npm version minor` を実行すると、`1.1.0` になります。`-beta.0` が外れて、正式版になったということです。

## ステップ6: 使う側で更新を取り込む

ふたたび、使う人の立場に戻ります。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認（末尾が work/my-app であること）
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 新しいバージョンがあるパッケージを表示
npm outdated
# => Package              Current  Wanted  Latest  Location                          Depended by
# => @starter/validators    1.0.1   1.1.0   1.1.0  node_modules/@starter/validators  my-app

# package.json の範囲（^1.0.1）の中で、最新版に更新する
npm update

# インストールされたバージョンを確認
npm ls @starter/validators
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => └── @starter/validators@1.1.0

# 開発サーバーを起動
npm run dev
```

ブラウザで、郵便番号の欄に `1234567` を入力してください。今度は **OK** と表示されます。my-app のコードは 1 行も変えていません。パッケージを更新しただけで、改良が届きました。

**Why**: `^1.0.1` は「MINOR の更新まで受け入れる」という意味でした（第5章）。`1.1.0` は機能を追加しただけで、今までの使い方はそのまま使えます。だから `npm update` で安全に取り込めます。パッケージを作る人が semver のルールを守ることで、使う人は安心して更新できるのです。

⚠️ **よくある失敗**: 開発サーバーを起動したまま `npm update` すると、画面が古いバージョンのまま変わらないことがあります。Vite が、依存パッケージを変換した結果を保存して使い回しているからです。依存パッケージを更新したら、開発サーバーを止めて起動し直してください。

🔍 **確認・実験してみよう**: `npm install @starter/validators@beta` を実行すると、どのバージョンが入るでしょうか。`package.json` の書き方がどう変わるかも予想してから確かめましょう。確認できたら、`npm install @starter/validators@latest` で正式版に戻します。このとき `package.json` の範囲は `^1.1.0` に変わります。完成形（`^1.0.1`）と違うのはこの点だけなので、気にしなくてかまいません。

## ステップ7: キャッシュを消して、Nexus だけから再現できるか確かめる

最後に、新しいメンバーが my-app を clone した場面を再現します。パソコンの中のキャッシュと `node_modules/` をすべて消し、Nexus から取得し直します。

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
# => added 17 packages in 8s

# ビルドして、本番用のファイルで確認する
npm run build
npm run preview
```

ポート 4173 をブラウザで開き、ステップ6と同じように `1234567` が OK になることを確かめます。

**Why**: `package.json`・`package-lock.json`・`.npmrc` の 3 つがあれば、誰でも同じ環境を作れます。社内パッケージも、npm レジストリのパッケージも、すべて社内の Nexus から届きます。

## 動作確認

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 3 つのパッケージが入っていること
npm ls
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => ├── @starter/validators@1.1.0
# => ├── date-fns@4.4.0
# => └── vite@8.3.8

# 新しいバージョンがないこと（何も表示されない）
npm outdated
```

完成形は `answer/09-reuse-module/` の `my-app/` と `validators/` にあります。

## Java / Maven との対比

| JavaScript（npm） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `npm install @starter/validators` | `pom.xml` に `<dependency>` を書く | npm はコマンドで `package.json` を書き換える |
| `@starter:registry=` | `<repository>` と `<mirrorOf>` の組み合わせ | npm はスコープ単位で取得先を変えられる |
| `npm outdated` → `npm update` | `versions:display-dependency-updates` → `<version>` を書き換える | npm は範囲の中なら `package.json` を書き換えずに更新できる |
| `latest` / `beta` の dist-tag | `RELEASE` / `SNAPSHOT` | npm は名札を自由に作れる |

## もっと良くしてみよう

### 理解確認

1. `npm install @starter/validators` で、`1.1.0-beta.0` ではなく `1.0.1` が入ったのはなぜですか
2. `npm-group` に `npm-hosted` が含まれているのに、`@starter:registry` を `npm-hosted` にしたのはなぜですか
3. my-app のコードを変えずに、`1234567` が OK になったのはなぜですか

### 発展改善クイズ

1. `@starter/validators` を使うプロジェクトが 10 個あるとします。パッケージを更新したことを、それぞれのプロジェクトにどう知らせ、どう取り込んでもらうとよいでしょうか
2. もし `isPostalCode` の使い方を変える（たとえば、引数を 2 つにする）とします。バージョンをどう上げるべきでしょうか。使う側の `^1.0.1` の指定には、どんな影響がありますか

---

| [← 第8章: Nexus へ公開する](./08-nexus-publish.md) | [全章目次](./README.md) | [第10章: validators を TypeScript で書き直す →](./10-typescript-module.md) |
| - | :-: | --: |
