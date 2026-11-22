// window（ブラウザのウィンドウ）があるかを調べて表示する
console.log('window はある？', typeof window !== 'undefined');

// document（HTML の画面）があるかを調べて表示する
console.log('document はある？', typeof document !== 'undefined');

// process（Node.js が動いているパソコンの情報）があるかを調べて表示する
console.log('process はある？', typeof process !== 'undefined');

// 動いている OS の種類を表示する（Node.js だけが知っている情報）
console.log('OS の種類:', process.platform);
