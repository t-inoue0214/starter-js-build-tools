# @starter/validators

郵便番号や電話番号などの入力チェックをまとめた、社内向けの小さなパッケージです。

## 使い方

```js
import { isPostalCode, isPhoneNumber } from '@starter/validators';

isPostalCode('123-4567'); // => true
isPhoneNumber('090-1234-5678'); // => true
```

## 関数

| 関数 | 調べる内容 |
| :--- | :--- |
| `isPostalCode(value)` | 郵便番号（`123-4567` の形）として正しいか |
| `isPhoneNumber(value)` | 電話番号（`03-1234-5678` などの形）として正しいか |
