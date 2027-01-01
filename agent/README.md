# Agent rules

Game rules, design decisions and phases: [PLAN.md](PLAN.md) (Vietnamese). Play-test scenarios and their results: [TEST-SCENARIOS.md](TEST-SCENARIOS.md) (Vietnamese).

Read the files in `rules/` before changing code. Each file is one rule, with the reason and right/wrong examples.

| File                                             | Rule                                                                        |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| [rules/code-style.md](rules/code-style.md)       | Functions, classes, values, types, errors, async, comments                  |
| [rules/components.md](rules/components.md)       | One folder per component, screens, class strings, one job each              |
| [rules/structure.md](rules/structure.md)         | What goes in which folder, file names, import direction                     |
| [rules/ui.md](rules/ui.md)                       | Same look, flat DOM, nothing jumps, touch size, motion                      |
| [rules/css-variables.md](rules/css-variables.md) | Colors, shadows, radii… are CSS variables, never hard-coded in `className`  |
| [rules/i18n.md](rules/i18n.md)                   | Locale files are flat `a.b.c` keys, no nested objects                       |
| [rules/testing.md](rules/testing.md)             | Test first, unit and DOM tests, what this game must always test             |
| [rules/commits.md](rules/commits.md)             | Commit message and PR title format, scopes, no agent signature              |
| [rules/a11y.md](rules/a11y.md)                   | Accessibility and web interface guidelines (Vercel)                         |

To add a rule: create `rules/<name>.md` and add one row to the table above.
