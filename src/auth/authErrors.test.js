import { describe, it, expect } from 'vitest'
import { getAuthErrorMessage } from './authErrors'

describe('getAuthErrorMessage', () => {
  it('틀린 비밀번호는 로그인 실패 메시지로 바꾼다', () => {
    expect(getAuthErrorMessage({ code: 'auth/invalid-credential' })).toBe(
      '이메일 또는 비밀번호가 맞지 않아요',
    )
  })

  it('없는 계정도 같은 로그인 실패 메시지로 바꾼다', () => {
    expect(getAuthErrorMessage({ code: 'auth/user-not-found' })).toBe(
      '이메일 또는 비밀번호가 맞지 않아요',
    )
  })

  it('이미 가입된 이메일을 알려 준다', () => {
    expect(getAuthErrorMessage({ code: 'auth/email-already-in-use' })).toBe(
      '이미 가입된 이메일이에요',
    )
  })

  it('짧은 비밀번호를 알려 준다', () => {
    expect(getAuthErrorMessage({ code: 'auth/weak-password' })).toBe(
      '비밀번호는 6자 이상이어야 해요',
    )
  })

  it('모르는 에러는 기본 메시지로 바꾼다', () => {
    expect(getAuthErrorMessage({ code: 'auth/something-new' })).toBe(
      '문제가 생겼어요. 잠시 후 다시 시도해 주세요',
    )
    expect(getAuthErrorMessage(undefined)).toBe(
      '문제가 생겼어요. 잠시 후 다시 시도해 주세요',
    )
  })
})