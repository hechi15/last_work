// 테스트용 가짜 예산 저장소: 메모리에 저장하지만 사용법은 Firestore용과 똑같다
export function createMemoryBudgetRepository() {
  const budgets = new Map()

  return {
    async get(uid, month) {
      const key = `${uid}_${month}`
      return budgets.has(key) ? budgets.get(key) : null
    },

    async set(uid, month, amount) {
      budgets.set(`${uid}_${month}`, amount)
    },
  }
}