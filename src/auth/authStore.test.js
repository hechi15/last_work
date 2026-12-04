import { describe, it, expect, vi } from 'vitest'
import { createAuthStore } from './authStore'

// Firebase 대신 쓰는 가짜 로그인 상태 알림기
function createFakeSource() {
  let emit = () => {}
  return {
    listen: (callback) => {
      emit = callback
    },
    emit: (user) => emit(user),
  }
}

describe('createAuthStore', () => {
  it('처음에는 확인 중(loading)이고 사용자는 없다', () => {
    const source = createFakeSource()
    const store = createAuthStore(source.listen)
    expect(store.getState()).toEqual({ user: null, loading: true })
  })

  it('로그인 상태를 받으면 loading이 끝나고 사용자가 채워진다', () => {
    const source = createFakeSource()
    const store = createAuthStore(source.listen)
    source.emit({ uid: 'abc' })
    expect(store.getState()).toEqual({ user: { uid: 'abc' }, loading: false })
  })

  it('구독한 쪽에 상태가 바뀔 때 알려 준다', () => {
    const source = createFakeSource()
    const store = createAuthStore(source.listen)
    const listener = vi.fn()
    store.subscribe(listener)
    source.emit({ uid: 'abc' })
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('구독을 취소하면 더 이상 알려 주지 않는다', () => {
    const source = createFakeSource()
    const store = createAuthStore(source.listen)
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    unsubscribe()
    source.emit({ uid: 'abc' })
    expect(listener).not.toHaveBeenCalled()
  })
})