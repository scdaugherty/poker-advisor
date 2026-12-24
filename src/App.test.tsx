import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

async function tapCard(user: ReturnType<typeof userEvent.setup>, card: string) {
  await user.click(screen.getByTestId(`card-${card}`))
}

describe('advisor UI', () => {
  it('locks selected cards so duplicates are impossible and supports clearing slots', async () => {
    const user = userEvent.setup()
    render(<App />)

    await tapCard(user, 'As')
    expect(screen.getByTestId('card-As')).toBeDisabled()
    await tapCard(user, 'As')
    expect(screen.getByTestId('slot-hole1')).toHaveTextContent('A♠')
    expect(screen.getByTestId('slot-hole2')).toHaveTextContent('·')

    await user.click(screen.getByTestId('slot-hole1'))
    expect(screen.getByTestId('card-As')).not.toBeDisabled()
    await tapCard(user, 'Kh')
    expect(screen.getByTestId('slot-hole1')).toHaveTextContent('K♥')
  })

  it('resets cards and bets with one New Hand tap', async () => {
    const user = userEvent.setup()
    render(<App />)

    await tapCard(user, 'As')
    await tapCard(user, 'Kd')
    await user.click(screen.getByTestId('preset-half'))
    expect(screen.getByTestId('field-betToCall')).toHaveTextContent('5')

    await user.click(screen.getByTestId('new-hand'))
    expect(screen.getByTestId('slot-hole1')).toHaveTextContent('·')
    expect(screen.getByTestId('slot-hole2')).toHaveTextContent('·')
    expect(screen.getByTestId('card-As')).not.toBeDisabled()
    expect(screen.getByTestId('field-betToCall')).toHaveTextContent('0')
    expect(screen.getByTestId('field-pot')).toHaveTextContent('10')
  })

  it('renders a Fold/Call/Raise recommendation with equity and confidence after taps', async () => {
    const user = userEvent.setup()
    render(<App />)

    await tapCard(user, 'Ah')
    await tapCard(user, 'Ad')
    await tapCard(user, 'Kc')
    await tapCard(user, '7d')
    await tapCard(user, '2s')
    await user.click(screen.getByTestId('preset-half'))

    const action = await screen.findByTestId('recommended-action')
    expect(action.textContent).toMatch(/FOLD|CALL|RAISE|BET|ALL-IN|CHECK/)
    expect(screen.getByTestId('equity-pct').textContent).toMatch(/%/)
    expect(screen.getByTestId('confidence-pct').textContent).toMatch(/%/)
    expect(screen.getByTestId('pot-odds-pct').textContent).toMatch(/%/)
    expect(screen.getByTestId('rationale').textContent?.length).toBeGreaterThan(8)
  })
})
