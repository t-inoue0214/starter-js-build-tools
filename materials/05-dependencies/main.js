// npm でインストールした date-fns から、日付を書式どおりの文字列にする関数を読み込む
import { format } from 'date-fns';

// 今日の日付を「2026-11-22」の形の文字列にする
const today = format(new Date(), 'yyyy-MM-dd');

// HTML の <p id="message"> に、今日の日付を入れたメッセージを書き込む
document.querySelector('#message').textContent = `今日は ${today} です。`;
