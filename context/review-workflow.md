# Feature review workflow

Mandatory after every feature. A feature is one item from the list in [`task.md`](task.md#features), or any other change of similar size Mathew asks for.

Finish this workflow and write the report before starting the next feature.

## 1. Run the reviews

Run every skill below against the files changed for the feature. Run them all before fixing anything, so every finding is recorded against the same code.

| Skill                                                 | Looks for                                                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `modern-web-guidance`                                 | Outdated or non-idiomatic web platform, Astro and CSS patterns.                                  |
| `caveman:caveman-review`                              | Correctness bugs and code issues, one line per finding.                                          |
| `ponytail:ponytail-review`                            | Over-engineering: speculative abstractions, reinvented standard library, needless dependencies.  |
| `fallow-review`                                       | Structural risk from the code graph: dead code, duplication, complexity, boundaries, tokens.     |
| `accessibility-engineering` (addyosmani/agent-skills) | WCAG 2.2 AA: semantics, labels, keyboard, focus, contrast, screen reader output, reduced motion. |
| `code-simplification` (addyosmani/agent-skills)       | Code that works but is harder to read or maintain than it needs to be.                           |
| `antislop` with `antislop-copywriting`                | AI writing tells in copy and docs, invented facts, and generic AI design patterns.               |
| `pstack:unslop`                                       | AI writing clichés and formatting tells in prose, keeping the meaning and tone.                  |
| `antislop-ui`                                         | Generic AI visual patterns: colour, layout, components, motion and page performance.             |
| `antislop-human`                                      | Contrast, keyboard use, focus, interaction states and affordances, with the contrast checker.    |
| `antislop-code`                                       | AI-slop comments in code, checked against the comment rules in `conventions.md`.                 |

Scale the set to the diff:

- Docs-only diffs run `antislop-copywriting` and `pstack:unslop` only.
- CSS-only diffs skip `code-simplification`.
- Diffs that change no page, component or style skip `antislop-ui` and `antislop-human`.

Then check the diff against Mathew's taste list:

- Every TypeScript rule in [`conventions.md`](conventions.md#typescript) holds, by its rule ID.
- No JSDoc that restates the function name, and no comments outside the allowed exceptions.
- Each UI unit test has its Cypress pair, and every test attacks the feature (see [Tests](conventions.md#tests)).
- No magic strings: domain values come from their literal union or `as const` object.
- Every animation respects `--motion` and `motionAllowed()`.
- No component that is used once and owns no behaviour or style.
- No invented clients, testimonials, prices, numbers or dates.

## 2. Fix the findings

- Fix every valid finding. Each fix still meets [`task.md`](task.md), [`architecture.md`](architecture.md) and [`conventions.md`](conventions.md).
- Reject a finding only with a stated reason (false positive, conflicts with the brief, out of scope), and record it in the report.
- When reviewers conflict, priority is: correctness, then accessibility, then structure, then simplicity.
- Treat correctness findings as bugs: diagnose them with `mattpocock-skills:diagnosing-bugs` before fixing.
- A finding marked Fix moves to deferred only when Mathew agrees.
- After fixing, run `pnpm check`, `pnpm test`, `pnpm test:e2e` and `pnpm build`, and re-run each review whose findings were fixed to confirm they are gone.
- For UI changes, check the page in a browser in light, dark, reduced motion and at phone width.

## 3. Write the report

Write one report per feature to `context/reviews/NN-<feature-slug>.md` (for example `01-gateway.md`), numbered in build order. Then give Mathew a short summary and the path to the report.

```markdown
# Review: <feature name>

- Date: DD-MM-YYYY
- Files reviewed: `src/...`, `src/...`
- Result: N findings, N fixed, N rejected

## Findings

### <short title>

- **Reviewer:** <skill name>
- **Location:** `path/to/file.ts:line`
- **What was found:** <the problem, in one or two sentences>
- **Why it was flagged:** <the rule, guideline or risk, e.g. WCAG 2.4.7, TS-10, unused export>
- **Fix:** <what changed and why that fixes it>. Or **Rejected:** <reason>.

(repeat per finding; group findings from different reviewers that point at the same problem)

## Verification

- `pnpm check`: pass/fail
- `pnpm build`: pass/fail
- `pnpm test` and `pnpm test:e2e`: pass/fail, and the tests added
- Browser check (UI changes): themes, reduced motion, phone width
- Re-run reviews: <which ones, and whether they came back clean>
```

What changed and when is in [`CHANGELOG.md`](../CHANGELOG.md), generated from commit messages.
