export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'] as const
export const SUITS = ['s', 'h', 'd', 'c'] as const

export type Rank = (typeof RANKS)[number]
export type Suit = (typeof SUITS)[number]
export type Card = `${Rank}${Suit}`

export const RANK_LABELS: Record<Rank, string> = {
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  T: '10',
  J: 'J',
  Q: 'Q',
  K: 'K',
  A: 'A',
}

export const SUIT_LABELS: Record<Suit, string> = {
  s: 'spades',
  h: 'hearts',
  d: 'diamonds',
  c: 'clubs',
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
  s: '♠',
  h: '♥',
  d: '♦',
  c: '♣',
}

export const SLOT_ORDER = ['hole1', 'hole2', 'flop1', 'flop2', 'flop3', 'turn', 'river'] as const
export type SlotId = (typeof SLOT_ORDER)[number]

export type SlotMap = Record<SlotId, Card | null>

export function emptySlots(): SlotMap {
  return {
    hole1: null,
    hole2: null,
    flop1: null,
    flop2: null,
    flop3: null,
    turn: null,
    river: null,
  }
}

export function isRank(value: string): value is Rank {
  return (RANKS as readonly string[]).includes(value)
}

export function isSuit(value: string): value is Suit {
  return (SUITS as readonly string[]).includes(value)
}

export function parseCard(value: string): Card {
  const rank = value[0]?.toUpperCase() ?? ''
  const suit = value[1]?.toLowerCase() ?? ''
  if (!isRank(rank) || !isSuit(suit) || value.length !== 2) {
    throw new Error(`Invalid card: ${value}`)
  }
  return `${rank}${suit}`
}

export function cardRank(card: Card): Rank {
  return card[0] as Rank
}

export function cardSuit(card: Card): Suit {
  return card[1] as Suit
}

export function cardLabel(card: Card): string {
  return `${RANK_LABELS[cardRank(card)]}${SUIT_SYMBOLS[cardSuit(card)]}`
}

export function cardAccessibleName(card: Card): string {
  const rank = cardRank(card)
  const rankName =
    rank === 'A' ? 'Ace' : rank === 'K' ? 'King' : rank === 'Q' ? 'Queen' : rank === 'J' ? 'Jack' : rank === 'T' ? 'Ten' : rank
  return `${rankName} of ${SUIT_LABELS[cardSuit(card)]}`
}

export const FULL_DECK: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => `${rank}${suit}` as Card))

export function remainingDeck(dead: Iterable<Card>): Card[] {
  const blocked = new Set(dead)
  return FULL_DECK.filter((card) => !blocked.has(card))
}

export function holeCards(slots: SlotMap): [Card, Card] | null {
  if (!slots.hole1 || !slots.hole2) return null
  return [slots.hole1, slots.hole2]
}

export function boardCards(slots: SlotMap): Card[] {
  const flop = [slots.flop1, slots.flop2, slots.flop3]
  const flopCount = flop.filter(Boolean).length
  if (flopCount === 0) return []
  if (flopCount < 3) return flop.filter((card): card is Card => card !== null)
  const board: Card[] = flop as Card[]
  if (slots.turn) board.push(slots.turn)
  if (slots.turn && slots.river) board.push(slots.river)
  return board
}

export function isBoardReady(board: Card[]): boolean {
  return board.length === 0 || board.length === 3 || board.length === 4 || board.length === 5
}

export function streetFromBoard(board: Card[]): 'preflop' | 'flop' | 'turn' | 'river' {
  if (board.length >= 5) return 'river'
  if (board.length === 4) return 'turn'
  if (board.length === 3) return 'flop'
  return 'preflop'
}

export function firstEmptySlot(slots: SlotMap): SlotId | null {
  return SLOT_ORDER.find((slot) => slots[slot] === null) ?? null
}

export function selectedCardSet(slots: SlotMap): Set<Card> {
  return new Set(SLOT_ORDER.map((slot) => slots[slot]).filter((card): card is Card => card !== null))
}
