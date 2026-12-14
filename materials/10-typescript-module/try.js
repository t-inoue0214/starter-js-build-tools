// ビルドした結果（dist/）を Node.js で試すためのスクリプト（パッケージには含めない）
// 自分のパッケージ名で読み込むと、package.json の exports のとおりに dist/validators.js が読み込まれる
import { isPostalCode, isPhoneNumber } from '@starter/validators';

// 正しい値と間違った値で、結果を表示する
console.log('isPostalCode("123-4567") =', isPostalCode('123-4567'));
console.log('isPostalCode("1234567")  =', isPostalCode('1234567'));
console.log('isPhoneNumber("090-1234-5678") =', isPhoneNumber('090-1234-5678'));
console.log('isPhoneNumber("12-3456")       =', isPhoneNumber('12-3456'));
