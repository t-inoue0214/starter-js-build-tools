// Vite の設定を書くための関数を読み込む
import { defineConfig } from 'vite';

// Vite の設定（項目の一覧: https://vite.dev/config/）
export default defineConfig({
  build: {
    // ライブラリモード: index.html ではなく、JavaScript のファイルを入口にしてビルドする
    // https://vite.dev/guide/build#library-mode
    lib: {
      // パッケージの入口になるファイル（TypeScript のファイルも、Vite はそのまま読める）
      entry: 'src/index.ts',
      // 出力する形式。'es' は import / export で読み込める ES Modules の形式
      formats: ['es'],
      // 出力するファイルの名前（dist/validators.js になる）
      fileName: 'validators',
    },
  },
});
