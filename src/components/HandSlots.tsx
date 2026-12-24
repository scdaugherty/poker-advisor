import {
  cardLabel,
  SLOT_ORDER,
  type SlotId,
  type SlotMap,
} from '../engine/cards.ts'

const SLOT_TITLES: Record<SlotId, string> = {
  hole1: 'Hole 1',
  hole2: 'Hole 2',
  flop1: 'Flop 1',
  flop2: 'Flop 2',
  flop3: 'Flop 3',
  turn: 'Turn',
  river: 'River',
}

interface HandSlotsProps {
  slots: SlotMap
  onClear: (slot: SlotId) => void
}

export function HandSlots({ slots, onClear }: HandSlotsProps) {
  return (
    <div className="slots" data-testid="hand-slots">
      {SLOT_ORDER.map((slot) => {
        const card = slots[slot]
        return (
          <button
            key={slot}
            type="button"
            className={`slot ${card ? 'slot-filled' : ''} ${slot.startsWith('hole') ? 'slot-hole' : ''}`}
            onClick={() => onClear(slot)}
            aria-label={card ? `Clear ${SLOT_TITLES[slot]} ${cardLabel(card)}` : `${SLOT_TITLES[slot]} empty`}
            data-testid={`slot-${slot}`}
          >
            <span className="slot-title">{SLOT_TITLES[slot]}</span>
            <span className="slot-card">{card ? cardLabel(card) : '·'}</span>
          </button>
        )
      })}
    </div>
  )
}
