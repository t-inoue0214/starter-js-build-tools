/**
 * 日本の郵便番号（「123-4567」の形）として正しいかを調べる。
 * @param {string} value 調べる文字列
 * @returns {boolean} 正しければ true
 */
export function isPostalCode(value) {
  // 数字 3 けた、ハイフン、数字 4 けたの並びと一致するかを調べる
  return /^\d{3}-\d{4}$/.test(value);
}
