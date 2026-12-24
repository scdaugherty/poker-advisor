# Poker Advisor

Silent, tap-first Texas Hold'em No-Limit bet advisor Progressive Web App. Built for a secondary tablet at a private home game (with the table's approval). Enter hole cards, board cards, pot, bet, and stacks with taps only — no keyboard and no voice input.

The app estimates heads-up equity with Monte Carlo simulation (`phe` hand evaluator), then recommends **Fold**, **Call/Check**, or **Raise/Bet** with pot odds, confidence, and a one-line rationale.

Live app: [https://scdaugherty.github.io/poker-advisor/](https://scdaugherty.github.io/poker-advisor/)

## Local development

```bash
npm install
npm run dev
```

Open the printed local URL on the tablet or a desktop browser.

## Tests

```bash
npm test
npm run typecheck
```

Unit tests cover the hand evaluator, seeded Monte Carlo equity, and decision logic. UI tests cover the card grid, New Hand reset, and recommendation banner.

## Production build

```bash
npm run build
npm run preview
```

`npm run build` typechecks, then writes a static client bundle to `dist/`, including the web app manifest and service worker.

## Add to a tablet / iOS Home Screen

1. On the tablet, open [https://scdaugherty.github.io/poker-advisor/](https://scdaugherty.github.io/poker-advisor/) in Safari (iPad / iPhone) or the tablet browser. GitHub Pages serves the app over HTTPS, which iOS requires for Add to Home Screen.
2. Tap the Share button, then **Add to Home Screen**.
3. Launch **Poker Advisor** from the Home Screen. After the first load, the service worker caches the app so it can run offline.

On Android / Fire tablets, open the same URL and use the browser menu **Install app** or **Add to Home screen**.

Pushes to `main` rebuild and redeploy the live site through GitHub Actions.

## Architecture

- `src/engine/evaluator.ts` — typed cards and 5-to-7 card Hold'em evaluation via `phe`
- `src/engine/equity.ts` — seeded Monte Carlo equity, exact river enumeration, `numOpponents` ready for multiway
- `src/engine/decision.ts` — pot odds, SPR / implied-odds adjustments, Fold/Call/Raise
- UI is tap-only: 52-card grid, slot clearing, chip increments, and pot-fraction presets

v1 is heads-up versus a random opponent hand. Later versions can add ranges, tendencies, and street-by-street tracking without rewriting the evaluator or equity layers.
