import { toDateText } from '../utils/date'

// 서비스 규칙: 이번 달 내역만 수정·삭제할 수 있다 (지난 달 내역은 바꿀 수 없다)
export function canModify(entry, today = new Date()) {
  const thisMonth = toDateText(today).slice(0, 7)
  return entry.date.slice(0, 7) === thisMonth
}