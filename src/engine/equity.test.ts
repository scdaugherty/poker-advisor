import { describe, expect, it } from 'vitest'
import { parseCard } from './cards.ts'
import { estimateEquity } from './equity.ts'

function cards(list: string) {
  return list.split(' ').map(parseCard)
}

describe('Monte Carlo equity', () => {
  it('puts AA vs random preflop near 85% with a seeded RNG', () => {
    const result = estimateEquity({
      hole: [parseCard('Ah'), parseCard('Ad')],
      board: [],
      trials: 4000,
      seed: 42,
    })
    expect(result.equityPct).toBeGreaterThan(82)
    expect(result.equityPct).toBeLessThan(88)
    expect(result.trials).toBe(4000)
    expect(result.elapsedMs).toBeGreaterThanOrEqual(0)
    expect(result.elapsedMs).toBeLessThan(150)
  })

  it('puts a made nut flush on the flop near 95-100%', () => {
    const result = estimateEquity({
      hole: [parseCard('Ah'), parseCard('Kh')],
      board: cards('Qh 7h 2h'),
      trials: 3000,
      seed: 7,
    })
    expect(result.equityPct).toBeGreaterThan(94)
    expect(result.equityPct).toBeLessThanOrEqual(100)
  })

  it('puts an open-ended straight/flush draw on the flop in a plausible range', () => {
    const result = estimateEquity({
      hole: [parseCard('9h'), parseCard('8h')],
      board: cards('7h 6c 2h'),
      trials: 4000,
      seed: 99,
    })
    expect(result.equityPct).toBeGreaterThan(40)
    expect(result.equityPct).toBeLessThan(70)
  })

  it('computes exact river equity', () => {
    const result = estimateEquity({
      hole: [parseCard('Ah'), parseCard('Ad')],
      board: cards('Ac 7d 2s 9h 3c'),
    })
    expect(result.exact).toBe(true)
    expect(result.trials).toBe(990)
    expect(result.equityPct).toBeGreaterThan(95)
  })

  it('is deterministic for the same seed', () => {
    const input = {
      hole: [parseCard('Kh'), parseCard('Kd')] as [ReturnType<typeof parseCard>, ReturnType<typeof parseCard>],
      board: cards('2c 7d 9s'),
      trials: 500,
      seed: 123,
    }
    expect(estimateEquity(input).equityPct).toBe(estimateEquity(input).equityPct)
  })
})
