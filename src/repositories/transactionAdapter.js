// 앱의 내역 ↔ Firestore 문서를 서로 바꿔 주는 변환기 (Adapter 패턴)

// 앱의 내역 -> Firestore에 저장할 모양 (누구 것인지 uid를 붙인다)
export function toFirestoreData(uid, entry, createdAt = Date.now()) {
  return {
    uid,
    type: entry.type,
    amount: entry.amount,
    category: entry.category,
    memo: entry.memo,
    date: entry.date,
    createdAt,
  }
}

// Firestore 문서 -> 앱의 내역 (문서 번호를 id로 붙인다)
export function fromFirestoreDoc(id, data) {
  return {
    id,
    type: data.type,
    amount: data.amount,
    category: data.category,
    memo: data.memo ?? '',
    date: data.date,
    createdAt: data.createdAt ?? 0,
  }
}