import { describe, it, expect } from 'vitest'
import { createExpenseService, RuleError } from './expenseService'
import { createMemoryTransactionRepository } from '../repositories/memoryTransactionRepository'
import { createMemoryBudgetRepository } from '../repositories/memoryBudgetRepository'

// 테스트마다 새 가짜 저장소로 입구를 만든다
function setup() {
  const transactionRepository = createMemoryTransactionRepository()
  const budgetRepository = createMemoryBudgetRepository()
  const service = createExpenseService({ transactionRepository, budgetRepository })
  return { service, transactionRepository }
}

const lunch = { type: 'expense', amount: '13000', category: '식비' }

describe('expenseService 내역', () => {
  it('addEntry: 검사한 뒤 저장하고 id가 있는 내역을 돌려준다', async () => {
    const { service } = setup()
    const saved = await service.addEntry('u1', lunch)
    expect(saved.id).toBeTruthy()
    expect(saved.amount).toBe(13000)
    expect(await service.loadEntries('u1')).toHaveLength(1)
  })

  it('addEntry: 잘못된 금액이면 RuleError를 던지고 저장하지 않는다', async () => {
    const { service } = setup()
    await expect(service.addEntry('u1', { ...lunch, amount: 'abc' })).rejects.toBeInstanceOf(RuleError)
    expect(await service.loadEntries('u1')).toHaveLength(0)
  })

  it('updateEntry: 이번 달 내역은 수정할 수 있다', async () => {
    const { service } = setup()
    const saved = await service.addEntry('u1', lunch)
    const updated = await service.updateEntry(saved, { ...lunch, amount: '15000' })
    expect(updated.amount).toBe(15000)
    const list = await service.loadEntries('u1')
    expect(list[0].amount).toBe(15000)
  })

  it('updateEntry: 지난 달 내역은 RuleError를 던지고 바뀌지 않는다', async () => {
    const { service, transactionRepository } = setup()
    const old = await transactionRepository.add('u1', {
      type: 'expense',
      amount: 30000,
      category: '문화',
      memo: '',
      date: '2000-01-15',
    })
    await expect(service.updateEntry(old, { ...lunch, amount: '1' })).rejects.toBeInstanceOf(RuleError)
    const list = await service.loadEntries('u1')
    expect(list[0].amount).toBe(30000)
  })

  it('removeEntry: 지난 달 내역은 RuleError를 던지고 지워지지 않는다', async () => {
    const { service, transactionRepository } = setup()
    const old = await transactionRepository.add('u1', {
      type: 'expense',
      amount: 30000,
      category: '문화',
      memo: '',
      date: '2000-01-15',
    })
    await expect(service.removeEntry(old)).rejects.toBeInstanceOf(RuleError)
    expect(await service.loadEntries('u1')).toHaveLength(1)
  })

  it('removeEntry: 이번 달 내역은 지울 수 있다', async () => {
    const { service } = setup()
    const saved = await service.addEntry('u1', lunch)
    await service.removeEntry(saved)
    expect(await service.loadEntries('u1')).toHaveLength(0)
  })
})

describe('expenseService 예산', () => {
  it('saveBudget: 0보다 큰 숫자가 아니면 RuleError를 던지고 저장하지 않는다', async () => {
    const { service } = setup()
    for (const bad of ['', 'abc', 0, -5]) {
      await expect(service.saveBudget('u1', '2026-12', bad)).rejects.toBeInstanceOf(RuleError)
    }
    expect(await service.loadBudget('u1', '2026-12')).toBeNull()
  })

  it('saveBudget: 올바른 예산은 저장하고 다시 불러올 수 있다', async () => {
    const { service } = setup()
    expect(await service.saveBudget('u1', '2026-12', '15000')).toBe(15000)
    expect(await service.loadBudget('u1', '2026-12')).toBe(15000)
  })
})

describe('expenseService 요약', () => {
  const entries = [
    { id: 'a', type: 'expense', amount: 13000, category: '식비', memo: '', date: '2026-12-14', createdAt: 1 },
  ]

  it('getOverview: 합계와 예산 상태(State)를 한 번에 계산한다', () => {
    const { service } = setup()
    const overview = service.getOverview(entries, 15000, '2026-12')
    expect(overview.expenseTotal).toBe(13000)
    expect(overview.balance).toBe(-13000)
    expect(overview.budgetResult.status).toBe('주의')
    expect(overview.budgetState.cssClass).toBe('status-warn')
  })

  it('getOverview: 예산이 없으면 예산 상태는 null이다', () => {
    const { service } = setup()
    const overview = service.getOverview(entries, null, '2026-12')
    expect(overview.budgetResult).toBeNull()
    expect(overview.budgetState).toBeNull()
  })
})