// 로그인 상태를 한 곳에서 들고 있다가, 바뀌면 구독한 쪽에 알려 준다 (Observer 패턴)
// listenToAuth: "로그인 상태가 바뀔 때마다 이 함수를 불러 줘"라고 등록하는 함수
export function createAuthStore(listenToAuth) {
  let state = { user: null, loading: true }
  const listeners = new Set()

  function setState(next) {
    state = next
    listeners.forEach((listener) => listener(state))
  }

  // 처음 확인이 끝나기 전까지는 loading이 true
  listenToAuth((user) => setState({ user, loading: false }))

  return {
    getState() {
      return state
    },
    // 구독 등록. 반환하는 함수를 부르면 구독이 취소된다
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}