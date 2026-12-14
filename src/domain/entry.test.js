import { describe, it, expect } from 'vitest'
import { createEntry } from './entry'

describe('createEntry', () => {
  it('올바른 값이면 내역을 만든다', () => {
    const entry = createEntry({
      type: 'expense',
      amount: 12000,
      category: '식비',
      memo: '점심',
      date: '2026-12-07',
    })
    expect(entry).toEqual({
      type: 'expense',
      amount: 12000,
      category: '식비',
      memo: '점심',
      date: '2026-12-07',
    })
  })

  it('글자로 들어온 금액은 숫자로 바꾼다', () => {
    const entry = createEntry({ type: 'income', amount: '200000', category: '용돈' })
    expect(entry.amount).toBe(200000)
  })

  it('0, 음수, 글자, 빈 값은 금액 오류로 막는다', () => {
    const wrongAmounts = ['0', '-5', 'abc', '', '   ']
    for (const amount of wrongAmounts) {
      expect(() => createEntry({ type: 'expense', amount, category: '식비' })).toThrow(
        '금액은 0보다 큰 숫자로 입력하세요',
      )
    }
  })

  it('종류가 수입/지출이 아니면 막는다', () => {
    expect(() => createEntry({ type: 'gift', amount: 1000, category: '기타' })).toThrow(
      '종류는 수입 또는 지출이어야 해요',
    )
  })

  it('날짜를 안 주면 오늘 날짜가 들어간다', () => {
    const entry = createEntry({ type: 'expense', amount: 1000, category: '교통' })
    expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('메모 앞뒤 빈칸은 지운다', () => {
    const entry = createEntry({ type: 'expense', amount: 1000, category: '교통', memo: '  버스  ' })
    expect(entry.memo).toBe('버스')
  })
})