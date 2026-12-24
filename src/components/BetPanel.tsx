import type { HandState, MoneyField } from '../state/handReducer.ts'

const FIELDS: Array<{ id: MoneyField; label: string }> = [
  { id: 'pot', label: 'Pot' },
  { id: 'betToCall', label: 'To call' },
  { id: 'heroStack', label: 'Stack' },
  { id: 'effectiveStack', label: 'Eff. stack' },
]

const INCREMENTS = [-25, -5, -1, 1, 5, 25, 100]

interface BetPanelProps {
  state: HandState
  onSelectField: (field: MoneyField) => void
  onNudge: (delta: number) => void
  onPreset: (fraction: number | 'allin' | 'check') => void
  onClearBets: () => void
  onTogglePosition: () => void
}

export function BetPanel({
  state,
  onSelectField,
  onNudge,
  onPreset,
  onClearBets,
  onTogglePosition,
}: BetPanelProps) {
  return (
    <section className="bet-panel" data-testid="bet-panel">
      <div className="field-row">
        {FIELDS.map((field) => (
          <button
            key={field.id}
            type="button"
            className={`money-field ${state.activeField === field.id ? 'is-active' : ''}`}
            onClick={() => onSelectField(field.id)}
            data-testid={`field-${field.id}`}
          >
            <span>{field.label}</span>
            <strong>{state[field.id]}</strong>
          </button>
        ))}
      </div>

      <div className="chip-row" aria-label="Chip increments">
        {INCREMENTS.map((delta) => (
          <button key={delta} type="button" className="chip-btn" onClick={() => onNudge(delta)}>
            {delta > 0 ? `+${delta}` : delta}
          </button>
        ))}
      </div>

      <div className="preset-row" aria-label="Bet presets">
        <button type="button" className="preset-btn" onClick={() => onPreset('check')} data-testid="preset-check">
          Check / 0
        </button>
        <button type="button" className="preset-btn" onClick={() => onPreset(1 / 3)}>
          1/3 Pot
        </button>
        <button type="button" className="preset-btn" onClick={() => onPreset(1 / 2)} data-testid="preset-half">
          1/2 Pot
        </button>
        <button type="button" className="preset-btn" onClick={() => onPreset(2 / 3)}>
          2/3 Pot
        </button>
        <button type="button" className="preset-btn" onClick={() => onPreset(1)}>
          Pot
        </button>
        <button type="button" className="preset-btn" onClick={() => onPreset('allin')}>
          All-In
        </button>
        <button type="button" className="preset-btn preset-clear" onClick={onClearBets}>
          Clear bets
        </button>
      </div>

      <div className="meta-row">
        <button type="button" className="toggle-btn" onClick={onTogglePosition} data-testid="position-toggle">
          {state.position === 'IP' ? 'In Position' : 'Out of Position'}
        </button>
        <div className="badge" data-testid="heads-up-badge">
          Heads-up · {state.opponents.length} opponent
        </div>
      </div>
    </section>
  )
}
