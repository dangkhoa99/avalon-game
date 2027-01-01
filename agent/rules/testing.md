# Testing

Runner: `bun test`. UI tests use Testing Library on happy-dom.

## Layout

| Folder                   | Holds                                                                      |
| ------------------------ | -------------------------------------------------------------------------- |
| `src/__tests__/unit/`    | Pure logic: game rules, helpers, locale files. Runs **without a DOM**      |
| `src/__tests__/dom/`     | Screens, components, hooks and stores that need a browser                  |
| `src/__tests__/helpers/` | Preloads and shared builders, for example a game with fixed roles          |

Name files after the behavior: `quest-result.test.ts`, `role-reveal.test.tsx`. Import from `bun:test`.

| Command                      | Runs                                   |
| ---------------------------- | -------------------------------------- |
| `bun run test`               | Every test                             |
| `bun run test:unit <filter>` | Unit tests whose path has the filter   |
| `bun run test:dom <filter>`  | DOM tests whose path has the filter    |

Always use the scripts: plain `bun test` skips the DOM preload. There is no CI: `bun run verify` (format, lint, types, tests, build) must pass before a commit.

## Work order

1. Write the test for one behavior and run it. It must **fail for the expected reason**, not because of a typo or a missing import.
2. Write the smallest code that makes it pass.
3. Clean up with the tests green, then take the next behavior.

A bug fix starts the same way: first a test that reproduces the bug. Pure styling needs no test; check it in the browser.

## Rules

- **Never weaken a test to get green**: no `skip`, no looser assertion, no deletion. A test goes only together with the behavior it covers.
- One test names one behavior, as a sentence: `a tied vote rejects the team`.
- Cover the error cases and what must **not** happen, not only the happy path.
- No `as any` or `as unknown` in test data. Build states with a typed helper.
- No real randomness or clock: pass a fixed `rng`, use fake timers. A simulation uses a seeded `rng` and prints the seed when it fails.
- Expected values come from the rules in `PLAN.md`, written out in the test. Never compute them with the code under test.
- Find elements the way a player does: `getByRole` with the accessible name. No class names, no `data-testid`.
- Do not test constants, library behavior, or that a component merely renders.

## Required for this game

- **Rules:** every row of the team size table, and both sides of each limit (the 4th team voted on and the 5th going without a vote, 1 and 2 Fail cards on quest 4 with 6 and 7 players).
- **Wrong actions:** each action sent in a wrong phase, or by a player who may not act, is refused and leaves the state unchanged.
- **Secrets:** `PlayerKnowledge` is tested for every role. Every screen that is passed around has a DOM test proving that the cover, and the page after a reload, contain no role, side or quest card. Search the whole `document.body`, accessible names included.
- **Whole games:** seeded random games with 5 to 10 players always end with one winner.

happy-dom has no layout. Overflow, tap size and what can be glimpsed while passing the phone are checked in a real browser.

## Before finishing

Report the command and its result after the last edit, and for new behavior, which test failed first and why.
