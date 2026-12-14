import { createEntry } from '../domain/entry'
import { canModify } from '../domain/entryRules'
import { getBudgetState } from '../domain/budgetState'
import { calculateMonthlySummary, getBudgetStatus } from '../utils/summary'

// 입력이 잘못됐거나 서비스 규칙에 어긋날 때 던지는 에러
// 저장 실패(네트워크 등)와 구분하려고 따로 만들어 둔다
export class RuleError extends Error {
  constructor(message) {
    super(message)
    this.name = 'RuleError'
  }
}

const LAST_MONTH_MESSAGE = '지난 달 내역은 바꿀 수 없어요'

// 화면이 쓰는 기능을 하나의 입구로 묶는다 (Facade 패턴)
// 저장소는 밖에서 받아 쓴다. 실제로는 Firestore 저장소, 테스트에서는 가짜 저장소를 넣는다
export function createExpenseService({ transactionRepository, budgetRepository }) {
  // 내역 만들기와 금액 검사는 Factory(createEntry)에게 맡기고, 실패하면 RuleError로 바꿔 던진다
  function makeEntry(input) {
    try {
      return createEntry(input)
    } catch (err) {
      throw new RuleError(err.message)
    }
  }

  // 지난 달 내역은 바꿀 수 없다는 서비스 규칙
  function checkModifiable(target) {
    if (!target || !canModify(target)) {
      throw new RuleError(LAST_MONTH_MESSAGE)
    }
  }

  return {
    canModifyEntry(entry) {
      return canModify(entry)
    },

    async loadEntries(uid) {
      return transactionRepository.list(uid)
    },

    async loadBudget(uid, month) {
      return budgetRepository.get(uid, month)
    },

    // 입력 검사 -> 저장. 저장된 내역(id 포함)을 돌려준다
    async addEntry(uid, input) {
      const entry = makeEntry(input)
      return transactionRepository.add(uid, entry)
    },

    // 입력 검사 -> 지난 달 규칙 확인 -> 저장. 바뀐 내역을 돌려준다
    async updateEntry(target, input) {
      const entry = makeEntry(input)
      checkModifiable(target)
      await transactionRepository.update(target.id, entry)
      return { ...target, ...entry }
    },

    // 지난 달 규칙 확인 -> 삭제
    async removeEntry(target) {
      checkModifiable(target)
      await transactionRepository.remove(target.id)
    },

    // 예산 검사 -> 저장. 저장된 예산 금액을 돌려준다
    async saveBudget(uid, month, input) {
      const value = Number(input)
      if (String(input).trim() === '' || !Number.isFinite(value) || value <= 0) {
        throw new RuleError('예산은 0보다 큰 숫자로 입력하세요')
      }
      await budgetRepository.set(uid, month, value)
      return value
    },

    // 한 달 요약과 예산 상태를 한 번에 계산한다
    getOverview(entries, budget, monthText) {
      const { incomeTotal, expenseTotal, balance } = calculateMonthlySummary(entries, monthText)
      const budgetResult = getBudgetStatus(expenseTotal, budget)
      const budgetState = budget === null ? null : getBudgetState(expenseTotal, budget)
      return { incomeTotal, expenseTotal, balance, budgetResult, budgetState }
    },
  }
}