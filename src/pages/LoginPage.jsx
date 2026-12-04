import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { logIn, signUp } from '../auth/authService'
import { getAuthErrorMessage } from '../auth/authErrors'

function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // 'login' 또는 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isSignup = mode === 'signup'

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    if (email.trim() === '' || password === '') {
      setError('이메일과 비밀번호를 입력하세요')
      return
    }
    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 해요')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      if (isSignup) {
        await signUp(email.trim(), password)
      } else {
        await logIn(email.trim(), password)
      }
      navigate('/')
    } catch (err) {
      // 실패하면 성공처럼 넘어가지 않고, 이유를 보여 준다
      setError(getAuthErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page login-page">
      <h1>나의 지출 노트</h1>
      <form
        className={`card ${isSignup ? 'mode-signup' : 'mode-login'}`}
        onSubmit={handleSubmit}
      >
        <div className="tabs">
          <button
            type="button"
            className={isSignup ? 'tab' : 'tab tab-active'}
            onClick={() => changeMode('login')}
          >
            로그인
          </button>
          <button
            type="button"
            className={isSignup ? 'tab tab-active' : 'tab'}
            onClick={() => changeMode('signup')}
          >
            회원가입
          </button>
        </div>
        <p className="hint">
          {isSignup
            ? '처음이라면 이메일과 비밀번호로 새 계정을 만들어요'
            : '가입한 계정으로 로그인해요'}
        </p>
        <div className="form-row form-column">
          <input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            type="password"
            placeholder="비밀번호 (6자 이상)"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? '잠시만요...' : isSignup ? '가입하기' : '로그인'}
          </button>
        </div>
        {error !== '' && <p className="error">{error}</p>}
      </form>
    </div>
  )
}

export default LoginPage