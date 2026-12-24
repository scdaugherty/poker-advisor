export type Street = 'preflop' | 'flop' | 'turn' | 'river'
export type Position = 'IP' | 'OOP'
export type Action = 'FOLD' | 'CALL' | 'RAISE'

export interface DecisionInput {
  equityPct: number
  pot: number
  betToCall: number
  heroStack: number
  effectiveStack: number
  street: Street
  position: Position
  numOpponents?: number
}

export interface Decision {
  action: Action
  displayAction: 'FOLD' | 'CALL' | 'CHECK' | 'RAISE' | 'BET' | 'ALL-IN'
  raiseAmount: number | null
  potOddsPct: number
  requiredEquityPct: number
  spr: number
  confidence: number
  rationale: string
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function roundChip(value: number): number {
  if (value >= 100) return Math.round(value)
  if (value >= 10) return Math.round(value * 2) / 2
  return Math.round(value * 10) / 10
}

export function potOdds(pot: number, betToCall: number): number {
  if (betToCall <= 0) return 0
  const denom = Math.max(0, pot) + betToCall
  if (denom <= 0) return 1
  return betToCall / denom
}

function streetBonus(street: Street): number {
  switch (street) {
    case 'river':
      return 16
    case 'turn':
      return 10
    case 'flop':
      return 6
    default:
      return 0
  }
}

function formatPct(value: number): string {
  return `${Math.round(value)}%`
}

function formatChips(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export function decide(input: DecisionInput): Decision {
  const equity = clamp(input.equityPct, 0, 100) / 100
  const pot = Math.max(0, input.pot)
  const betToCall = Math.max(0, input.betToCall)
  const heroStack = Math.max(0, input.heroStack)
  const effectiveStack = Math.max(0, input.effectiveStack || heroStack)
  const numOpponents = input.numOpponents ?? 1
  const odds = potOdds(pot, betToCall)
  const spr = pot > 0 ? effectiveStack / pot : effectiveStack
  const oopPenalty = input.position === 'OOP' ? 0.025 : 0
  const multiwayPenalty = Math.max(0, numOpponents - 1) * 0.04
  const impliedCredit = betToCall > 0 && spr >= 8 ? 0.03 : betToCall > 0 && spr >= 4 ? 0.015 : 0
  const required = clamp(odds + oopPenalty + multiwayPenalty - impliedCredit, 0, 0.95)
  const canCheck = betToCall <= 0
  const facingAllIn = betToCall >= heroStack && heroStack > 0

  let action: Action
  let raiseAmount: number | null = null
  let rationale: string

  if (heroStack <= 0) {
    action = canCheck ? 'CALL' : 'FOLD'
    rationale = canCheck ? 'No chips left; check.' : 'No chips left to continue.'
  } else if (canCheck) {
    const valueThreshold = 0.58 + oopPenalty + multiwayPenalty
    if (equity >= valueThreshold) {
      action = 'RAISE'
      const fraction = equity >= 0.75 || spr < 1.8 ? 2 / 3 : 0.5
      const raw = pot > 0 ? Math.max(1, pot * fraction) : Math.max(1, heroStack * 0.08)
      raiseAmount = roundChip(Math.min(heroStack, raw))
      const sizeLabel = spr < 1.8 || raiseAmount >= heroStack ? 'all-in' : fraction >= 2 / 3 ? '2/3 pot' : '1/2 pot'
      rationale = `Equity ${formatPct(input.equityPct)} with no bet; value bet ${sizeLabel}.`
    } else {
      action = 'CALL'
      rationale = `No bet to call; check with ${formatPct(input.equityPct)} equity.`
    }
  } else if (facingAllIn) {
    if (equity + 1e-9 >= required) {
      action = 'CALL'
      rationale = `Equity ${formatPct(input.equityPct)} covers ${formatPct(odds * 100)} pot odds; call all-in.`
    } else {
      action = 'FOLD'
      rationale = `Equity ${formatPct(input.equityPct)} is below ${formatPct(odds * 100)} pot odds; fold.`
    }
  } else if (equity + 1e-9 < required) {
    action = 'FOLD'
    rationale = `Equity ${formatPct(input.equityPct)} is below ${formatPct(odds * 100)} pot odds; fold.`
  } else if (equity >= required + 0.15 && equity >= 0.55) {
    action = 'RAISE'
    const fraction = equity >= 0.78 || spr < 2 ? 1 : 2 / 3
    const potAfterCall = pot + betToCall
    const raiseTo = betToCall + fraction * potAfterCall
    raiseAmount = roundChip(Math.min(heroStack, Math.max(betToCall + 1, raiseTo)))
    if (raiseAmount <= betToCall || heroStack <= betToCall) {
      action = 'CALL'
      raiseAmount = null
      rationale = `Equity ${formatPct(input.equityPct)} beats ${formatPct(odds * 100)} pot odds; call.`
    } else {
      const sizeLabel = raiseAmount >= heroStack ? 'all-in' : fraction >= 1 ? 'pot' : '2/3 pot'
      rationale = `Equity ${formatPct(input.equityPct)} beats ${formatPct(odds * 100)} pot odds; value raise ${sizeLabel}.`
    }
  } else {
    action = 'CALL'
    rationale = `Equity ${formatPct(input.equityPct)} covers ${formatPct(odds * 100)} pot odds; call.`
  }

  if (raiseAmount !== null) {
    raiseAmount = Math.min(heroStack, raiseAmount)
  }

  const edge = canCheck ? equity - (0.58 + oopPenalty + multiwayPenalty) : equity - required
  const closeness = Math.abs(edge)
  let confidence = 50 + closeness * 180 + streetBonus(input.street)
  if (action === 'FOLD' && equity < odds - 0.12) confidence += 8
  if (action === 'RAISE' && equity > 0.7) confidence += 6
  confidence = clamp(Math.round(confidence), 0, 100)

  let displayAction: Decision['displayAction']
  if (action === 'FOLD') displayAction = 'FOLD'
  else if (action === 'CALL') displayAction = canCheck ? 'CHECK' : facingAllIn || betToCall >= heroStack ? 'ALL-IN' : 'CALL'
  else if (raiseAmount !== null && raiseAmount >= heroStack) displayAction = 'ALL-IN'
  else displayAction = canCheck ? 'BET' : 'RAISE'

  if (displayAction === 'ALL-IN' && raiseAmount === null && action === 'CALL') {
    rationale = rationale.replace('call all-in', `call all-in ${formatChips(Math.min(betToCall, heroStack))}`)
  }

  return {
    action,
    displayAction,
    raiseAmount,
    potOddsPct: odds * 100,
    requiredEquityPct: required * 100,
    spr,
    confidence,
    rationale,
  }
}
