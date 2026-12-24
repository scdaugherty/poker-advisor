import { describe, expect, it } from 'vitest'
import { parseCard } from './cards.ts'
import { compareHands, evaluateHand } from './evaluator.ts'

function cards(list: string) {
  return list.split(' ').map(parseCard)
}

describe('hand evaluator', () => {
  const ranked = [
    ['royal flush', 'Ah Kh Qh Jh Th 2c 3d'],
    ['straight flush', '9h 8h 7h 6h 5h 2c 3d'],
    ['quads', 'Ah Ad Ac As Kh 2c 3d'],
    ['full house', 'Ah Ad Ac Kh Kd 2c 3d'],
    ['flush', 'Ah Jh 9h 6h 3h 2c Kd'],
    ['straight', 'Ah Kd Qc Js Th 2c 3d'],
    ['trips', 'Ah Ad Ac Kh Qd 2c 3d'],
    ['two pair', 'Ah Ad Kh Kd Qc 2c 3d'],
    ['pair', 'Ah Ad Kh Qd Jc 2c 3d'],
    ['high card', 'Ah Kd Qc Js 9h 2c 3d'],
  ] as const

  it('ranks canonical 7-card categories from strongest to weakest', () => {
    const scores = ranked.map(([, hand]) => evaluateHand(cards(hand)))
    expect(scores[0].category).toBe('royal_flush')
    expect(scores[1].category).toBe('straight_flush')
    expect(scores[2].category).toBe('four_of_a_kind')
    expect(scores[3].category).toBe('full_house')
    expect(scores[4].category).toBe('flush')
    expect(scores[5].category).toBe('straight')
    expect(scores[6].category).toBe('three_of_a_kind')
    expect(scores[7].category).toBe('two_pair')
    expect(scores[8].category).toBe('one_pair')
    expect(scores[9].category).toBe('high_card')

    for (let i = 0; i < scores.length - 1; i += 1) {
      expect(scores[i].score).toBeLessThan(scores[i + 1].score)
    }
  })

  it('evaluates 5-card and 6-card boards', () => {
    const five = evaluateHand(cards('As Ks Qs Js Ts'))
    const six = evaluateHand(cards('As Ks Qs Js Ts 2d'))
    expect(five.category).toBe('royal_flush')
    expect(six.category).toBe('royal_flush')
    expect(compareHands(cards('As Ks Qs Js Ts'), cards('Ah Ad Ac As Kh'))).toBeGreaterThan(0)
  })

  it('detects the wheel straight', () => {
    const wheel = evaluateHand(cards('Ah 2c 3d 4s 5h'))
    expect(wheel.category).toBe('straight')
  })
})
