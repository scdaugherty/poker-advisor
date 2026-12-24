import { type Card, remainingDeck } from './cards.ts'
import { evaluateScore } from './evaluator.ts'
import { createRng, drawCards, type Rng } from './rng.ts'

export interface EquityInput {
  hole: [Card, Card]
  board: Card[]
  numOpponents?: number
  trials?: number
  seed?: number
}

export interface EquityResult {
  winPct: number
  tiePct: number
  equityPct: number
  trials: number
  elapsedMs: number
  exact: boolean
}

const DEFAULT_TRIALS = 4000

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now()
}

function showdown(
  heroHole: [Card, Card],
  board: Card[],
  opponentHoles: Card[][],
): { win: boolean; tie: boolean; share: number } {
  const heroScore = evaluateScore([...heroHole, ...board])
  const oppScores = opponentHoles.map((hole) => evaluateScore([...hole, ...board]))
  const bestOpp = Math.min(...oppScores)
  if (heroScore < bestOpp) {
    return { win: true, tie: false, share: 1 }
  }
  if (heroScore > bestOpp) {
    return { win: false, tie: false, share: 0 }
  }
  const tiedOpponents = oppScores.filter((score) => score === heroScore).length
  return { win: false, tie: true, share: 1 / (tiedOpponents + 1) }
}

function combinations2(cards: Card[]): Array<[Card, Card]> {
  const combos: Array<[Card, Card]> = []
  for (let i = 0; i < cards.length; i += 1) {
    for (let j = i + 1; j < cards.length; j += 1) {
      combos.push([cards[i], cards[j]])
    }
  }
  return combos
}

function enumerateRiver(hole: [Card, Card], board: Card[], numOpponents: number): EquityResult {
  const started = nowMs()
  const deck = remainingDeck([...hole, ...board])

  if (numOpponents !== 1) {
    return monteCarlo({ hole, board, numOpponents, trials: DEFAULT_TRIALS })
  }

  let wins = 0
  let ties = 0
  let equityShare = 0
  const combos = combinations2(deck)
  for (const villain of combos) {
    const result = showdown(hole, board, [villain])
    if (result.win) wins += 1
    if (result.tie) ties += 1
    equityShare += result.share
  }

  const trials = combos.length
  return {
    winPct: (wins / trials) * 100,
    tiePct: (ties / trials) * 100,
    equityPct: (equityShare / trials) * 100,
    trials,
    elapsedMs: nowMs() - started,
    exact: true,
  }
}

function dealTrial(
  hole: [Card, Card],
  board: Card[],
  numOpponents: number,
  rng: Rng,
): { win: boolean; tie: boolean; share: number } {
  const needBoard = 5 - board.length
  const needCards = needBoard + numOpponents * 2
  const deck = remainingDeck([...hole, ...board])
  const drawn = drawCards(deck, needCards, rng)
  const fullBoard = board.concat(drawn.slice(0, needBoard))
  const opponents: Card[][] = []
  let offset = needBoard
  for (let i = 0; i < numOpponents; i += 1) {
    opponents.push([drawn[offset], drawn[offset + 1]])
    offset += 2
  }
  return showdown(hole, fullBoard, opponents)
}

export function monteCarlo(input: EquityInput): EquityResult {
  const started = nowMs()
  const numOpponents = input.numOpponents ?? 1
  const trials = input.trials ?? DEFAULT_TRIALS
  const rng = createRng(input.seed)

  if (numOpponents < 1) {
    throw new Error('numOpponents must be at least 1')
  }
  if (input.hole[0] === input.hole[1]) {
    throw new Error('Hole cards must be unique')
  }

  let wins = 0
  let ties = 0
  let equityShare = 0
  for (let i = 0; i < trials; i += 1) {
    const result = dealTrial(input.hole, input.board, numOpponents, rng)
    if (result.win) wins += 1
    if (result.tie) ties += 1
    equityShare += result.share
  }

  return {
    winPct: (wins / trials) * 100,
    tiePct: (ties / trials) * 100,
    equityPct: (equityShare / trials) * 100,
    trials,
    elapsedMs: nowMs() - started,
    exact: false,
  }
}

export function estimateEquity(input: EquityInput): EquityResult {
  const board = input.board
  if (board.length === 5) {
    return enumerateRiver(input.hole, board, input.numOpponents ?? 1)
  }
  return monteCarlo(input)
}

export { DEFAULT_TRIALS }
