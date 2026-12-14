import { describe, it, expect } from 'vitest'
import { createMemoryBudgetRepository } from './memoryBudgetRepository'

describe('memoryBudgetRepository', () => {
  it('예산을 정한 적이 없으면 null이다', async () => {
    const repo = createMemoryBudgetRepository()
    expect(await repo.get('user1', '2026-12')).toBeNull()
  })

  it('예산을 저장하면 불러올 수 있다', async () => {
    const repo = createMemoryBudgetRepository()
    await repo.set('user1', '2026-12', 300000)
    expect(await repo.get('user1', '2026-12')).toBe(300000)
  })

  it('같은 달에 다시 정하면 값이 바뀐다', async () => {
    const repo = createMemoryBudgetRepository()
    await repo.set('user1', '2026-12', 300000)
    await repo.set('user1', '2026-12', 250000)
    expect(await repo.get('user1', '2026-12')).toBe(250000)
  })

  it('다른 사람이나 다른 달의 예산은 보이지 않는다', async () => {
    const repo = createMemoryBudgetRepository()
    await repo.set('user1', '2026-12', 300000)
    expect(await repo.get('user2', '2026-12')).toBeNull()
    expect(await repo.get('user1', '2026-11')).toBeNull()
  })
})