// 내역을 최신 날짜 순으로 정렬한다. 날짜가 같으면 나중에 만든 것이 위로 온다
export function sortNewestFirst(entries) {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1
    return b.createdAt - a.createdAt
  })
}