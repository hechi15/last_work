import { toDateText } from '../utils/date'

// 내역 한 건을 만드는 공장 (Factory 패턴)
// 규칙에 맞지 않으면 이유를 담은 에러를 던진다
export function createEntry({ type, amount, category, memo = '', date }) {
  if (type !== 'income' && type !== 'expense') {
    throw new Error('종류는 수입 또는 지출이어야 해요')
  }

  const value = Number(amount)
  if (String(amount).trim() === '' || !Number.isFinite(value) || value <= 0) {
    throw new Error('금액은 0보다 큰 숫자로 입력하세요')
  }

  return {
    type,
    amount: value,
    category,
    memo: memo.trim(),
    date: date ?? toDateText(new Date()),
  }
}