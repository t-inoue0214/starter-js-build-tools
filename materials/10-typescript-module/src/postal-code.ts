/**
 * 日本の郵便番号として正しいかを調べる。
 * 「123-4567」のほかに、ハイフンのない「1234567」も正しいとみなす。
 * @param value 調べる文字列
 * @returns 正しければ true
 */
// 「value: string」は引数が文字列であること、「: boolean」は戻り値が true か false であることを表す型
export function isPostalCode(value: string): boolean {
  // 数字 3 けた、ハイフン（あってもなくてもよい）、数字 4 けたの並びと一致するかを調べる
  return /^\d{3}-?\d{4}$/.test(value);
}
