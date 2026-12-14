/**
 * 日本の電話番号（「03-1234-5678」や「090-1234-5678」の形）として正しいかを調べる。
 * @param value 調べる文字列
 * @returns 正しければ true
 */
// 「value: string」は引数が文字列であること、「: boolean」は戻り値が true か false であることを表す型
export function isPhoneNumber(value: string): boolean {
  // 0 で始まり、ハイフンで 3 つに区切られた数字の並びかを調べる
  const pattern = /^0\d{1,4}-\d{1,4}-\d{4}$/;
  // ハイフンを除いた数字のけた数を数える
  const digits = value.replaceAll('-', '').length;
  // 並びが正しく、数字が 10 けたか 11 けたなら正しい電話番号とみなす
  return pattern.test(value) && (digits === 10 || digits === 11);
}
