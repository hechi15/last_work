// Firebase 에러 코드를 화면에 보여줄 한국어 문장으로 바꿔 준다
export function getAuthErrorMessage(error) {
  const code = error && error.code

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return '이메일 또는 비밀번호가 맞지 않아요'
    case 'auth/email-already-in-use':
      return '이미 가입된 이메일이에요'
    case 'auth/invalid-email':
      return '이메일 형식이 올바르지 않아요'
    case 'auth/weak-password':
      return '비밀번호는 6자 이상이어야 해요'
    case 'auth/too-many-requests':
      return '시도가 너무 많아요. 잠시 후 다시 해 주세요'
    case 'auth/network-request-failed':
      return '인터넷 연결을 확인해 주세요'
    default:
      return '문제가 생겼어요. 잠시 후 다시 시도해 주세요'
  }
}