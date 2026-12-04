import { useState } from 'react'
import { toDateText } from '../utils/date'
import { calculateMonthlySummary, getBudgetStatus } from '../utils/summary'
import { useNavigate } from 'react-router-dom'
import { logOut } from '../auth/authService'
import { useAuth } from '../auth/useAuth'

// 샘플 내역: 오늘 날짜 3개 + 지난 달 날짜 1개
const today = new Date()
const lastMonthDay = new Date(today.getFullYear(), today.getMonth() - 1, 15)

const initialEntries = [
  { id: 1, type: 'income', amount: 200000, category: '용돈', memo: '이번 달 용돈', date: toDateText(today) },
  { id: 2, type: 'expense', amount: 12000, category: '식비', memo: '점심', date: toDateText(today) },
  { id: 3, type: 'expense', amount: 4500, category: '식비', memo: '카페', date: toDateText(today) },
  { id: 4, type: 'expense', amount: 30000, category: '문화', memo: '지난 달 영화와 책', date: toDateText(lastMonthDay) },
]

// 예산 상태 글자 -> 색 이름표
const statusClass = {
  정상: 'status-ok',
  주의: 'status-warn',
  초과: 'status-over',
}

function MainPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [logoutError, setLogoutError] = useState('')

  async function handleLogout() {
    try {
      await logOut()
      navigate('/login')
    } catch {
      setLogoutError('로그아웃에 실패했어요. 다시 시도해 주세요')
    }
  }
  const [entries, setEntries] = useState(initialEntries)
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('식비')
  const [memo, setMemo] = useState('')
  const [error, setError] = useState('')

  // 예산: 아직 정하지 않았으면 null
  const [budget, setBudget] = useState(null)
  const [budgetInput, setBudgetInput] = useState('')
  const [budgetError, setBudgetError] = useState('')

  // 계산은 utils 파일의 함수에게 맡긴다
  const thisMonth = toDateText(new Date()).slice(0, 7)
  const { incomeTotal, expenseTotal, balance } = calculateMonthlySummary(entries, thisMonth)
  const budgetResult = getBudgetStatus(expenseTotal, budget)

  function handleSubmit(e) {
    e.preventDefault()
    const value = Number(amount)
    if (amount.trim() === '' || !Number.isFinite(value) || value <= 0) {
      setError('금액은 0보다 큰 숫자로 입력하세요')
      return
    }
    setError('')
    const newEntry = {
      id: Date.now(),
      type,
      amount: value,
      category,
      memo,
      date: toDateText(new Date()),
    }
    setEntries([...entries, newEntry])
    setAmount('')
    setMemo('')
  }

  function handleBudgetSubmit(e) {
    e.preventDefault()
    const value = Number(budgetInput)
    if (budgetInput.trim() === '' || !Number.isFinite(value) || value <= 0) {
      setBudgetError('예산은 0보다 큰 숫자로 입력하세요')
      return
    }
    setBudgetError('')
    setBudget(value)
    setBudgetInput('')
  }

  return (
    <div className="page">
        <div className="page-header">
        <h1>나의 지출 노트</h1>
        <div className="user-box">
          <span className="label">{user ? user.email : ''}</span>
          <button type="button" className="logout-button" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </div>
      {logoutError && <p className="error">{logoutError}</p>}

      <section className="card">
        <h2>{thisMonth} 요약</h2>
        <div className="summary">
          <div className="summary-item">
            <span className="label">수입 합계</span>
            <strong className="income">{incomeTotal.toLocaleString()}원</strong>
          </div>
          <div className="summary-item">
            <span className="label">지출 합계</span>
            <strong className="expense">{expenseTotal.toLocaleString()}원</strong>
          </div>
          <div className="summary-item">
            <span className="label">잔액</span>
            <strong>{balance.toLocaleString()}원</strong>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>이번 달 예산</h2>
        <form className="form-row" onSubmit={handleBudgetSubmit}>
          <input
            value={budgetInput}
            onChange={(e) => {
              setBudgetInput(e.target.value)
              setBudgetError('')
            }}
            placeholder="월 예산 (예: 300000)"
          />
          <button type="submit">예산 정하기</button>
        </form>
        {budgetError && <p className="error">{budgetError}</p>}
        {budgetResult === null ? (
          <p className="hint">아직 예산을 정하지 않았어요</p>
        ) : (
          <>
            <p>
              예산: {budget.toLocaleString()}원 / 남은 예산: {(budget - expenseTotal).toLocaleString()}원
            </p>
            <p>
              상태:{' '}
              <span className={`status ${statusClass[budgetResult.status]}`}>{budgetResult.status}</span>{' '}
              (예산의 {budgetResult.usedPercent}% 사용)
            </p>
          </>
        )}
      </section>

      <section className="card">
        <h2>내역 등록</h2>
        <form className="form-row" onSubmit={handleSubmit}>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="expense">지출</option>
            <option value="income">수입</option>
          </select>
          <input
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              setError('')
            }}
            placeholder="금액 (예: 12000)"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>식비</option>
            <option>교통</option>
            <option>문화</option>
            <option>기타</option>
          </select>
          <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="메모" />
          <button type="submit">등록</button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="card">
        <h2>내역 목록</h2>
        {entries.length === 0 ? (
          <p className="hint">아직 등록한 내역이 없어요. 위에서 첫 내역을 등록해 보세요.</p>
        ) : (
          <ul className="entry-list">
            {entries.map((entry) => (
              <li key={entry.id} className="entry">
                <div className="entry-info">
                  <span className={entry.type === 'income' ? 'badge badge-income' : 'badge badge-expense'}>
                    {entry.type === 'income' ? '수입' : '지출'}
                  </span>
                  <span className="entry-category">{entry.category}</span>
                  {entry.memo !== '' && <span className="entry-memo">{entry.memo}</span>}
                  <div className="entry-date">{entry.date}</div>
                </div>
                <strong className={entry.type === 'income' ? 'income' : 'expense'}>
                  {entry.type === 'income' ? '+' : '-'}
                  {entry.amount.toLocaleString()}원
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default MainPage