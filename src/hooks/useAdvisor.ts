import { useMemo } from 'react'
import { boardCards, holeCards, isBoardReady, streetFromBoard } from '../engine/cards.ts'
import { decide, type Decision } from '../engine/decision.ts'
import { DEFAULT_TRIALS, estimateEquity, type EquityResult } from '../engine/equity.ts'
import type { HandState } from '../state/handReducer.ts'

export interface AdvisorSnapshot {
  equity: EquityResult | null
  decision: Decision | null
  pending: boolean
  street: ReturnType<typeof streetFromBoard>
}

export function useAdvisor(state: HandState): AdvisorSnapshot {
  const hole = useMemo(() => holeCards(state.slots), [state.slots])
  const board = useMemo(() => boardCards(state.slots), [state.slots])
  const street = streetFromBoard(board)
  const ready = Boolean(hole && isBoardReady(board))

  const equity = useMemo(() => {
    if (!hole || !ready) return null
    return estimateEquity({
      hole,
      board,
      numOpponents: state.opponents.length,
      trials: DEFAULT_TRIALS,
    })
  }, [hole, board, ready, state.opponents.length])

  const decision = useMemo(() => {
    if (!equity) return null
    return decide({
      equityPct: equity.equityPct,
      pot: state.pot,
      betToCall: state.betToCall,
      heroStack: state.heroStack,
      effectiveStack: state.effectiveStack,
      street,
      position: state.position,
      numOpponents: state.opponents.length,
    })
  }, [
    equity,
    state.pot,
    state.betToCall,
    state.heroStack,
    state.effectiveStack,
    street,
    state.position,
    state.opponents.length,
  ])

  return { equity, decision, pending: false, street }
}
