# 第5章: 依存パッケージを管理する

## この章のゴール

外部のパッケージを my-app へ追加して、ビルドに含める方法を身につけます。バージョン番号の読み方（セマンティックバージョニング）と `package-lock.json` の役割を理解し、`npm ci` で同じ環境を再現できるようになります。

## Why: なぜこれを学ぶのか

チームで開発していると、「自分の環境では動くのに、他の人の環境では動かない」という問題がよく起きます。原因の多くは、**人によってインストールされたパッケージのバージョンが違う** ことです。

この章では、その問題をわざと起こしてから、`package-lock.json` と `npm ci` で解決します。CI（変更のたびに自動でビルドやテストを行う仕組み）や、新しいメンバーの環境づくりでも、この知識をそのまま使います。

## 前提

- [第4章](./04-vite-build.md) を終えていること
- `work/my-app/` が `answer/04-vite-build/my-app/` と同じ状態であること

## ステップ1: 外部のパッケージをインストールする

第2章で使った date-fns を、my-app に追加します。この章では、わざと少し古い `4.0.0` を指定してインストールします。半年前からこのプロジェクトに参加している先輩が、当時インストールした状態を再現するためです。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# バージョンを指定してインストール（@ の後ろがバージョン）
npm install date-fns@4.0.0
# => added 1 package, and audited 17 packages in 7s

# インストールされたパッケージを表示
npm ls
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => ├── date-fns@4.0.0
# => └── vite@8.3.8
```

`package.json` に `dependencies` という項目が増えました。

```json
  "devDependencies": {
    "vite": "^8.3.8"
  },
  "dependencies": {
    "date-fns": "^4.0.0"
  }
```

| 項目 | 入れ方 | 意味 | my-app の例 |
| :--- | :--- | :--- | :--- |
| `dependencies` | `npm install パッケージ名` | 完成したアプリの中で使うパッケージ | date-fns（画面で日付を作るのに使う） |
| `devDependencies` | `npm install -D パッケージ名` | 開発やビルドのときだけ使うパッケージ | Vite（ビルドするのに使う。公開するファイルには入らない） |

**Why**: この 2 つを分けておくと、「このパッケージは完成品に含まれるのか」がひと目でわかります。第7章で作るモジュールのように、他の人に使ってもらうパッケージでは、この区別がとくに重要になります。

## ステップ2: パッケージを使ってビルドする

date-fns を使う `main.js` を教材からコピーし、今日の日付を表示します。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# date-fns を使う main.js で上書きする
cp ../../materials/05-dependencies/main.js .

# 開発サーバーで確認（ブラウザに「今日は 2026-11-22 です。」のように表示される）
npm run dev
```

画面を確認したら Ctrl + C で止めて、ビルドします。

```bash
# 本番用のファイルを作る
npm run build
# => ✓ 309 modules transformed.
# => dist/index.html                  0.59 kB │ gzip: 0.41 kB
# => dist/assets/index-xlTCzJZZ.css   0.05 kB │ gzip: 0.07 kB
# => dist/assets/index-CxweQt5o.js   20.27 kB │ gzip: 5.95 kB
```

第2章の試し用のフォルダと比べてみましょう。

| | 第2章（ビルドなし） | 第5章（Vite でビルド） |
| :--- | :--- | :--- |
| `import` の書き方 | パスを手で書く必要があった | `'date-fns'` のままでよい |
| ブラウザが取りに行く JavaScript | 38 個（main.js と date-fns の 37 個） | 1 個 |
| 公開するファイル | `node_modules/` ごと（5,000 個以上） | `dist/` の 3 個だけ |

Vite は date-fns の中から、`format` を動かすのに必要な部分だけを取り出して、1 つのファイルにまとめました。使っていない部分を取り除く仕組みを **ツリーシェイキング** と呼びます。

## ステップ3: バージョン番号の読み方を知る

npm のパッケージのバージョンは、**セマンティックバージョニング（semver）** というルールで付けられています。

```text
   4  .  0  .  0
   │     │     └─ PATCH（パッチ）: バグを直した。使い方は変わらない
   │     └─────── MINOR（マイナー）: 機能を追加した。今までの使い方もそのまま使える
   └───────────── MAJOR（メジャー）: 使い方が変わった。今までのコードが動かないことがある
```

`package.json` の `"^4.0.0"` の先頭にある `^` は、「どこまで新しいバージョンを受け入れてよいか」を表します。

| 書き方 | 受け入れる範囲 | 例: `4.0.0` のときに入りうるもの |
| :--- | :--- | :--- |
| `"4.0.0"` | そのバージョンだけ | `4.0.0` だけ |
| `"~4.0.0"` | PATCH の更新まで | `4.0.1`、`4.0.9` など（`4.1.0` は入らない） |
| `"^4.0.0"` | MINOR の更新まで（npm の既定） | `4.1.0`、`4.4.0` など（`5.0.0` は入らない） |

npm で `npm install` すると、既定で `^` が付きます。「使い方が変わらない範囲なら、新しいものを使ってよい」という考え方です。

いまのプロジェクトの状態を確かめましょう。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 新しいバージョンがあるパッケージを表示
npm outdated
# => Package   Current  Wanted  Latest  Location               Depended by
# => date-fns    4.0.0   4.4.0   4.4.0  node_modules/date-fns  my-app
```

| 列 | 意味 |
| :--- | :--- |
| `Current` | いまインストールされているバージョン |
| `Wanted` | `package.json` の範囲（`^4.0.0`）の中で一番新しいバージョン |
| `Latest` | レジストリで「最新」とされているバージョン |

数字は執筆時点のものです。date-fns の新しいバージョンが出ていれば、`Wanted` と `Latest` はもっと大きな数字になります。

- semver の仕様（日本語）: <https://semver.org/lang/ja/>
- npm の semver 計算機: <https://semver.npmjs.com/>

## ステップ4: package-lock.json を消すと何が起きるか

`package.json` には `^4.0.0` としか書かれていません。それでも、先輩の環境には `4.0.0` が入っています。実際に入ったバージョンは `package-lock.json` に記録されているからです。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# lock ファイルに記録された date-fns の情報を表示
grep -A2 '"node_modules/date-fns"' package-lock.json
# =>     "node_modules/date-fns": {
# =>       "version": "4.0.0",
# =>       "resolved": "https://registry.npmjs.org/date-fns/-/date-fns-4.0.0.tgz",
```

ここで、新しいメンバーが lock ファイルを使わずに環境を作った場面を再現します。lock ファイルの名前を変えて退避し、`node_modules/` を消してからインストールします。

```bash
# lock ファイルを退避する（後で元に戻す）
mv package-lock.json package-lock.json.bak

# ダウンロードしたパッケージを消す
rm -rf node_modules

# package.json だけを頼りにインストールする
npm install

# 入ったバージョンを確認
npm ls date-fns
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => └── date-fns@4.4.0
```

先輩の環境は `4.0.0`、新しいメンバーの環境は `4.4.0` になりました。同じ `package.json` なのに、入ったバージョンが違います。

**Why**: lock ファイルがないと、npm は `^4.0.0` の範囲の中で、その日の最新版を選びます。インストールした日によって、入るバージョンが変わってしまうのです。MINOR の更新は「今までの使い方で動く」はずですが、実際には小さな違いで動きが変わることもあります。「自分の環境では動く」問題は、こうして起きます。

⚠️ **よくある失敗**: lock ファイルの差分が大きくて読みにくいため、「コミットしなくてよいもの」だと考えたくなります。しかし、lock ファイルは環境をそろえるための大事な記録です。`package.json` と一緒に必ずコミットします。

## ステップ5: npm ci で同じ環境を再現する

退避しておいた lock ファイルを戻し、`npm ci` でインストールし直します。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# 退避しておいた lock ファイルを元に戻す（npm install が作り直したファイルを上書きする）
mv package-lock.json.bak package-lock.json

# lock ファイルのとおりにインストールする
npm ci

# 入ったバージョンを確認
npm ls date-fns
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => └── date-fns@4.0.0
```

先輩と同じ `4.0.0` に戻りました。`npm ci` は、`node_modules/` を一度すべて消してから、lock ファイルの記録どおりにインストールします。

もし `package.json` と lock ファイルの内容が食い違っていると、`npm ci` は何もインストールせずにエラーで止まります。

```text
npm error `npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with `npm install` before continuing.
```

| コマンド | lock ファイルの扱い | 使う場面 |
| :--- | :--- | :--- |
| `npm install` | 必要に応じて書き換える | パッケージを追加・更新するとき |
| `npm ci` | 読むだけ。書き換えない | 環境を作り直すとき、CI、新しいメンバーの環境づくり |

💼 **現場Tip**: CI の設定ファイルでは、ほぼ必ず `npm ci` を使います。lock ファイルのとおりにインストールするため、誰がいつ実行しても同じ結果になるからです。

- `npm ci`: <https://docs.npmjs.com/cli/commands/npm-ci>
- `package-lock.json`: <https://docs.npmjs.com/cli/configuring-npm/package-lock-json>

## ステップ6: 意図してバージョンを上げる

バージョンを上げることは、悪いことではありません。大事なのは、**チームで決めて、意図して上げる** ことです。`npm update` で、範囲の中の最新版に上げます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# package.json の範囲の中で、最新版に更新する
npm update

# 入ったバージョンを確認
npm ls date-fns
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => └── date-fns@4.4.0

# 新しいバージョンがあるパッケージを表示（何も表示されなければ最新）
npm outdated

# 更新した状態でビルドできるか確認
npm run build
```

`npm update` は `package-lock.json` を書き換えます。`package.json` の `"^4.0.0"` は書き換えません。範囲の中で更新しただけだからです。

更新した lock ファイルをコミットすれば、チームの全員が `npm ci` で `4.4.0` の環境をそろえられます。

**Why**: バージョンを上げたら、ビルドして画面を確かめてから lock ファイルをコミットします。lock ファイルは「この組み合わせで動くことを確かめた」という記録でもあるからです。

## 動作確認

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# node_modules を消しても、lock ファイルから同じ環境を復元できること
rm -rf node_modules
npm ci
npm ls
# => my-app@1.0.0 /workspaces/starter-js-build-tools/work/my-app
# => ├── date-fns@4.4.0
# => └── vite@8.3.8

# ビルドが成功し、プレビューで今日の日付が表示されること
npm run build
npm run preview
```

完成形は `answer/05-dependencies/my-app/` にあります。

## Java / Maven との対比

| JavaScript（npm） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `dependencies` | `<scope>compile</scope>` | 完成品で使う依存 |
| `devDependencies` | `<scope>test</scope>` / `<scope>provided</scope>` | 開発のときだけ使う依存 |
| `"^4.0.0"` | `[4.0.0,5.0.0)`（バージョンの範囲指定） | Maven では範囲指定はまれで、固定のバージョンを書くのが普通 |
| `package-lock.json` | （近いものなし） | 間接的に使うパッケージまで含めて、すべてのバージョンを固定する |
| `npm ci` | `mvn dependency:go-offline` など | lock ファイルに完全に従ってインストールする |
| `npm outdated` | `mvn versions:display-dependency-updates` | 新しいバージョンがあるかを確かめる |

## もっと良くしてみよう

### 理解確認

1. Vite が `devDependencies`、date-fns が `dependencies` に入っているのはなぜですか
2. `"^4.0.0"` と書かれているとき、`4.4.0` と `5.0.0` はそれぞれ入りますか
3. lock ファイルを消して `npm install` したとき、入るバージョンが変わったのはなぜですか

### 発展改善クイズ

1. `npm outdated` で新しいバージョンを見つけても、すぐに上げてよいとは限りません。安全に上げるには、どんな手順を踏むとよいでしょうか
2. いまの my-app は、npm レジストリ（インターネット上の公開の置き場）から直接パッケージをダウンロードしています。会社のネットワークがインターネットにつながっていないとしたら、どんな問題が起きるでしょうか

---

| [← 第4章: Vite で開発・ビルドする](./04-vite-build.md) | [全章目次](./README.md) | [第6章: Nexus を経由してパッケージを取得する →](./06-nexus-proxy.md) |
| - | :-: | --: |
