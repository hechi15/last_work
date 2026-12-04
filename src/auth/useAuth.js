import { useSyncExternalStore } from 'react'
import { getAuthStore } from './authService'

// 화면에서 로그인 상태를 읽는 도구
// 반환값: { user, loading }
//   loading이 true면 아직 로그인 여부를 확인하는 중
//   user가 null이면 로그아웃 상태, 값이 있으면 로그인 상태
export function useAuth() {
  const store = getAuthStore()
  return useSyncExternalStore(store.subscribe, store.getState)
}