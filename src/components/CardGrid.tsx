import {
  cardAccessibleName,
  FULL_DECK,
  RANK_LABELS,
  SUIT_SYMBOLS,
  type Card,
  cardRank,
  cardSuit,
} from '../engine/cards.ts'

interface CardGridProps {
  selected: Set<Card>
  onTap: (card: Card) => void
}

export function CardGrid({ selected, onTap }: CardGridProps) {
  return (
    <div className="card-grid" role="grid" aria-label="52 card picker" data-testid="card-grid">
      {FULL_DECK.map((card) => {
        const locked = selected.has(card)
        const suit = cardSuit(card)
        return (
          <button
            key={card}
            type="button"
            className={`playing-card suit-${suit} ${locked ? 'is-locked' : ''}`}
            disabled={locked}
            onClick={() => onTap(card)}
            aria-label={locked ? `${cardAccessibleName(card)} selected` : cardAccessibleName(card)}
            data-testid={`card-${card}`}
          >
            <span>{RANK_LABELS[cardRank(card)]}</span>
            <span>{SUIT_SYMBOLS[suit]}</span>
          </button>
        )
      })}
    </div>
  )
}
