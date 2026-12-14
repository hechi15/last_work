import { collection, doc, getDocs, query, setDoc, where } from 'firebase/firestore'
import { getFirebase } from '../firebase'

// Firestore에 월 예산을 저장하고 불러오는 저장소 (Repository 패턴)
// 예산 문서 번호는 '사용자번호_YYYY-MM'으로 해서 한 사람이 한 달에 하나만 갖게 한다
export function createFirestoreBudgetRepository() {
  const { db } = getFirebase()

  return {
    // 그 달 예산을 불러온다. 정한 적이 없으면 null
    async get(uid, month) {
      const snapshot = await getDocs(
        query(collection(db, 'budgets'), where('uid', '==', uid), where('month', '==', month)),
      )
      if (snapshot.empty) return null
      return snapshot.docs[0].data().amount
    },

    // 그 달 예산을 저장한다. 이미 있으면 값이 바뀐다
    async set(uid, month, amount) {
      await setDoc(doc(db, 'budgets', `${uid}_${month}`), { uid, month, amount })
    },
  }
}