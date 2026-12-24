import { useMemo, useReducer } from 'react'
import { ActionBanner } from './components/ActionBanner.tsx'
import { BetPanel } from './components/BetPanel.tsx'
import { CardGrid } from './components/CardGrid.tsx'
import { HandSlots } from './components/HandSlots.tsx'
import { boardCards, holeCards, isBoardReady, selectedCardSet } from './engine/cards.ts'
import { useAdvisor } from './hooks/useAdvisor.ts'
import { DEFAULT_HAND, handReducer } from './state/handReducer.ts'
import './App.css'

export default function App() {
  const [state, dispatch] = useReducer(handReducer, DEFAULT_HAND)
  const advisor = useAdvisor(state)
  const selected = useMemo(() => selectedCardSet(state.slots), [state.slots])
  const hole = holeCards(state.slots)
  const board = boardCards(state.slots)
  const ready = Boolean(hole && isBoardReady(board))

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Silent table advisor</p>
          <h1>Poker Advisor</h1>
        </div>
        <button
          type="button"
          className="new-hand"
          onClick={() => dispatch({ type: 'newHand' })}
          data-testid="new-hand"
        >
          New Hand
        </button>
      </header>

      <ActionBanner
        decision={advisor.decision}
        equity={advisor.equity}
        pending={advisor.pending}
        ready={ready}
      />

      <HandSlots slots={state.slots} onClear={(slot) => dispatch({ type: 'clearSlot', slot })} />

      <div className="table-layout">
        <CardGrid selected={selected} onTap={(card) => dispatch({ type: 'tapCard', card })} />
        <BetPanel
          state={state}
          onSelectField={(field) => dispatch({ type: 'selectField', field })}
          onNudge={(delta) => dispatch({ type: 'nudgeField', delta })}
          onPreset={(fraction) => dispatch({ type: 'presetBet', fraction })}
          onClearBets={() => dispatch({ type: 'clearBets' })}
          onTogglePosition={() => dispatch({ type: 'togglePosition' })}
        />
      </div>
    </div>
  )
}
