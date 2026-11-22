/**
 * 日本の郵便番号として正しいかを調べる。
 * 「123-4567」のほかに、ハイフンのない「1234567」も正しいとみなす（1.1.0 で追加した機能）。
 * @param {string} value 調べる文字列
 * @returns {boolean} 正しければ true
 */
export function isPostalCode(value) {
  // 数字 3 けた、ハイフン（あってもなくてもよい）、数字 4 けたの並びと一致するかを調べる
  return /^\d{3}-?\d{4}$/.test(value);
}
