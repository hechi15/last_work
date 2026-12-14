import { describe, it, expect } from 'vitest'
import { canModify } from './entryRules'

const today = new Date(2026, 11, 14) // 2026-12-14

describe('canModify', () => {
  it('이번 달 내역은 바꿀 수 있다', () => {
    expect(canModify({ date: '2026-12-01' }, today)).toBe(true)
    expect(canModify({ date: '2026-12-31' }, today)).toBe(true)
  })

  it('지난 달 내역은 바꿀 수 없다', () => {
    expect(canModify({ date: '2026-11-30' }, today)).toBe(false)
  })

  it('해가 바뀌어도 지난 달 내역은 바꿀 수 없다', () => {
    const january = new Date(2027, 0, 5)
    expect(canModify({ date: '2026-12-31' }, january)).toBe(false)
  })

  it('작년 같은 달 내역도 바꿀 수 없다', () => {
    expect(canModify({ date: '2025-12-14' }, today)).toBe(false)
  })
})