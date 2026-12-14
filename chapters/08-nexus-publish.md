# 第8章: Nexus へ公開する

## この章のゴール

第7章で作った `@starter/validators` を、社内の Nexus に公開（publish）できるようになります。バージョンを上げて再公開する方法と、お試し版（プレリリース版）を公開する方法も身につけます。

## Why: なぜこれを学ぶのか

第7章で作ったパッケージは、まだあなたのフォルダの中にしかありません。他のプロジェクトや他のメンバーにも使ってもらうには、みんなが取りに行ける場所へ置く必要があります。

公開の場所として npm レジストリ（registry.npmjs.org）を使うと、世界中の誰でもダウンロードできてしまいます。社内向けのパッケージは、社内の Nexus に公開します。

公開には、取得にはなかった心配ごとがあります。「誰が公開してよいのか」「一度公開したものを書き換えてよいのか」です。この章では、認証の仕組みとバージョンの付け方で、この 2 つに答えます。

## 前提

- [第7章](./07-create-module.md) を終えていること
- `work/validators/` が `answer/07-create-module/validators/` と同じ状態であること
- 第6章で設定した Nexus の admin のパスワードがわかること
- 第6章で作った `npm-proxy` と `npm-group` が、Nexus のリポジトリの一覧にあること

## ステップ1: 公開の流れを知る

```mermaid
sequenceDiagram
    participant Dev as 開発者（npm）
    participant H as Nexus<br>npm-hosted
    participant G as Nexus<br>npm-group
    Dev->>H: npm login（ユーザー名とパスワード）
    H-->>Dev: トークン（ログインの証明）
    Note over Dev: トークンを ~/.npmrc に保存
    Dev->>H: npm publish（トークンと .tgz）
    H->>H: 同じバージョンがないか確認して保存
    H-->>Dev: 公開完了
    Note over G: npm-group の窓口からも<br>見えるようになる（第9章）
```

この章では、Nexus 側で次の 4 つを準備してから公開します。

| 準備するもの | 理由 |
| :--- | :--- |
| `npm-hosted` リポジトリ | 社内で作ったパッケージの置き場 |
| `npm-group` への追加 | 取得する側が、窓口の 1 つの URL のまま社内パッケージも取れるようにする |
| npm Bearer Token Realm | npm のログイン（トークン）を Nexus が受け付けるようにする |
| 公開用のユーザー | admin ではなく、公開だけができるユーザーで公開する |

## ステップ2: npm-hosted を作り、npm-group に加える

Nexus の画面に admin でログインし、第6章と同じように、左端の一番下の歯車のアイコン →「Repositories」の「View」でリポジトリの一覧を開きます。

### npm-hosted を作る

1. 右上の「Create Repository」をクリックし、Select Format で「npm」、Select Type で「Hosted」を選ぶ
2. Name に `npm-hosted` を入力する
3. 下へスクロールし、「Hosted」の欄の Deployment Policy が **Disable redeploy** になっていることを確かめる
4. 右上の「Create Repository」をクリックする

**Why（Disable redeploy）**: 「同じバージョンの上書きを禁止する」という設定です。一度公開した `1.0.0` の中身が後から変わると、使う側は、いつインストールしたかによって違うものを使うことになります。第5章の lock ファイルで固定したバージョンも、意味がなくなってしまいます。

### npm-group に加える

1. リポジトリの一覧で `npm-group` をクリックする（一覧にないときは、第6章のステップ4で作る）
2. 「Group」の欄の **Member Repositories** で、`npm-hosted` を選んで加える
3. `npm-hosted` の「Move up」で、`npm-hosted` が `npm-proxy` より **上** になるように並べ替える
4. 右上の「Save Changes」をクリックする

**Why（並び順）**: npm-group は、Members の上から順にパッケージを探します。社内のパッケージを先に探すことで、外部の同じ名前のパッケージと取り違えにくくなります。

## ステップ3: npm Bearer Token Realm を有効にする

1. 左端の一番下の歯車のアイコン →「Settings」の「Security」の「Realms」を開く
2. 「Available」にある **npm Bearer Token Realm** を「Active」へ移す
3. 「Save」をクリックする

**Why**: npm は、ログインすると **トークン**（ログインしたことを証明する長い文字列）を受け取り、以降はそれを使って公開します。Nexus がこのトークンを受け付けるには、この Realm（認証の方式）を有効にする必要があります。有効にしないと、`npm login` が失敗します。

## ステップ4: 公開用のユーザーを作る

admin は、Nexus のすべての設定を変えられる強いユーザーです。毎日のパッケージの公開に admin を使うと、パスワードが漏れたときの被害が大きくなります。公開だけができるユーザーを作りましょう。

### 公開だけができるロールを作る

1. 「Settings」の「Security」の「Roles」を開き、「Create Role」をクリックする
2. 種類（Type）は「Nexus role」を選ぶ
3. Role ID と Role Name に `npm-publisher` を入力する
4. Privileges（権限）で `nx-repository-view-npm-npm-hosted-*` を検索して追加する
5. 「Save」をクリックする

`nx-repository-view-npm-npm-hosted-*` は、「npm の `npm-hosted` リポジトリに対して、読む・追加するなどのすべての操作ができる」という権限です。

### ユーザーを作る

1. 「Settings」の「Security」の「Users」を開き、「Create User」をクリックする
2. 次のように入力する

    | 項目 | 入力する値 |
    | :--- | :--- |
    | ID | `developer` |
    | First name / Last name | 好きな名前 |
    | Email | `developer@example.com` |
    | Password | 好きなパスワード（この章の後半で使うのでメモしておく） |
    | Status | Active |
    | Roles | `npm-publisher` を「Granted」へ移す |

3. 保存のボタンをクリックする

- Nexus のロールと権限: <https://help.sonatype.com/en/roles.html>

## ステップ5: 公開先を package.json に書く

npm に「このパッケージはどこに公開するのか」を教えます。`work/validators/package.json` の最後に `publishConfig` を追加して保存してください（直前の `}` の後ろにカンマを付けるのを忘れないでください）。

```json
{
  "name": "@starter/validators",
  "version": "1.0.0",
  "description": "郵便番号や電話番号などの入力チェックをまとめた社内向けパッケージ",
  "type": "module",
  "main": "./dist/validators.js",
  "exports": {
    ".": "./dist/validators.js"
  },
  "files": [
    "dist"
  ],
  "scripts": {
    "build": "vite build"
  },
  "devDependencies": {
    "vite": "^8.3.8"
  },
  "publishConfig": {
    "registry": "http://localhost:8081/repository/npm-hosted/"
  }
}
```

**Why**: `.npmrc` の `registry` は、取得するための窓口（`npm-group`）です。group は複数のリポジトリをまとめて見せるだけなので、公開先には使えません。公開先は `publishConfig.registry` で、`npm-hosted` を直接指定します。

## ステップ6: npm login でログインする

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# 公開先の npm-hosted にログインする
npm login --registry=http://localhost:8081/repository/npm-hosted/
```

Username に `developer`、Password にステップ4で決めたパスワードを入力します。パスワードは、入力しても画面に表示されません。

```text
npm notice Log in on http://localhost:8081/repository/npm-hosted/
Username: developer
Password:
Logged in on http://localhost:8081/repository/npm-hosted/.
```

ログインできたかを確かめます。

```bash
# いまログインしているユーザーを表示
npm whoami --registry=http://localhost:8081/repository/npm-hosted/
# => developer

# ユーザーのホームにある .npmrc の中身を表示（トークンが書き込まれている）
cat ~/.npmrc
# => //localhost:8081/repository/npm-hosted/:_authToken=NpmToken.xxxxxxxx-xxxx-...
```

`npm login` は、受け取ったトークンを **ユーザーのホーム**（`/home/node`）の `~/.npmrc` に書き込みました。プロジェクトの `.npmrc` には書いていません。

⚠️ **よくある失敗（セキュリティ）**: トークンをプロジェクトの `.npmrc` に書き写したくなることがあります。しかし、プロジェクトの `.npmrc` は Git にコミットするファイルです。トークンがリポジトリに入ると、リポジトリを見られる人は誰でも、あなたになりすまして公開できてしまいます。トークンは必ず `~/.npmrc` に置き、コミットしないでください。

```bash
# プロジェクトのファイルに、トークンが入っていないことを確かめる（何も表示されなければよい）
grep -rn _authToken --exclude-dir=node_modules /workspaces/starter-js-build-tools/work
```

うまくログインできない場合は、次を確かめてください。

| エラーの様子 | 確かめること |
| :--- | :--- |
| `401` や `Unable to authenticate` | ユーザー名とパスワード。ステップ3の Realm が Active になっているか |
| `404` | URL の打ち間違い。ステップ2で `npm-hosted` を作ったか |

## ステップ7: npm publish で公開する

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# 公開する前に、最新のソースでビルドする
npm run build

# 公開する
npm publish
```

```text
npm notice 📦  @starter/validators@1.0.0
（中略）
npm notice Publishing to http://localhost:8081/repository/npm-hosted/ with tag latest and default access
+ @starter/validators@1.0.0
```

`+ @starter/validators@1.0.0` と表示されれば、公開できています。Nexus の画面で「Browse」→「npm-hosted」を開くと、`@starter/validators` が表示されます。

npm からも確かめてみましょう。`.npmrc` の窓口（`npm-group`）を通して、公開したパッケージの情報を取得します。

```bash
# 公開したパッケージの情報を、窓口の npm-group から取得する
npm view @starter/validators
```

```text
@starter/validators@1.0.0 | Proprietary | deps: none | versions: 1
郵便番号や電話番号などの入力チェックをまとめた社内向けパッケージ

dist-tags:
latest: 1.0.0
```

`Proprietary` は「ライセンス（使ってよい条件）が書かれていない」という意味です。社内向けのパッケージでは、このままでもかまいません。

## ステップ8: 同じバージョンで再公開すると失敗する

パッケージの説明書（`README.md`）の誤字を直した、という場面を考えます。そのままもう一度公開してみましょう。

```bash
# 同じバージョンのまま、もう一度公開する
npm publish
# => npm error You cannot publish over the previously published versions: 1.0.0.
```

「すでに公開したバージョン `1.0.0` の上には公開できない」というエラーになりました。npm は、公開する前にレジストリへ問い合わせ、同じバージョンがあれば送るのをやめます。もし送ったとしても、ステップ2の Disable redeploy の設定により、Nexus が受け付けません。

**Why**: 公開したバージョンの中身は、二度と変わらないと約束されています。だから使う側は、`1.0.0` を指定すれば、いつでも同じものが手に入ると信頼できます。直したものを公開するときは、必ずバージョンを上げます。

## ステップ9: npm version でバージョンを上げる

`npm version` を使うと、`package.json` のバージョンを semver のルールどおりに上げられます。

| コマンド | 変化の例 | 使う場面（第5章の semver） |
| :--- | :--- | :--- |
| `npm version patch` | `1.0.0` → `1.0.1` | バグや誤字を直した |
| `npm version minor` | `1.0.1` → `1.1.0` | 機能を追加した（今までの使い方も使える） |
| `npm version major` | `1.1.0` → `2.0.0` | 使い方が変わった |

誤字を直しただけなので、PATCH を上げて公開します。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# PATCH を上げる（package.json の version が書き換わる）
npm version patch
# => v1.0.1

# ビルドして公開する
npm run build
npm publish
# => + @starter/validators@1.0.1
```

今度は公開できました。

💼 **現場Tip**: プロジェクトのフォルダが Git リポジトリの一番上にある場合、`npm version` はバージョンを書き換えるだけでなく、コミットとタグ（`v1.0.1`）も自動で作ります。この講座では `work/validators/` がリポジトリの一番上ではないため、バージョンの書き換えだけが行われます。

## ステップ10: お試し版（プレリリース版）を公開する

郵便番号のチェックを改良して、ハイフンのない `1234567` も正しいと判定できるようにしました。機能の追加なので、次は `1.1.0` です。ただし、いきなり全員に使ってもらう前に、一部の人に試してもらいたいとします。

このようなときは、**プレリリース版** として公開します。

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# 改良した郵便番号のチェックで上書きする
cp ../../materials/08-nexus-publish/postal-code.js src/

# 改良した結果を試す（2 行目が true に変わる）
node try.js
# => isPostalCode("123-4567") = true
# => isPostalCode("1234567")  = true
# => isPhoneNumber("090-1234-5678") = true
# => isPhoneNumber("12-3456")       = false

# 次の MINOR のプレリリース版にする（beta という名前を付ける）
npm version preminor --preid beta
# => v1.1.0-beta.0

# ビルドして公開する
npm run build
npm publish
# => npm error You must specify a tag using --tag when publishing a prerelease version.
```

プレリリース版を公開するときは、**dist-tag**（バージョンに付ける名札）を指定する必要があります。

```bash
# beta という dist-tag を付けて公開する
npm publish --tag beta
# => + @starter/validators@1.1.0-beta.0

# dist-tag の一覧を表示する
npm dist-tag ls @starter/validators
# => beta: 1.1.0-beta.0
# => latest: 1.0.1
```

| dist-tag | 指しているバージョン | 意味 |
| :--- | :--- | :--- |
| `latest` | `1.0.1` | ふつうに `npm install` したときに入るバージョン |
| `beta` | `1.1.0-beta.0` | `npm install @starter/validators@beta` と指定したときだけ入るバージョン |

**Why**: `--tag` を付けずにプレリリース版を公開すると、`latest` がお試し版を指してしまいます。そうなると、何も知らない人の `npm install` にまでお試し版が入ります。npm 11 は、この事故を防ぐために `--tag` の指定を求めています。

- `npm publish`: <https://docs.npmjs.com/cli/commands/npm-publish>
- `npm version`: <https://docs.npmjs.com/cli/commands/npm-version>
- `npm dist-tag`: <https://docs.npmjs.com/cli/commands/npm-dist-tag>

## 動作確認

```bash
# パッケージのフォルダへ移動
cd /workspaces/starter-js-build-tools/work/validators

# 現在地を確認
pwd
# => /workspaces/starter-js-build-tools/work/validators

# 公開した 3 つのバージョンが表示されること
npm view @starter/validators versions
# => [ '1.0.0', '1.0.1', '1.1.0-beta.0' ]

# latest が 1.0.1、beta が 1.1.0-beta.0 を指していること
npm view @starter/validators dist-tags
# => { beta: '1.1.0-beta.0', latest: '1.0.1' }
```

完成形は `answer/08-nexus-publish/validators/` にあります。

## Java / Maven との対比

| JavaScript（npm） | Java（Maven） | 注意すべき違い |
| :--- | :--- | :--- |
| `npm publish` | `mvn deploy` | どちらも、作ったパッケージをリポジトリに公開する |
| `publishConfig.registry` | `<distributionManagement>` | 公開先を指定する |
| `~/.npmrc` のトークン | `~/.m2/settings.xml` の `<server>` | どちらも認証情報はプロジェクトの外に置く |
| npm-hosted（Disable redeploy） | maven-releases（Disable redeploy） | 同じバージョンの上書きを禁止する考え方は同じ |
| `1.1.0-beta.0` と dist-tag | `1.1.0-SNAPSHOT` | npm には SNAPSHOT がない。プレリリース版は 1 回ごとに番号を上げて公開する |

## もっと良くしてみよう

### 理解確認

1. 取得するときの `npm-group` ではなく、`npm-hosted` に公開するのはなぜですか
2. トークンを、プロジェクトの `.npmrc` ではなく `~/.npmrc` に置くのはなぜですか
3. 同じバージョンで再公開できないことは、使う側にとってどんな安心につながりますか

### 発展改善クイズ

1. いまは、あなたのパソコンから手で `npm publish` しています。チームで開発するとき、誰がどこから公開するのがよいでしょうか
2. お試し版の `1.1.0-beta.0` に問題が見つかり、直したものをもう一度お試し版として公開したいとします。バージョンをどう上げればよいか、`npm version` のドキュメントで `prerelease` を調べてみましょう

---

| [← 第7章: 小さなモジュールを作る](./07-create-module.md) | [全章目次](./README.md) | [第9章: my-app でモジュールを再利用する →](./09-reuse-module.md) |
| - | :-: | --: |
