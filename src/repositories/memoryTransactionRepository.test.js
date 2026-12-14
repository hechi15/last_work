import { describe, it, expect } from 'vitest'
import { createMemoryTransactionRepository } from './memoryTransactionRepository'

function makeEntry(overrides = {}) {
  return { type: 'expense', amount: 1000, category: '식비', memo: '', date: '2026-12-01', ...overrides }
}

describe('memoryTransactionRepository', () => {
  it('내역을 추가하면 id가 붙어서 목록에 나온다', async () => {
    const repo = createMemoryTransactionRepository()
    const added = await repo.add('user1', makeEntry({ memo: '점심' }))
    const list = await repo.list('user1')
    expect(list).toHaveLength(1)
    expect(list[0].id).toBe(added.id)
    expect(list[0].memo).toBe('점심')
  })

  it('다른 사람의 내역은 목록에 나오지 않는다', async () => {
    const repo = createMemoryTransactionRepository()
    await repo.add('user1', makeEntry())
    await repo.add('user2', makeEntry({ amount: 5000 }))
    const list = await repo.list('user1')
    expect(list).toHaveLength(1)
    expect(list[0].amount).toBe(1000)
  })

  it('최신 날짜가 위에 오고, 날짜가 같으면 나중에 만든 것이 위에 온다', async () => {
    const repo = createMemoryTransactionRepository()
    await repo.add('user1', makeEntry({ date: '2026-12-01', memo: '오래된 것' }))
    await repo.add('user1', makeEntry({ date: '2026-12-05', memo: '같은 날 먼저' }))
    await repo.add('user1', makeEntry({ date: '2026-12-05', memo: '같은 날 나중' }))
    const memos = (await repo.list('user1')).map((e) => e.memo)
    expect(memos).toEqual(['같은 날 나중', '같은 날 먼저', '오래된 것'])
  })

  it('내역을 수정할 수 있다', async () => {
    const repo = createMemoryTransactionRepository()
    const added = await repo.add('user1', makeEntry())
    await repo.update(added.id, makeEntry({ amount: 7000, memo: '수정함' }))
    const list = await repo.list('user1')
    expect(list[0].amount).toBe(7000)
    expect(list[0].memo).toBe('수정함')
  })

  it('내역을 삭제할 수 있다', async () => {
    const repo = createMemoryTransactionRepository()
    const added = await repo.add('user1', makeEntry())
    await repo.remove(added.id)
    expect(await repo.list('user1')).toHaveLength(0)
  })

  it('없는 내역을 수정하려고 하면 에러가 난다', async () => {
    const repo = createMemoryTransactionRepository()
    await expect(repo.update('없는id', makeEntry())).rejects.toThrow('내역을 찾을 수 없어요')
  })
})