declare module 'phe' {
  export function evaluateCardCodes(cards: number[]): number
  export function evaluateCards(cards: string[]): number
  export function evaluateCardsFast(cards: string[]): number
  export function cardCodes(cards: string[]): number[]
  export function cardCode(rank: string, suit: string): number
  export function handRank(val: number): number
  export const rankDescription: string[]
  export const ranks: {
    STRAIGHT_FLUSH: number
    FOUR_OF_A_KIND: number
    FULL_HOUSE: number
    FLUSH: number
    STRAIGHT: number
    THREE_OF_A_KIND: number
    TWO_PAIR: number
    ONE_PAIR: number
    HIGH_CARD: number
  }
}
