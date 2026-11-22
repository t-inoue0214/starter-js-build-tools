// Node.js に組み込まれているファイル操作の機能を読み込む（npm install は不要）
import { readFile } from 'node:fs/promises';

// このスクリプトと同じフォルダにある message.txt の場所を求める
const fileUrl = new URL('./message.txt', import.meta.url);

// ファイルを文字列として読み込む（ブラウザの JavaScript にはできない操作）
const text = await readFile(fileUrl, 'utf8');

// 読み込んだ内容を表示する
console.log('message.txt の中身:', text);
