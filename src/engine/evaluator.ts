import { cardCodes, evaluateCardCodes, handRank, rankDescription } from 'phe'
import { type Card, parseCard } from './cards.ts'

export type HandCategory =
  | 'royal_flush'
  | 'straight_flush'
  | 'four_of_a_kind'
  | 'full_house'
  | 'flush'
  | 'straight'
  | 'three_of_a_kind'
  | 'two_pair'
  | 'one_pair'
  | 'high_card'

export interface HandStrength {
  /** phe strength: smaller is stronger. Royal flush is 1. */
  score: number
  category: HandCategory
  description: string
}

const CATEGORY_BY_RANK: HandCategory[] = [
  'straight_flush',
  'four_of_a_kind',
  'full_house',
  'flush',
  'straight',
  'three_of_a_kind',
  'two_pair',
  'one_pair',
  'high_card',
]

function isRoyalFlush(cards: Card[], category: HandCategory): boolean {
  if (category !== 'straight_flush') return false
  const suits = new Set(cards.map((card) => card[1]))
  if (suits.size !== 1 && cards.length > 5) {
    // 6-7 card boards: royal if any suit has A-K-Q-J-T
    for (const suit of ['s', 'h', 'd', 'c']) {
      const ranks = new Set(cards.filter((card) => card[1] === suit).map((card) => card[0]))
      if (['A', 'K', 'Q', 'J', 'T'].every((rank) => ranks.has(rank))) return true
    }
    return false
  }
  const ranks = new Set(cards.map((card) => card[0]))
  return ['A', 'K', 'Q', 'J', 'T'].every((rank) => ranks.has(rank))
}

export function evaluateHand(cards: readonly Card[]): HandStrength {
  if (cards.length < 5 || cards.length > 7) {
    throw new Error(`Texas Hold'em evaluation needs 5 to 7 cards, got ${cards.length}`)
  }
  const unique = new Set(cards)
  if (unique.size !== cards.length) {
    throw new Error('Hand contains duplicate cards')
  }

  const normalized = cards.map((card) => parseCard(card))
  const score = evaluateCardCodes(cardCodes(normalized))
  const rankIndex = handRank(score)
  let category = CATEGORY_BY_RANK[rankIndex] ?? 'high_card'
  if (isRoyalFlush(normalized, category)) {
    category = 'royal_flush'
  }

  return {
    score,
    category,
    description: category === 'royal_flush' ? 'Royal Flush' : (rankDescription[rankIndex] ?? 'High Card'),
  }
}

/** Positive if `hero` is stronger, negative if `villain` is stronger, 0 on a tie. */
export function compareHands(hero: readonly Card[], villain: readonly Card[]): number {
  return evaluateHand(villain).score - evaluateHand(hero).score
}

export function evaluateScore(cards: readonly Card[]): number {
  return evaluateCardCodes(cardCodes(cards as string[]))
}
