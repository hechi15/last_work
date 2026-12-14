import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toDateText } from '../utils/date'
import { calculateMonthlySummary, getBudgetStatus } from '../utils/summary'
import { getBudgetState } from '../domain/budgetState'
import { logOut } from '../auth/authService'
import { useAuth } from '../auth/useAuth'
import { createEntry } from '../domain/entry'
import { canModify } from '../domain/entryRules'
import { sortNewestFirst, sortEntries, sortStrategies } from '../domain/sortEntries'
import { createFirestoreTransactionRepository } from '../repositories/transactionRepository'
import { createFirestoreBudgetRepository } from '../repositories/budgetRepository'

function MainPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const uid = user ? user.uid : null
  const repository = useMemo(() => createFirestoreTransactionRepository(), [])
  const budgetRepository = useMemo(() => createFirestoreBudgetRepository(), [])
  const [logoutError, setLogoutError] = useState('')

  // 내역: Firestore에서 불러온다
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [actionError, setActionError] = useState('')
  const [sortKey, setSortKey] = useState('newest')

  // 등록/수정 입력칸 (editingId가 null이면 등록, 값이 있으면 그 내역을 수정하는 중)
  const [editingId, setEditingId] = useState(null)
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('식비')
  const [date, setDate] = useState(toDateText(new Date()))
  const [memo, setMemo] = useState('')
  const [error, setError] = useState('')

  // 예산: 아직 정하지 않았으면 null (Firestore에서 불러온다)
  const [budget, setBudget] = useState(null)
  const [budgetInput, setBudgetInput] = useState('')
  const [budgetError, setBudgetError] = useState('')
  const [budgetSaving, setBudgetSaving] = useState(false)

  // 로그인한 사람의 내역을 불러온다
  useEffect(() => {
    if (uid === null) return undefined
    let cancelled = false
    repository
      .list(uid)
      .then((list) => {
        if (cancelled) return
        setEntries(list)
        setLoadError('')
      })
      .catch(() => {
        if (cancelled) return
        setLoadError('내역을 불러오지 못했어요. 새로고침해 주세요')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [repository, uid])

  // 로그인한 사람의 이번 달 예산을 불러온다
  useEffect(() => {
    if (uid === null) return undefined
    let cancelled = false
    const month = toDateText(new Date()).slice(0, 7)
    budgetRepository
      .get(uid, month)
      .then((savedBudget) => {
        if (!cancelled) setBudget(savedBudget)
      })
      .catch(() => {
        if (!cancelled) setBudgetError('예산을 불러오지 못했어요. 새로고침해 주세요')
      })
    return () => {
      cancelled = true
    }
  }, [budgetRepository, uid])

  // 계산은 utils 파일의 함수에게 맡긴다
  const thisMonth = toDateText(new Date()).slice(0, 7)
  const { incomeTotal, expenseTotal, balance } = calculateMonthlySummary(entries, thisMonth)
  const budgetResult = getBudgetStatus(expenseTotal, budget)
  const budgetState = budget === null ? null : getBudgetState(expenseTotal, budget)
  // 정렬은 화면에 보여 줄 때만 한다 (고른 정렬 방법은 Strategy가 맡는다)
  const sortedEntries = sortEntries(entries, sortKey)

  async function handleLogout() {
    try {
      await logOut()
      navigate('/login')
    } catch {
      setLogoutError('로그아웃에 실패했어요. 다시 시도해 주세요')
    }
  }

  function resetForm() {
    setEditingId(null)
    setType('expense')
    setAmount('')
    setCategory('식비')
    setDate(toDateText(new Date()))
    setMemo('')
    setError('')
    setSaveError('')
  }

  // 수정 버튼: 내역의 값을 입력칸에 채운다 (이번 달 내역만)
  function startEdit(entry) {
    if (!canModify(entry)) return
    setEditingId(entry.id)
    setType(entry.type)
    setAmount(String(entry.amount))
    setCategory(entry.category)
    setDate(entry.date)
    setMemo(entry.memo)
    setError('')
    setSaveError('')
    setActionError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (saving) return

    // 내역 만들기와 금액 검사는 Factory(createEntry)에게 맡긴다
    let entry
    try {
      entry = createEntry({ type, amount, category, memo, date: date === '' ? undefined : date })
    } catch (err) {
      setError(err.message)
      return
    }

    setError('')
    setSaveError('')
    setActionError('')
    setSaving(true)
    try {
      if (editingId === null) {
        const saved = await repository.add(uid, entry)
        setEntries((prev) => sortNewestFirst([...prev, saved]))
        setAmount('')
        setMemo('')
      } else {
        const target = entries.find((item) => item.id === editingId)
        if (!target || !canModify(target)) {
          setSaveError('지난 달 내역은 바꿀 수 없어요')
          return
        }
        await repository.update(editingId, entry)
        setEntries((prev) =>
          sortNewestFirst(prev.map((item) => (item.id === editingId ? { ...item, ...entry } : item))),
        )
        resetForm()
      }
    } catch {
      // 실패하면 목록을 바꾸지 않고 실패했다고 알려 준다
      setSaveError(
        editingId === null
          ? '저장하지 못했어요. 잠시 후 다시 시도해 주세요'
          : '수정하지 못했어요. 잠시 후 다시 시도해 주세요',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(entry) {
    if (!canModify(entry)) return
    if (!window.confirm('이 내역을 삭제할까요?')) return

    setActionError('')
    setSaving(true)
    try {
      await repository.remove(entry.id)
      setEntries((prev) => prev.filter((item) => item.id !== entry.id))
      if (editingId === entry.id) resetForm()
    } catch {
      setActionError('삭제하지 못했어요. 잠시 후 다시 시도해 주세요')
    } finally {
      setSaving(false)
    }
  }

  async function handleBudgetSubmit(e) {
    e.preventDefault()
    if (budgetSaving) return

    const value = Number(budgetInput)
    if (budgetInput.trim() === '' || !Number.isFinite(value) || value <= 0) {
      setBudgetError('예산은 0보다 큰 숫자로 입력하세요')
      return
    }

    setBudgetError('')
    setBudgetSaving(true)
    try {
      await budgetRepository.set(uid, thisMonth, value)
      setBudget(value)
      setBudgetInput('')
    } catch {
      // 저장에 실패하면 예산을 바꾸지 않고 실패했다고 알려 준다
      setBudgetError('예산을 저장하지 못했어요. 잠시 후 다시 시도해 주세요')
    } finally {
      setBudgetSaving(false)
    }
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
          <button type="submit" disabled={budgetSaving}>
            {budgetSaving ? '저장 중...' : '예산 정하기'}
          </button>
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
              <span className={`status ${budgetState.cssClass}`}>{budgetResult.status}</span>{' '}
              (예산의 {budgetResult.usedPercent}% 사용)
            </p>
          </>
        )}
      </section>

      <section className="card">
        <h2>{editingId === null ? '내역 등록' : '내역 수정'}</h2>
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
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="메모" />
          <button type="submit" disabled={saving}>
            {saving ? '저장 중...' : editingId === null ? '등록' : '수정 저장'}
          </button>
          {editingId !== null && (
            <button type="button" className="small-button" onClick={resetForm} disabled={saving}>
              취소
            </button>
          )}
        </form>
        {error && <p className="error">{error}</p>}
        {saveError && <p className="error">{saveError}</p>}
      </section>

      <section className="card">
        <h2>내역 목록</h2>
        <div className="form-row">
          <span className="label">정렬</span>
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
            {Object.entries(sortStrategies).map(([key, strategy]) => (
              <option key={key} value={key}>
                {strategy.label}
              </option>
            ))}
          </select>
        </div>
        {actionError && <p className="error">{actionError}</p>}
        {loading && <p className="hint">불러오는 중...</p>}
        {!loading && loadError && <p className="error">{loadError}</p>}
        {!loading && !loadError && entries.length === 0 && (
          <p className="hint">아직 등록한 내역이 없어요. 위에서 첫 내역을 등록해 보세요.</p>
        )}
        {!loading && !loadError && entries.length > 0 && (
          <ul className="entry-list">
            {sortedEntries.map((entry) => (
              <li key={entry.id} className="entry">
                <div className="entry-info">
                  <span className={entry.type === 'income' ? 'badge badge-income' : 'badge badge-expense'}>
                    {entry.type === 'income' ? '수입' : '지출'}
                  </span>
                  <span className="entry-category">{entry.category}</span>
                  {entry.memo !== '' && <span className="entry-memo">{entry.memo}</span>}
                  <div className="entry-date">{entry.date}</div>
                  {canModify(entry) ? (
                    <div className="entry-actions">
                      <button
                        type="button"
                        className="small-button"
                        onClick={() => startEdit(entry)}
                        disabled={saving}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="small-button danger-button"
                        onClick={() => handleDelete(entry)}
                        disabled={saving}
                      >
                        삭제
                      </button>
                    </div>
                  ) : (
                    <div className="entry-locked">지난 달 내역은 바꿀 수 없어요</div>
                  )}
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