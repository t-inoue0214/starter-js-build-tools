// Node.js に組み込まれている HTTP サーバーとファイル操作の機能を読み込む
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

// 拡張子ごとに、ブラウザへ伝えるファイルの種類を決める
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

// コマンドを実行したフォルダを、公開するフォルダにする
const root = process.cwd();

// リクエストが来るたびに、対応するファイルを読んで返すサーバーを作る
const server = createServer(async (req, res) => {
  // URL のパスを取り出す（末尾が / なら index.html を返す）
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = join(root, path.endsWith('/') ? `${path}index.html` : path);
  try {
    // ファイルを読み、種類を付けて返す
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
    // 返したファイルをターミナルに記録する
    console.log(`200 ${path}`);
  } catch {
    // ファイルがなければ 404（見つからない）を返して記録する
    res.writeHead(404);
    res.end('Not Found');
    console.log(`404 ${path}`);
  }
});

// 3000 番ポートで待ち受けを始める
server.listen(3000, () => console.log('http://localhost:3000/ で待ち受けています（止めるには Ctrl + C）'));
