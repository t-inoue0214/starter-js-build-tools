// Vite の設定を書くための関数を読み込む（書き間違いを VS Code が教えてくれるようになる）
import { defineConfig } from 'vite';

// Vite の設定（項目の一覧: https://vite.dev/config/）
export default defineConfig({
  // 公開する場所の起点。'./' にすると、どのフォルダに置いても読み込めるようになる
  // https://vite.dev/config/shared-options.html#base
  base: './',
  build: {
    // npm run build の出力先のフォルダ（既定値も 'dist'。変えたいときはここを書き換える）
    // https://vite.dev/config/build-options.html#build-outdir
    outDir: 'dist',
  },
});
