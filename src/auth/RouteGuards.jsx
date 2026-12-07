import { Navigate } from 'react-router-dom'
import { useAuth } from './useAuth'

// 로그인 여부를 확인하는 동안 보여 주는 화면
function CheckingScreen() {
  return (
    <div className="page">
      <p className="hint">확인 중...</p>
    </div>
  )
}

// 로그인한 사람만 children(원래 화면)을 볼 수 있다
export function RequireAuth({ children }) {
  const { user, loading } = useAuth()

  if (loading) return <CheckingScreen />
  if (user === null) return <Navigate to="/login" replace />
  return children
}

// 로그인하지 않은 사람만 children(로그인 화면)을 볼 수 있다
export function PublicOnly({ children }) {
  const { user, loading } = useAuth()

  if (loading) return <CheckingScreen />
  if (user !== null) return <Navigate to="/" replace />
  return children
}