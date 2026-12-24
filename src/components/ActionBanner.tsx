import type { Decision } from '../engine/decision.ts'
import type { EquityResult } from '../engine/equity.ts'

interface ActionBannerProps {
  decision: Decision | null
  equity: EquityResult | null
  pending: boolean
  ready: boolean
}

function formatPct(value: number | undefined): string {
  if (value === undefined) return '—'
  return `${value.toFixed(1)}%`
}

export function ActionBanner({ decision, equity, pending, ready }: ActionBannerProps) {
  const action = decision?.displayAction ?? (ready ? '…' : 'WAIT')
  const tone = decision?.action.toLowerCase() ?? 'idle'

  return (
    <section className={`banner banner-${tone}`} aria-live="polite" data-testid="action-banner">
      <div className="banner-action" data-testid="recommended-action">
        {action}
        {decision?.raiseAmount != null && decision.action === 'RAISE' ? (
          <span className="banner-raise"> {decision.raiseAmount}</span>
        ) : null}
      </div>
      <div className="banner-metrics">
        <div>
          <span>Equity</span>
          <strong data-testid="equity-pct">{formatPct(equity?.equityPct)}</strong>
        </div>
        <div>
          <span>Win / Tie</span>
          <strong>
            {equity ? `${equity.winPct.toFixed(1)} / ${equity.tiePct.toFixed(1)}` : '—'}
          </strong>
        </div>
        <div>
          <span>Pot odds</span>
          <strong data-testid="pot-odds-pct">{decision ? `${decision.potOddsPct.toFixed(1)}%` : '—'}</strong>
        </div>
        <div>
          <span>Confidence</span>
          <strong data-testid="confidence-pct">{decision ? `${decision.confidence}%` : '—'}</strong>
        </div>
      </div>
      <p className="banner-rationale" data-testid="rationale">
        {!ready
          ? 'Tap 2 hole cards to get a recommendation. Flop, turn, and river refine equity.'
          : pending
            ? 'Updating equity…'
            : (decision?.rationale ?? '')}
      </p>
    </section>
  )
}
