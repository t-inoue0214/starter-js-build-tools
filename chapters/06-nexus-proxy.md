# 第6章: Nexus を経由してパッケージを取得する

## この章のゴール

npm がパッケージを取りに行く先を、社内リポジトリの Sonatype Nexus に切り替えます。Nexus の proxy リポジトリを経由してインストールできることを、自分の目で確かめられるようになります。

## Why: なぜこれを学ぶのか

ここまでの my-app は、インターネット上の npm レジストリ（registry.npmjs.org）から直接パッケージをダウンロードしていました。会社の開発では、この方法を禁止していることがよくあります。

| 困ること | 理由 |
| :--- | :--- |
| インターネットにつながらない | セキュリティのため、開発用のネットワークが社外と切り離されている |
| 何を使っているか把握できない | 社員が好きなパッケージを直接ダウンロードすると、危険なパッケージが紛れ込んでも気づけない |
| ダウンロードが遅い・止まる | 全員が毎回インターネットから取得すると時間がかかる。npm レジストリが止まると開発も止まる |

そこで、会社の中に **社内リポジトリ** を置きます。開発者の npm は社内リポジトリだけにつなぎ、社内リポジトリが代わりに npm レジストリから取ってきて保存（キャッシュ）します。この講座では、社内リポジトリとして **Sonatype Nexus Repository**（以下 Nexus）を使います。

## 前提

- [第5章](./05-dependencies.md) を終えていること
- `work/my-app/` が `answer/05-dependencies/my-app/` と同じ状態であること
- Nexus は、Codespaces の起動時に自動で起動しています（初回は起動に数分かかります）

## ステップ1: Nexus の 3 種類の npm リポジトリを知る

Nexus には、npm のパッケージを扱うリポジトリが 3 種類あります。

| 種類 | この講座での名前 | 役割 | 使う章 |
| :--- | :--- | :--- | :--- |
| proxy | `npm-proxy` | npm レジストリのパッケージを取ってきて、キャッシュする | 第6章 |
| hosted | `npm-hosted` | 社内で作ったパッケージを置く | 第8章 |
| group | `npm-group` | 複数のリポジトリをまとめて、1 つの URL で見せる窓口 | 第6章・第9章 |

この章では、`npm-proxy` と `npm-group` を作ります。my-app の npm は窓口の `npm-group` だけを見て、`npm-group` が `npm-proxy` に問い合わせます。

```mermaid
sequenceDiagram
    participant npm as npm（my-app）
    participant G as Nexus<br>npm-group
    participant P as Nexus<br>npm-proxy
    participant R as npm レジストリ<br>registry.npmjs.org
    npm->>G: date-fns をください
    G->>P: date-fns はありますか
    alt npm-proxy にまだない（1 回目）
        P->>R: date-fns をください
        R-->>P: date-fns の本体
        P->>P: キャッシュとして保存
    else すでにキャッシュがある（2 回目以降）
        P->>P: 保存してあるものを使う
    end
    P-->>G: date-fns の本体
    G-->>npm: date-fns の本体
```

**Why**: 窓口を 1 つにしておくと、後から社内のパッケージ（`npm-hosted`）を加えても、npm 側の設定を変えずに済みます。第9章で、そのことを確かめます。

## ステップ2: Nexus にログインして初期設定をする

まず、Nexus が起動しているかを確かめ、初回ログイン用のパスワードを表示します。

```bash
# リポジトリのルートへ移動
cd /workspaces/starter-js-build-tools

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools

# Nexus のコンテナが動いているか確認（STATUS が Up なら起動している）
docker ps --format '{{.Names}} {{.Status}}'
# => nexus Up 5 minutes

# 初回ログイン用のパスワードを表示
docker exec nexus cat /nexus-data/admin.password
# => xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx（英数字とハイフンの長い文字列）
```

`No such file or directory` と表示された場合は、Nexus がまだ起動の途中です。数分待ってから、もう一度実行してください。

次に、画面下のパネルの「ポート」タブを開き、ポート 8081（Sonatype Nexus）の地球のアイコンをクリックします。Nexus の画面が開いたら、次の手順で初期設定をします。

1. 右上の「Sign in」をクリックし、Username に `admin`、Password に先ほど表示した文字列を入力する
2. 新しいパスワードを 2 回入力する。忘れないようにメモしておく
3. ログインの画面に戻ったときは、新しいパスワードでもう一度ログインする
4. 「Let's Get You Set Up」と表示されたら、「Get Started」をクリックする
5. 初期設定のウィザードが始まる。4 つの画面を順に進める

| 画面 | タイトル | 操作 |
| :--- | :--- | :--- |
| 1 | Welcome to Nexus Repository Community Edition | 「Next」をクリックする |
| 2 | End User License Agreement | 内容を確認し、**I accept the terms and conditions** にチェックを入れて「Next」をクリックする |
| 3 | Configure Anonymous Access | **Enable anonymous access** を選んで「Next」をクリックする（最初は Disable が選ばれているので、必ず切り替える） |
| 4 | Required base telemetry | 一番下までスクロールし、**I understand this requirement and its impact.** にチェックを入れて「Finish」をクリックする |

⚠️ **よくある失敗**: 画面3は、最初から「Disable anonymous access」が選ばれています。そのまま「Next」を押すと匿名アクセスが無効になり、後のステップで npm が `E401` のエラーになります。間違えたときは、左端の一番下の歯車のアイコンから「Settings」を開きます。「Security」の「Anonymous」を開き、「Allow anonymous users to access the server」にチェックを入れて保存します。

**Why（匿名アクセス）**: 匿名アクセスを有効にすると、ログインしていない人でもパッケージをダウンロードできます。この講座では、取得は誰でもでき、公開（第8章）はログインした人だけができる、という社内でよくある形にします。匿名アクセスを無効にしたまま npm で取得しようとすると、`E401 Unable to authenticate` というエラーになります。

**Why（利用許諾契約）**: Nexus の Community Edition は、利用許諾契約に同意するまで、パッケージのダウンロードを拒否します。同意していないと、npm のインストールが `403` のエラーで止まります。

**Why（テレメトリ）**: Community Edition は、1 日に 1 回、利用状況のデータを Sonatype 社へ送ります。これを止めることはできません。30 日続けて送れないと、Nexus は読み取り専用になり、パッケージを公開できなくなります。Codespaces はインターネットにつながっているので、この講座では問題になりません。会社で導入するときは、送信を許可するかどうかを社内のルールと照らし合わせて確認します。

## ステップ3: 取得先を Nexus に切り替える（まだ動かない）

先に、my-app の npm が Nexus を見るように設定します。プロジェクトのフォルダに `.npmrc` というファイルを置くと、そのプロジェクトの npm の設定を変えられます。

VS Code で `work/my-app/` に `.npmrc` という名前のファイルを作り、次の内容を書いて保存してください。

```ini
# npm がパッケージを取りに行く場所（レジストリ）を、社内の Nexus の npm-group に切り替える
# 末尾の / は省略しない
registry=http://localhost:8081/repository/npm-group/
```

設定が反映されたかを確かめます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# npm が使っているレジストリを表示（第1章では registry.npmjs.org だった）
npm config get registry
# => http://localhost:8081/repository/npm-group/

# Nexus 経由で date-fns の最新バージョンを調べる
npm view date-fns version
```

まだ `npm-group` を作っていないので、次のエラーになります。

```text
npm error code E404
npm error 404 Repository not found - GET http://localhost:8081/repository/npm-group/date-fns
```

`Repository not found` は「`npm-group` というリポジトリが見つからない」という意味です。npm が Nexus に問い合わせていることは、URL からわかります。

⚠️ **よくある失敗**: URL の末尾の `/` を省略したり、リポジトリ名を打ち間違えたりすると、このエラーになります。エラーメッセージの URL と、Nexus の画面に表示されるリポジトリの URL を見比べてください。

## ステップ4: npm-proxy と npm-group を作る

Nexus の画面で、リポジトリを 2 つ作ります。

### リポジトリの一覧を開く

1. 画面の左端に並ぶアイコンのうち、一番下の歯車のアイコンをクリックする
2. 「Settings」の画面が開く。「Repository」の「Repositories」の右にある「View」をクリックする
3. リポジトリの一覧が開く。最初は Maven と NuGet のリポジトリだけが並んでいる

リポジトリは、右上の「Create Repository」から、次の 3 つの画面を順に進めて作ります。

| 画面 | タイトル | 操作 |
| :--- | :--- | :--- |
| 1 | Select Format | 並んでいる形式の中から「npm」を選ぶ |
| 2 | Select Type | 「Proxy」「Hosted」「Group」の中から、作る種類を選ぶ |
| 3 | Configure | Name などを入力し、右上の「Create Repository」をクリックする |

### npm-proxy（npm レジストリのキャッシュ）を作る

1. 「Create Repository」をクリックし、Select Format で「npm」、Select Type で「Proxy」を選ぶ
2. Name に `npm-proxy` を入力する
3. 下へスクロールし、「Proxy」の欄の **Remote Storage**（最初は `https://` と薄く表示されている入力欄）に `https://registry.npmjs.org` を入力する
4. ほかの項目はそのままにして、右上の「Create Repository」をクリックする

### npm-group（窓口）を作る

1. もう一度「Create Repository」をクリックし、Select Format で「npm」、Select Type で「Group」を選ぶ
2. Name に `npm-group` を入力する
3. 下へスクロールし、「Group」の欄の **Member Repositories** で、`npm-proxy` を選んで加える
4. 右上の「Create Repository」をクリックする

リポジトリの一覧に `npm-proxy` と `npm-group` が並べば完了です。

⚠️ **よくある失敗**: このステップを飛ばすと、第8章で `npm-hosted` の追加先となる `npm-group` が見つかりません。第8章へ進む前に、一覧に 2 つとも並んでいることを確かめてください。

もう一度、Nexus 経由で調べてみます。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# Nexus 経由で date-fns の最新バージョンを調べる
npm view date-fns version
# => 4.4.0
```

今度は表示されました。npm は Nexus に問い合わせ、Nexus が npm レジストリから情報を取ってきて答えています。

⚠️ **よくある失敗**: `E401 Unable to authenticate` と表示されたときは、Nexus の匿名アクセスが無効になっています。ステップ2の「よくある失敗」の方法で有効にしてください。

⚠️ **よくある誤解**: Nexus のコンテナの名前が `nexus` なので、URL の `localhost` を `nexus` に変えたくなります。しかし、`nexus` という名前は Docker の中でしか通じません。npm からは `getaddrinfo ENOTFOUND nexus` というエラーになります。Nexus のポート 8081 は `localhost` に転送されているので、URL は `http://localhost:8081/...` のままにします。

- Nexus の npm リポジトリ: <https://help.sonatype.com/en/npm-registry.html>

## ステップ5: キャッシュを消して Nexus 経由でインストールする

すでに `node_modules/` にパッケージがあり、npm 自身もダウンロードしたものをキャッシュしています。本当に Nexus から取ってきたかを確かめるため、どちらも消してからインストールします。

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# npm がパソコンの中に保存しているキャッシュを消す
npm cache clean --force
# => npm warn using --force Recommended protections disabled.

# ダウンロードしたパッケージを消す
rm -rf node_modules

# どこからダウンロードしたかを表示しながら、lock ファイルのとおりにインストールする
npm ci --loglevel http
```

`--loglevel http` を付けると、npm がどの URL にアクセスしたかが表示されます。

```text
npm http fetch GET 200 http://localhost:8081/repository/npm-group/postcss/-/postcss-8.5.33.tgz 1616ms (cache miss)
npm http fetch GET 200 http://localhost:8081/repository/npm-group/tinyglobby/-/tinyglobby-0.2.17.tgz 1632ms (cache miss)
（以下省略）
```

すべて `localhost:8081`（Nexus）から取得しています。ビルドできることも確かめましょう。

```bash
# Nexus から取得したパッケージでビルドする
npm run build
# => ✓ built in 281ms
```

最後に、Nexus の画面で、上部の立方体のアイコン（Browse）→「npm-proxy」を開きます。`date-fns` や `vite` など、いまダウンロードしたパッケージが保存されています。

**Why**: 一度 Nexus へキャッシュされたパッケージは、次からは npm レジストリへ問い合わせずに返せます。社内の全員が同じものを取得するので、何が使われているかも Nexus を見れば把握できます。

## ステップ6: lock ファイルに書かれた URL を確かめる

ここで、`package-lock.json` を見てみましょう。

```bash
# lock ファイルに記録された date-fns の取得元を表示
grep -A2 '"node_modules/date-fns"' package-lock.json
# =>     "node_modules/date-fns": {
# =>       "version": "4.4.0",
# =>       "resolved": "https://registry.npmjs.org/date-fns/-/date-fns-4.4.0.tgz",
```

lock ファイルには、`registry.npmjs.org` の URL が書かれたままです。それでも、ステップ5では Nexus から取得していました。

npm には、lock ファイルの `registry.npmjs.org` の部分を、`.npmrc` で設定したレジストリに読み替える仕組みがあります（設定名は `replace-registry-host`）。そのため、第5章までに作った lock ファイルを、そのまま社内でも使えます。

一方、Nexus を設定した状態で新しく `npm install` すると、lock ファイルには `localhost:8081` の URL が書かれます。第7章で、そのことを確かめます。

- `.npmrc` の書き方: <https://docs.npmjs.com/cli/configuring-npm/npmrc>
- `replace-registry-host`: <https://docs.npmjs.com/cli/using-npm/config#replace-registry-host>

💼 **現場Tip**: 社内の Nexus の URL は、プロジェクトの `.npmrc` に書いてコミットするのが一般的です。誰が clone しても、同じ社内リポジトリからパッケージを取得できるからです。ただし、パスワードやトークンなどの認証情報は、プロジェクトの `.npmrc` に書いてはいけません。第8章でくわしく学びます。

## 動作確認

```bash
# プロジェクトのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/my-app

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/my-app

# レジストリが Nexus になっていること
npm config get registry
# => http://localhost:8081/repository/npm-group/

# キャッシュと node_modules を消しても、Nexus から取得してビルドできること
npm cache clean --force
rm -rf node_modules
npm ci
npm run build
```

完成形は `answer/06-nexus-proxy/my-app/` にあります。

## Java / Maven との対比

| JavaScript（npm） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `.npmrc` の `registry=` | `settings.xml` の `<mirror>` | npm はプロジェクトの `.npmrc` に書ける。Maven は通常 `~/.m2/settings.xml` に書く |
| `npm-proxy` | `maven-central`（proxy） | どちらも公開リポジトリのキャッシュ |
| `npm-group` | `maven-public`（group） | どちらも複数のリポジトリをまとめる窓口 |
| `npm cache clean --force` | `~/.m2/repository` を消す | npm のキャッシュは `~/.npm/` にある |

## もっと良くしてみよう

### 理解確認

1. npm の取得先を、直接 `npm-proxy` ではなく `npm-group` にしたのはなぜですか
2. `npm ci` の前に `npm cache clean --force` と `rm -rf node_modules` を実行したのはなぜですか
3. lock ファイルに `registry.npmjs.org` と書かれているのに、Nexus から取得できたのはなぜですか

### 発展改善クイズ

1. いまの設定では、Nexus の `npm-proxy` は npm レジストリのどんなパッケージでも取ってきます。危険なパッケージを社内へ入れないために、どんな仕組みがあるとよいでしょうか
2. 匿名アクセスを有効にしたので、Nexus にログインしなくてもパッケージを取得できます。社内の利用者を限りたい場合は、どんな設定にするとよいでしょうか

---

| [← 第5章: 依存パッケージを管理する](./05-dependencies.md) | [全章目次](./README.md) | [第7章: 小さなモジュールを作る →](./07-create-module.md) |
| - | :-: | --: |
