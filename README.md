# Security Bundle Builder

A step-by-step builder for putting together a home security system: pick cameras, a plan, sensors and accessories, and watch the summary update next to you.

Built with React 19, TypeScript and Vite. No UI library — just CSS Modules.

## Getting started

Requires Node 22.12+.

```bash
npm install
npm run dev       # http://localhost:5173
```

Other scripts:

```bash
npm test          # unit + component tests (Vitest, Testing Library)
npm run build     # type-check and production build
npm run preview   # serve the production build
npm run lint
```

## How it's put together

```
src/
  data/catalog.json        products, steps, shipping, initial selection
  state/system.ts          reducer — quantities per line, active variant per product
  state/selectors.ts       derived data: review lines, step counts, totals
  state/SystemProvider.tsx wires the reducer + selectors into context
  lib/storage.ts           save / restore to localStorage
  components/
    Builder/               accordion steps
    ProductCard/           card + colour picker
    QuantityStepper/       shared by cards and the summary
    Review/                "Your security system" panel
    CheckoutDialog/
```

Everything on screen is rendered from `catalog.json`. Adding a product, a colour, or a whole step is a data change.

### State

The only state that matters is two maps:

- `quantities` keyed by line — `productId` for simple products, `productId:variantId` for products with colours. Each colour has its own count.
- `activeVariants` — which colour a card currently shows. The card's stepper reads and writes the active colour's line only, so switching from White to Black shows Black's count while White stays in the summary.

Everything else (review lines, the "N selected" counts, totals, savings, financing) is derived in `selectors.ts` and memoised in the provider. Cards and summary lines dispatch the same action, which is what keeps them in sync.

### Saving

"Save my system for later" writes the two maps to localStorage with a schema version. On load the saved data is checked against the current catalog — unknown products, removed colours or bad values are dropped instead of breaking the page. Saving is explicit (only on click), matching the copy on the link.

## Decisions and trade-offs

- **Sense Hub is derived, not stored.** It's marked `includedWith: "sensors"`, so it shows up (free, locked stepper) whenever there is at least one sensor and disappears otherwise.
- **Prices come from unit prices.** The mock shows the Pan v3 summary line as $57.98 / $47.98 for a quantity of 2, which doesn't match its $39.98 / $34.98 card price. I calculate everything from unit prices, so the initial total here is $209.87 instead of the mock's $187.89. Everything else in the summary matches.
- **Financing** is a simple 0% split over `financing.termMonths` from the data (10). The mock's "$19.19/mo" doesn't map to an obvious formula.
- **Steps 2–4** render the pre-selected plan, sensors and accessory as regular cards so every step has something in it when expanded.
- **"N selected"** counts distinct products, so two colours of the same camera count once.
- **Responsive:** two columns from 1100px; below that the summary moves under the builder and splits into two columns (items / totals with the guarantee copy) using a container query; under 640px the cards stack and the page gets the mobile header.
- **Images** are exported from the design file as PNGs and blended onto the card backgrounds with `mix-blend-mode: multiply`. Step icons are inline SVGs.
- Font is Outfit (self-hosted via Fontsource) as a free stand-in for the geometric sans in the mock.

## Not done / next steps

- No backend — the catalog is a local JSON file. Moving it behind a `GET /catalog` endpoint would only touch `data/catalog.ts`.
- Checkout opens a confirmation dialog only.
- Variant chips are plain radios with a basic active style; no out-of-stock state.
- Visual regression tests (e.g. Playwright screenshots) would be the next thing I'd add.
