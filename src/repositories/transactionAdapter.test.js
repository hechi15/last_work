import { describe, it, expect } from 'vitest'
import { toFirestoreData, fromFirestoreDoc } from './transactionAdapter'

const entry = {
  type: 'expense',
  amount: 12000,
  category: '식비',
  memo: '점심',
  date: '2026-12-07',
}

describe('transactionAdapter', () => {
  it('앱의 내역에 uid와 만든 시각을 붙여 저장 모양으로 바꾼다', () => {
    expect(toFirestoreData('user1', entry, 1000)).toEqual({
      uid: 'user1',
      type: 'expense',
      amount: 12000,
      category: '식비',
      memo: '점심',
      date: '2026-12-07',
      createdAt: 1000,
    })
  })

  it('Firestore 문서에 id를 붙여 앱의 내역으로 바꾼다', () => {
    const data = toFirestoreData('user1', entry, 1000)
    expect(fromFirestoreDoc('doc1', data)).toEqual({
      id: 'doc1',
      type: 'expense',
      amount: 12000,
      category: '식비',
      memo: '점심',
      date: '2026-12-07',
      createdAt: 1000,
    })
  })

  it('메모나 만든 시각이 없는 문서도 기본값으로 채운다', () => {
    const data = { type: 'income', amount: 5000, category: '용돈', date: '2026-12-01' }
    const result = fromFirestoreDoc('doc2', data)
    expect(result.memo).toBe('')
    expect(result.createdAt).toBe(0)
  })
})