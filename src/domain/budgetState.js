// 예산 상태를 객체로 나눈다 (State 패턴)
// 각 상태 객체는 이름(name), 화면 색 이름표(cssClass),
// "지금 이 상태가 맞는지" 알려 주는 함수(matches)를 가진다
const overState = {
  name: '초과',
  cssClass: 'status-over',
  matches: (expenseTotal, budget) => expenseTotal > budget,
}

const warningState = {
  name: '주의',
  cssClass: 'status-warn',
  // 곱셈으로 비교해서 소수 계산 오차를 피한다 (지출 ≥ 예산의 70%)
  matches: (expenseTotal, budget) => expenseTotal * 100 >= budget * 70,
}

const normalState = {
  name: '정상',
  cssClass: 'status-ok',
  matches: () => true,
}

// 위에서부터 차례로 확인한다. 먼저 맞는 상태가 선택되므로 순서가 중요하다
const budgetStates = [overState, warningState, normalState]

// 지출과 예산에 맞는 상태 객체를 돌려준다 (예산은 0보다 큰 숫자라고 가정)
export function getBudgetState(expenseTotal, budget) {
  return budgetStates.find((state) => state.matches(expenseTotal, budget))
}