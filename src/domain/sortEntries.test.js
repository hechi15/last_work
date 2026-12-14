import { describe, it, expect } from 'vitest'
import { sortEntries } from './sortEntries'

// 테스트용 내역 3개: a(12-14, 13000원), b(11-20, 30000원), c(12-20, 5000원)
const entries = [
  { id: 'a', date: '2026-12-14', amount: 13000, createdAt: 1 },
  { id: 'b', date: '2026-11-20', amount: 30000, createdAt: 2 },
  { id: 'c', date: '2026-12-20', amount: 5000, createdAt: 3 },
]

const ids = (list) => list.map((item) => item.id)

describe('sortEntries', () => {
  it('newest: 최신 날짜가 위로 온다', () => {
    expect(ids(sortEntries(entries, 'newest'))).toEqual(['c', 'a', 'b'])
  })

  it('amountHigh: 금액이 큰 것이 위로 온다', () => {
    expect(ids(sortEntries(entries, 'amountHigh'))).toEqual(['b', 'a', 'c'])
  })

  it('amountLow: 금액이 작은 것이 위로 온다', () => {
    expect(ids(sortEntries(entries, 'amountLow'))).toEqual(['c', 'a', 'b'])
  })

  it('원래 목록의 순서를 바꾸지 않는다', () => {
    sortEntries(entries, 'amountHigh')
    expect(ids(entries)).toEqual(['a', 'b', 'c'])
  })

  it('모르는 이름이면 최신 순으로 정렬한다', () => {
    expect(ids(sortEntries(entries, 'nothing'))).toEqual(['c', 'a', 'b'])
    expect(ids(sortEntries(entries, 'constructor'))).toEqual(['c', 'a', 'b'])
  })

  it('빈 목록은 빈 목록을 돌려준다', () => {
    expect(sortEntries([], 'amountHigh')).toEqual([])
  })
})