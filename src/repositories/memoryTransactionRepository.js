import { toFirestoreData, fromFirestoreDoc } from './transactionAdapter'
import { sortNewestFirst } from '../domain/sortEntries'

// 테스트용 가짜 저장소: 메모리에 저장하지만 사용법은 Firestore용과 똑같다
export function createMemoryTransactionRepository() {
  let docs = []
  let counter = 0

  return {
    async list(uid) {
      const mine = docs.filter((d) => d.data.uid === uid)
      return sortNewestFirst(mine.map((d) => fromFirestoreDoc(d.id, d.data)))
    },

    async add(uid, entry) {
      counter += 1
      const id = `doc${counter}`
      const data = toFirestoreData(uid, entry, counter)
      docs.push({ id, data })
      return fromFirestoreDoc(id, data)
    },

    async update(id, entry) {
      const found = docs.find((d) => d.id === id)
      if (!found) throw new Error('내역을 찾을 수 없어요')
      found.data = {
        ...found.data,
        type: entry.type,
        amount: entry.amount,
        category: entry.category,
        memo: entry.memo,
        date: entry.date,
      }
    },

    async remove(id) {
      docs = docs.filter((d) => d.id !== id)
    },
  }
}