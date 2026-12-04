import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { getFirebase } from '../firebase'
import { createAuthStore } from './authStore'

// 회원가입
export function signUp(email, password) {
  const { auth } = getFirebase()
  return createUserWithEmailAndPassword(auth, email, password)
}

// 로그인
export function logIn(email, password) {
  const { auth } = getFirebase()
  return signInWithEmailAndPassword(auth, email, password)
}

// 로그아웃
export function logOut() {
  const { auth } = getFirebase()
  return signOut(auth)
}

// 로그인 상태 저장소: 처음 필요할 때 한 번만 만들고 계속 같은 것을 쓴다
let store = null

export function getAuthStore() {
  if (store === null) {
    const { auth } = getFirebase()
    // Firebase의 로그인 상태 변화를 AuthStore에 연결한다
    store = createAuthStore((callback) => onAuthStateChanged(auth, callback))
  }
  return store
}