// 作った関数を Node.js で試すためのスクリプト（パッケージには含めない）
import { isPostalCode, isPhoneNumber } from './src/index.js';

// 正しい値と間違った値で、結果を表示する
console.log('isPostalCode("123-4567") =', isPostalCode('123-4567'));
console.log('isPostalCode("1234567")  =', isPostalCode('1234567'));
console.log('isPhoneNumber("090-1234-5678") =', isPhoneNumber('090-1234-5678'));
console.log('isPhoneNumber("12-3456")       =', isPhoneNumber('12-3456'));
