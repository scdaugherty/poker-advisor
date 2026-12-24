import {
  type Card,
  emptySlots,
  firstEmptySlot,
  type SlotId,
  type SlotMap,
  selectedCardSet,
} from '../engine/cards.ts'
import type { Position } from '../engine/decision.ts'

export type MoneyField = 'pot' | 'betToCall' | 'heroStack' | 'effectiveStack'

export interface OpponentState {
  id: string
  stack: number
}

export interface HandState {
  slots: SlotMap
  pot: number
  betToCall: number
  heroStack: number
  effectiveStack: number
  position: Position
  opponents: OpponentState[]
  activeField: MoneyField
}

export const DEFAULT_HAND: HandState = {
  slots: emptySlots(),
  pot: 10,
  betToCall: 0,
  heroStack: 100,
  effectiveStack: 100,
  position: 'IP',
  opponents: [{ id: 'villain-1', stack: 100 }],
  activeField: 'pot',
}

export type HandAction =
  | { type: 'tapCard'; card: Card }
  | { type: 'clearSlot'; slot: SlotId }
  | { type: 'setField'; field: MoneyField; value: number }
  | { type: 'nudgeField'; delta: number }
  | { type: 'selectField'; field: MoneyField }
  | { type: 'presetBet'; fraction: number | 'allin' | 'check' }
  | { type: 'clearBets' }
  | { type: 'togglePosition' }
  | { type: 'newHand' }

function clampMoney(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0
  return Math.round(value * 10) / 10
}

export function handReducer(state: HandState, action: HandAction): HandState {
  switch (action.type) {
    case 'tapCard': {
      if (selectedCardSet(state.slots).has(action.card)) return state
      const slot = firstEmptySlot(state.slots)
      if (!slot) return state
      return { ...state, slots: { ...state.slots, [slot]: action.card } }
    }
    case 'clearSlot': {
      if (!state.slots[action.slot]) return state
      return { ...state, slots: { ...state.slots, [action.slot]: null } }
    }
    case 'setField': {
      const value = clampMoney(action.value)
      const next = { ...state, [action.field]: value }
      if (action.field === 'heroStack' || action.field === 'effectiveStack') {
        next.opponents = state.opponents.map((opponent, index) =>
          index === 0 ? { ...opponent, stack: action.field === 'effectiveStack' ? value : opponent.stack } : opponent,
        )
      }
      return next
    }
    case 'nudgeField': {
      const field = state.activeField
      return handReducer(state, { type: 'setField', field, value: state[field] + action.delta })
    }
    case 'selectField':
      return { ...state, activeField: action.field }
    case 'presetBet': {
      if (action.fraction === 'check') {
        return { ...state, betToCall: 0, activeField: 'betToCall' }
      }
      if (action.fraction === 'allin') {
        return { ...state, betToCall: state.effectiveStack, activeField: 'betToCall' }
      }
      return {
        ...state,
        betToCall: clampMoney(state.pot * action.fraction),
        activeField: 'betToCall',
      }
    }
    case 'clearBets':
      return { ...state, pot: 0, betToCall: 0, activeField: 'pot' }
    case 'togglePosition':
      return { ...state, position: state.position === 'IP' ? 'OOP' : 'IP' }
    case 'newHand':
      return {
        ...DEFAULT_HAND,
        heroStack: state.heroStack,
        effectiveStack: state.effectiveStack,
        position: state.position,
        opponents: state.opponents.map((opponent) => ({ ...opponent })),
      }
    default:
      return state
  }
}
