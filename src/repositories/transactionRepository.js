import { collection, addDoc, getDocs, query, where, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { getFirebase } from '../firebase'
import { toFirestoreData, fromFirestoreDoc } from './transactionAdapter'
import { sortNewestFirst } from '../domain/sortEntries'

// Firestore에 내역을 저장하고 불러오는 저장소 (Repository 패턴)
export function createFirestoreTransactionRepository() {
  const { db } = getFirebase()
  const col = collection(db, 'transactions')

  return {
    // 내 내역만 불러온다 (보안 규칙도 uid가 내 것인지 검사한다)
    async list(uid) {
      const snapshot = await getDocs(query(col, where('uid', '==', uid)))
      return sortNewestFirst(snapshot.docs.map((d) => fromFirestoreDoc(d.id, d.data())))
    },

    async add(uid, entry) {
      const data = toFirestoreData(uid, entry)
      const ref = await addDoc(col, data)
      return fromFirestoreDoc(ref.id, data)
    },

    async update(id, entry) {
      await updateDoc(doc(db, 'transactions', id), {
        type: entry.type,
        amount: entry.amount,
        category: entry.category,
        memo: entry.memo,
        date: entry.date,
      })
    },

    async remove(id) {
      await deleteDoc(doc(db, 'transactions', id))
    },
  }
}