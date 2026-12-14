// npm でインストールした date-fns から、日付を書式どおりの文字列にする関数を読み込む
import { format } from 'date-fns';
// 社内の Nexus から取得した @starter/validators から、入力チェックの関数を読み込む
import { isPostalCode, isPhoneNumber } from '@starter/validators';

// <p id="message"> に、今日の日付を入れたメッセージを書き込む（! は「必ず見つかる」という印）
document.querySelector('#message')!.textContent = `今日は ${format(new Date(), 'yyyy-MM-dd')} です。`;

/**
 * 入力欄に文字が入力されるたびに、チェックの結果を表示するようにする。
 * @param inputId 入力欄の id
 * @param check チェックに使う関数（文字列を受け取り、true か false を返す）
 */
function watch(inputId: string, check: (value: string) => boolean): void {
  // 入力欄と、結果を表示する場所を取り出す（<HTMLInputElement> は「入力欄である」という型）
  const input = document.querySelector<HTMLInputElement>(`#${inputId}`)!;
  const result = document.querySelector(`#${inputId}-result`)!;
  // 入力されるたびに、チェックした結果を OK か NG で表示する
  input.addEventListener('input', () => {
    result.textContent = check(input.value) ? 'OK' : 'NG';
  });
}

// 郵便番号と電話番号の入力欄を、それぞれの関数でチェックする
watch('postal-code', isPostalCode);
watch('phone-number', isPhoneNumber);
