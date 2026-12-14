import { describe, it, expect } from 'vitest'
import { getBudgetState } from './budgetState'

describe('getBudgetState (예산이 1000원일 때)', () => {
  it('지출 0원은 정상이다', () => {
    expect(getBudgetState(0, 1000).name).toBe('정상')
  })

  it('69.9%(699원)는 정상이다', () => {
    expect(getBudgetState(699, 1000).name).toBe('정상')
  })

  it('70%(700원)부터 주의이다', () => {
    expect(getBudgetState(700, 1000).name).toBe('주의')
  })

  it('100%(1000원)는 아직 주의이다', () => {
    expect(getBudgetState(1000, 1000).name).toBe('주의')
  })

  it('100.1%(1001원)는 초과이다', () => {
    expect(getBudgetState(1001, 1000).name).toBe('초과')
  })

  it('상태마다 화면 색 이름표를 가진다', () => {
    expect(getBudgetState(0, 1000).cssClass).toBe('status-ok')
    expect(getBudgetState(700, 1000).cssClass).toBe('status-warn')
    expect(getBudgetState(1001, 1000).cssClass).toBe('status-over')
  })
})