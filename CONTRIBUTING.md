# Contributing

PathPin is a personal project, but issues and pull requests are welcome.

## Ground rules

- The privacy architecture is non-negotiable: **no network calls** (beyond the
  user-initiated maps hand-off), **no analytics, no accounts, no data
  collection**. PRs introducing any of these will be declined regardless of
  technical quality.
- The app stays free and non-commercial.

## Getting started

```bash
git clone https://github.com/ebareke/PathPin.git
cd PathPin
npm install
npm run typecheck && npm test
npx expo start
```

## Where contributions help most

- **Translations**: UI catalogs live in `src/i18n/`. New languages are typed
  `typeof en`, so the compiler tells you exactly which keys are missing. Please
  also add the matching iOS permission strings in `locales/<lang>.json` and
  register them in `app.json`.
- **Category keywords**: `CATEGORY_HINTS` in `src/domain/categories.ts` powers
  multilingual context recognition — add terms (and a test in
  `__tests__/categories.test.ts`).
- **Geo / formatting edge cases**: everything in `src/domain/geo.ts` is pure
  and unit-tested; new behavior should come with a test.

## Pull-request checklist

- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes; new behavior comes with tests (domain logic lives in
      `src/domain/` precisely so it is testable without a device).
- [ ] No new network access, permissions, or data collection.
- [ ] User-facing strings added to **all six** i18n catalogs.

## Commit style

Short imperative subject lines ("Add Italian UI catalog", "Fix bearing wrap at
360°"). Reference issues where relevant.

## Maintainers

- Eric Bareke — <eb.bioinfo@pm.me>
- Ethan Mugisha — <eb.mtl@pm.me>
- Conrad Bareke — <eb.mtl@pm.me>
