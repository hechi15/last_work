import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// 연결에 쓰는 설정값은 .env.local 파일에서 읽어 온다
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// 한 번 만든 연결을 담아 두는 곳 (처음에는 비어 있다)
let instance = null

// 싱글톤: 처음 부를 때만 연결을 만들고, 다음부터는 만든 것을 그대로 돌려준다
export function getFirebase() {
  if (instance === null) {
    const app = initializeApp(firebaseConfig)
    instance = {
      app,
      auth: getAuth(app),
      db: getFirestore(app),
    }
  }
  return instance
}