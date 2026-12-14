// 정렬 방법(Strategy 패턴): 같은 일(내역 정렬)을 하는 방법을 하나씩 따로 만들어 둔다

// 최신 날짜 순. 날짜가 같으면 나중에 만든 것이 위로 온다
export function sortNewestFirst(entries) {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1
    return b.createdAt - a.createdAt
  })
}

// 금액이 큰 것이 위로 온다 (수입과 지출을 구분하지 않고 금액 숫자만 비교한다)
function sortAmountHighFirst(entries) {
  return [...entries].sort((a, b) => b.amount - a.amount)
}

// 금액이 작은 것이 위로 온다
function sortAmountLowFirst(entries) {
  return [...entries].sort((a, b) => a.amount - b.amount)
}

// 정렬 방법 모음: 이름(key)으로 화면에 보일 글자(label)와 정렬 함수(sort)를 찾는다
export const sortStrategies = {
  newest: { label: '최신 순', sort: sortNewestFirst },
  amountHigh: { label: '금액 큰 순', sort: sortAmountHighFirst },
  amountLow: { label: '금액 작은 순', sort: sortAmountLowFirst },
}

// 이름으로 정렬 방법을 골라 정렬한다. 모르는 이름이면 최신 순으로 정렬한다
export function sortEntries(entries, key) {
  const strategy = Object.hasOwn(sortStrategies, key) ? sortStrategies[key] : sortStrategies.newest
  return strategy.sort(entries)
}