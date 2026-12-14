// このパッケージの入口。外から使える関数を、ここでまとめて公開する
// TypeScript のファイルどうしは、拡張子 .ts を付けて読み込む（tsconfig.json の allowImportingTsExtensions）
export { isPostalCode } from './postal-code.ts';
export { isPhoneNumber } from './phone-number.ts';
