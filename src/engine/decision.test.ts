import { describe, expect, it } from 'vitest'
import { decide, potOdds } from './decision.ts'

const base = {
  pot: 100,
  betToCall: 50,
  heroStack: 200,
  effectiveStack: 200,
  street: 'flop' as const,
  position: 'IP' as const,
  numOpponents: 1,
}

describe('decision logic', () => {
  it('computes pot odds', () => {
    expect(potOdds(100, 50)).toBeCloseTo(1 / 3)
    expect(potOdds(75, 25)).toBeCloseTo(0.25)
    expect(potOdds(40, 0)).toBe(0)
  })

  it('folds when equity is well below pot odds', () => {
    const decision = decide({ ...base, equityPct: 12, betToCall: 80 })
    expect(decision.action).toBe('FOLD')
    expect(decision.potOddsPct).toBeGreaterThan(40)
  })

  it('calls on marginal positive-EV spots', () => {
    const decision = decide({ ...base, equityPct: 40, betToCall: 50 })
    expect(decision.potOddsPct).toBeCloseTo(33.333, 1)
    expect(decision.action).toBe('CALL')
  })

  it('raises on strong equity', () => {
    const decision = decide({ ...base, equityPct: 78, betToCall: 25 })
    expect(decision.action).toBe('RAISE')
    expect(decision.raiseAmount).toBeGreaterThan(25)
  })

  it('checks or value-bets when there is no bet to call', () => {
    const check = decide({ ...base, equityPct: 42, betToCall: 0 })
    const value = decide({ ...base, equityPct: 74, betToCall: 0 })
    expect(check.action).toBe('CALL')
    expect(check.displayAction).toBe('CHECK')
    expect(value.action).toBe('RAISE')
    expect(value.displayAction === 'BET' || value.displayAction === 'ALL-IN').toBe(true)
  })

  it('clamps raises to a short stack', () => {
    const decision = decide({
      ...base,
      equityPct: 88,
      betToCall: 20,
      heroStack: 30,
      effectiveStack: 30,
    })
    expect(decision.action).toBe('RAISE')
    expect(decision.raiseAmount).toBe(30)
    expect(decision.displayAction).toBe('ALL-IN')
  })

  it('keeps confidence inside 0-100', () => {
    const samples = [0, 12, 33, 50, 67, 88, 100].map((equityPct) =>
      decide({ ...base, equityPct }),
    )
    for (const decision of samples) {
      expect(decision.confidence).toBeGreaterThanOrEqual(0)
      expect(decision.confidence).toBeLessThanOrEqual(100)
    }
  })
})
