# Agent rules

Game rules, design decisions and phases: [PLAN.md](PLAN.md) (Vietnamese).

Read the files in `rules/` before changing code. Each file is one rule, with the reason and right/wrong examples.

| File                                             | Rule                                                                        |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| [rules/code-style.md](rules/code-style.md)       | React.FC components, imports, early return, comments, cn(), no magic values |
| [rules/components.md](rules/components.md)       | Split components into clear files for easy debugging and reuse              |
| [rules/structure.md](rules/structure.md)         | const/, hooks/, helpers/ folders and what goes where                        |
| [rules/css-variables.md](rules/css-variables.md) | Colors, shadows, radii… are CSS variables, never hard-coded in `className`  |
| [rules/i18n.md](rules/i18n.md)                   | Locale files are flat `a.b.c` keys, no nested objects                       |
| [rules/testing.md](rules/testing.md)             | Test first, unit and DOM tests, what this game must always test             |
| [rules/commits.md](rules/commits.md)             | Commit message and PR title format, scopes, no agent signature              |
| [rules/a11y.md](rules/a11y.md)                   | Accessibility and web interface guidelines (Vercel)                         |

To add a rule: create `rules/<name>.md` and add one row to the table above.
