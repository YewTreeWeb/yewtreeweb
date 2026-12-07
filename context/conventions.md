# Code conventions and standards

Commit history is the project log. Commit messages follow Conventional Commits and feed `CHANGELOG.md` (see [Commits](#commits)).

## Config and vendored files

These standards apply to code written for the project. Edit config files only for the task at hand, and keep `tools/oxlint/anti-slop/` exactly as vendored: update it from upstream as described in its `UPSTREAM.md`.

Config files: `.editorconfig`, `.fallowrc.json`, `.gitignore`, `.npmrc`, `.oxlintrc.json`, `astro.config.mjs`, `biome.json`, `commitlint.config.js`, `cz.toml`, `mise.toml`, `netlify.toml`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `stylelint.config.js`, `tsconfig.json`.

## Comments

Follow Lauren Tan's approach: code explains itself through names, small functions and types. A comment is a sign the code is not yet clear enough, and it goes stale as the code changes.

- Write no inline (`//`), block (`/* */`) or template (`<!-- -->`) comments.
- When code needs explaining, rename the variable, extract a well-named function or constant, or tighten the type.
- Reasoning behind a decision goes in the commit body or the feature's review report.
- Record shortcuts in the review report, not as `ponytail:` marker comments, even though the ponytail skill asks for them.
- Exceptions:
  - JSDoc blocks on functions (below).
  - SassDoc blocks (`///`) on Sass functions and mixins, with the same rules as JSDoc.
  - Tool directives that must be comments, each with a reason: `@ts-expect-error`, `biome-ignore`, `oxlint-disable-next-line`, and the `SAFETY:` comment the anti-slop rules require on a type assertion. Fallow's `added-suppression` rule fails the audit on every new one, so each needs Mathew's approval.

## JSDoc

Every exported function in `src/scripts/` gets a JSDoc block. Internal functions get one only when they do something their name cannot carry. Functions local to a component `<script>` or an inline callback passed to `map`, `filter` and similar get a clearer name instead. A block that restates the function name adds nothing.

- Start with a one-sentence summary in the present tense, ending in a full stop.
- One `@param` per parameter, in order, named exactly as in the signature.
- `@returns` for every function that returns a value. For a `Promise`, describe what it resolves to. Omit it for `void` and `Promise<void>`.
- `@throws {ErrorType}` only when the function throws or rejects on purpose, once per error. It keeps its braces because TypeScript does not describe thrown errors.
- TypeScript-flavoured style everywhere else: no `{type}` braces, because TypeScript is the source of truth for types. Separate names from descriptions with a hyphen.
- No `@author`, `@since`, `@function` or other tags that restate what git or the code already says.
- Keep the block in sync with the signature. A wrong JSDoc is a bug.

No linter enforces JSDoc here. Reviews check it.

```ts
/**
 * Reports whether animation may run, combining the system setting and the visitor's toggle.
 *
 * @returns True when neither reduced motion nor the animation toggle has turned motion off.
 */
export function motionAllowed(): boolean {
```

## Bugs

Use the `mattpocock-skills:diagnosing-bugs` skill for every bug: broken builds, wrong output, or a correctness finding from a review. Diagnose the root cause before changing code, add a check that fails because of the bug where a test runner exists, then fix it. Record the cause and fix in the feature's review report.

## TypeScript

Every rule is mandatory. "Enforced by" names the check that fails; rules marked "review" are checked by the reviews in [`review-workflow.md`](review-workflow.md). Code that breaks a rule is a finding, not a style preference.

### Compiler

- **TS-01** `tsconfig.json` extends `astro/tsconfigs/strict`. `pnpm typecheck` passes with zero errors before every commit. Loosening a compiler option, `@ts-nocheck` and `@ts-ignore` are all banned. Enforced by: `pnpm typecheck`, CI build, review.
- **TS-02** Write code that would also pass `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride` and `noFallthroughCasesInSwitch`: treat every indexed read as possibly `undefined`, and pass `undefined` to an optional property only when its type says `| undefined`. Enforced by: review.
- **TS-03** Use erasable syntax only, so files run under type stripping: no `enum`, no `namespace`, no constructor parameter properties, no `import x = require()`. Enforced by: review.
- **TS-04** Import types with `import type` or an inline `type` specifier. Enforced by: `verbatimModuleSyntax`.

### Types

- **TS-05** Never write `any`, explicitly or by leaving a value untyped where inference gives `any`. Enforced by: `strict` (`noImplicitAny`), Biome `noExplicitAny`.
- **TS-06** `unknown` appears only at an I/O boundary (storage, `JSON.parse`, `fetch`, `dataset`, URL parameters, `catch`), and the next step decodes it into a domain type. Never pass `unknown` on as a parameter, return type or type alias. Enforced by: Oxlint `anti-slop/no-unknown-parameters`, `no-unknown-returns`, `no-unknown-type-aliases`.
- **TS-07** Decode external values by comparing against known literals, `in`, `instanceof` or `Array.isArray`, never with `typeof`. Enforced by: Oxlint `anti-slop/no-runtime-typeof`.
- **TS-08** Never use the broad types `object`, `{}`, `Object` or `Function`. A dictionary is a `Record<Key, Value>` whose key is a literal union, or a `Map`. A dictionary's value type is never `unknown`, `any`, `object` or `{}`. Enforced by: Oxlint `anti-slop/no-object-parameters`, `no-unsafe-dictionary-type`, Biome `noBannedTypes`.
- **TS-09** Keep values as narrow as they are known: annotate a literal with its literal or union type, never widen it to `string`, `number` or an anonymous type and lose the evidence. Enforced by: Oxlint `anti-slop/no-known-value-widening`.

### Assertions

- **TS-10** `as const` is the only assertion allowed. Narrow with a type guard, a literal comparison or `satisfies` instead of `as Type` or `<Type>value`. Enforced by: review; Oxlint `anti-slop/require-safety-comment-for-type-assertion` fails any other assertion without a `SAFETY:` comment.
- **TS-11** In the rare case Mathew approves an assertion, it is a single step with a `SAFETY:` comment that names why it holds. Never chain assertions (`as unknown as T`) and never widen a value only to assert it narrower. Enforced by: Oxlint `anti-slop/no-chained-type-assertions`, `no-widen-then-assert`.
- **TS-12** Handle `null` and `undefined` with optional chaining, `??` or an early return. Never use the non-null assertion `!`. Enforced by: Biome `noNonNullAssertion`, review.
- **TS-13** Check object literals against a type with `satisfies` when the literal's own narrow type is still needed, for example `const sides = { … } as const satisfies Record<SideId, SideLink>`. Enforced by: review.

### Declarations

- **TS-14** Object types are `interface`. Unions, literal types, tuples and mapped types are `type`. Enforced by: review.
- **TS-15** Build a related interface with `extends`, not `Pick`, `Omit` or `&`. Enforced by: review.
- **TS-16** Every Astro component with props declares `interface Props` in its frontmatter and destructures `Astro.props` with defaults there. To forward HTML attributes, extend `HTMLAttributes<'tag'>` from `astro/types`. Enforced by: review.
- **TS-17** A closed set of domain values (Side ids, themes, motion states) is a literal union, derived from one `as const` object when the values also carry data: `type Theme = keyof typeof themes`. Code compares against the union's members, never a raw string from another set. Enforced by: `strict`, review.
- **TS-18** Exported functions declare their parameter and return types. Locals, callbacks and component-local functions rely on inference. Enforced by: review.
- **TS-19** Data that is not mutated is `const`, and arrays and properties that are never written are `readonly`. Enforced by: Biome `useConst`, review.
- **TS-20** Symbol names say what the value means in the domain. The substring `shape` is banned in names. Enforced by: Oxlint `anti-slop/no-shape-in-symbol-names`, review.

### Control flow and data

- **TS-21** A `switch` or `if` chain over a union handles every member and ends in an exhaustive check (`default: { const unhandled: never = value; … }`). Enforced by: `strict`, review.
- **TS-22** Transform arrays in one pass: `flatMap`, a `for…of` loop or an iterator helper instead of `filter` followed by `map`. Never copy an accumulator on each step with spread, `Object.assign` or `Array.from`. Enforced by: Oxlint `anti-slop/no-array-filter-map`, `no-reduce-accumulator-copy`, `oxc/no-accumulating-spread`.
- **TS-23** Omit an optional field with an explicit `if` or by building the object in full, not with `...(condition ? { field } : {})`. Enforced by: Oxlint `anti-slop/no-conditional-empty-object-spread`.
- **TS-24** Call functions and read properties directly. `Reflect.apply`, `Reflect.get` and property access by a string from input are banned. Enforced by: Oxlint `anti-slop/no-reflect-apply`, `no-reflect-get`.
- **TS-25** Leave a blank line between declarations and each logical group of statements. Enforced by: Oxlint `anti-slop/require-readable-spacing` (autofixed by `pnpm fix`).

### Errors

- **TS-26** Throw `Error` or a subclass, never a string or plain object. Rethrow with `{ cause }` when wrapping. Enforced by: Biome `useThrowOnlyError`, review.
- **TS-27** An empty `catch {}` is allowed only for optional browser storage, where a failure loses a preference and nothing else. Every other `catch` handles the error or rethrows it. Enforced by: review.

### Browser scripts

- **TS-28** Component behaviour goes in a processed `<script>` tag, which Astro type-checks and bundles. `is:inline` is reserved for the pre-paint preference script in `Base.astro`, which is untyped and stays a few lines long. Enforced by: review.
- **TS-29** Scripts find elements by `data-*` hooks the same component renders (`data-motion-toggle`), never by styling classes. Query with the element type parameter (`querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')`) and handle a missing element with `?.` or an early return. Enforced by: review.
- **TS-30** Shared browser logic lives in a typed module in `src/scripts/` and is imported, not copied between components. Enforced by: Fallow duplication, review.

## Astro

- Components are `.astro` files named in PascalCase, one component per file. Do not extract a component that is used once and owns no behaviour or style.
- Frontmatter order: imports (styles first, then fonts, then components), `interface Props`, prop destructuring, then derived values.
- Pages stay thin: they choose a layout and pass content. Side pages always render inside `Side.astro`.
- Use native elements: `<a>` for navigation, `<button type="button">` for actions, `<nav>` with an `aria-label`, `<ul>`/`<li>` for lists. Never put a click handler on a `<div>` or `<span>`.
- Mark the current page with `aria-current="page"`. Decorative SVG gets `aria-hidden="true"`. A visually hidden heading uses the `sr-only` utility.
- Every animation follows the two switches in [`architecture.md`](architecture.md#motion).
- Use `class:list` to combine classes. No `set:html`.

## Tests

Two layers, both written to break the site:

- Vitest unit tests sit beside their module as `src/**/*.test.ts`. Run with `pnpm test`, which the `pre-push` hook and CI also run.
- Cypress end-to-end tests live in `cypress/e2e/*.cy.ts` and run against the dev server. Run with `pnpm test:e2e`, which starts `astro dev --background`, runs Cypress headless and stops the server. CI runs it after the build.

### Pairing

- A unit test of code the visitor can see or use (theme, motion, navigation, the Gateway, forms) has a complementary Cypress test that proves the same behaviour in the browser. Write the pair in the same change. Example: `src/scripts/preference.test.ts` throws from storage; `cypress/e2e/side.cy.ts` blocks storage and still toggles theme and motion.
- A unit test of code with no UI stands alone. A Cypress test for it is redundant.

### Attack approach

Every test tries to break the site. Write the case a hostile or unlucky visitor would hit before the happy path, then keep only the happy path that proves the feature exists.

- Unit tests attack the boundary of the module: throwing or missing browser APIs (`localStorage`, `matchMedia`), tampered or unknown stored values, empty, huge, wrong-type and malicious input, repeated calls. Each attack ends in a defined outcome, never an uncaught error.
- Cypress tests attack the page the way people use it: keyboard only, touch and pen pointers, reduced motion, blocked storage, tampered `localStorage`, reload mid-state, phone width with no sideways scroll, portrait and landscape, double clicks, and markup injected through stored values.
- Every interactive element is tested by mouse and by keyboard.

### Every test is relevant

- Each test fails when one specific behaviour breaks. If deleting a test would hide no bug, delete it. Before committing a test, break the code it covers and watch the test fail.
- Assert outcomes the visitor gets: URL, focus, `aria-*` state, `data-*` state on `<html>`, computed custom properties, accessible names. Assert values returned by pure functions.
- `describe` and `it` names state the behaviour under test, not the function or component name.
- Repeat a test across cases with `it.each` or a table `forEach`, never nested loops inside a test.
- Ban list: snapshot tests, tests that only check something renders, tests of Astro, Motion or browser internals, assertions on constants or copy, `cy.wait(<number>)`, and `{ force: true }` to dodge a covered element (a covered element is a finding).
- Select elements by `href`, role, `aria-*` or `data-*` hooks, never by styling class.
- Replace browser APIs with `vi.stubGlobal` in Vitest and `cy.stub` in Cypress, never module mocking. Enforced by: Oxlint `anti-slop/no-module-mocking`.
- Each Cypress test passes on its own with `it.only` and sets up its own state in `beforeEach` or `cy.visit(…, { onBeforeLoad })`.

## SCSS

Use the Sass module system. `@import` and the global built-in functions are deprecated and are removed in Dart Sass 3.0.

### Modules

- Load files with `@use`, never `@import`. Enforced by: Stylelint `at-rule-disallowed-list`.
- Shared mixins live in a partial (`_controls.scss`). Partials start with an underscore and load without it: `@use '../styles/controls';`.
- Call built-in functions through their modules (`math.div`, `color.adjust`, `map.get`), never the globals. Enforced by: Stylelint `scss/no-global-function-names`.
- Commit a new partial together with its first user, so Fallow never sees it as an unused file.

### Bulma

- Reach for a Bulma component or helper before writing the same thing by hand, and write Bulma classes with their `bulma-` prefix.
- Load Bulma per page, never globally: the page stylesheet calls `bulma.load(...)` with only the modules that page uses, plus `bulma.themes` when its Bulma components use colour. A page that uses no Bulma loads none.
- Use Bulma's Sass members through the toolkit: `@use '../bulma';`, then `bulma.tablet`, `bulma.until(bulma.$desktop)`, `bulma.getVar('primary')`. Never `@use` a path inside `bulma/sass` directly, because it would load Bulma without our settings.
- Bulma's breakpoint mixins (`mobile`, `tablet`, `desktop`) are viewport media queries, for overall page layout only. Components and elements use `bulma.container-from` / `bulma.container-until` or native `@container`.
- Bulma's `bulma-is-*` helper classes use `!important`, and an important declaration in a lower layer beats every higher layer. Use them only on elements our own styles do not also set.
- Change Bulma's look through the `with` settings in `_bulma.scss`, fed from `_tokens.scss`, or through its `--bulma-*` custom properties. Never edit files in `node_modules/bulma` or copy them into the project.
- Add a colour to Bulma's `$colors` list only when a component uses it, because each colour adds variants for every component.
- Our own components keep BEM names, so Bulma classes and ours never collide.

### Values

- Read every colour, font, easing and motion value from a custom property defined by `_tokens.scss`. Fallow's `css-token-drift` rule fails on a hardcoded value a token covers.
- Add a token to `_tokens.scss` before using a new brand colour, and check its contrast. Text on coral uses `--coral-ink`.
- Write colours as `oklch()` or hex, with modern notation and percentage alpha. Enforced by: Stylelint.
- Sizes and spacing use `rem`, `em`, `%`, `ch`, viewport units or `cqi`. `px` is kept for hairline borders and the 44px minimum touch target.
- Use `0` without a unit and unitless `line-height`.

### Selectors and structure

- Class names are kebab-case BEM: `.site__header`, `.site--ytw`. Build them with `&__` and `&--` inside the block. Enforced by: Stylelint `selector-class-pattern`.
- Use logical properties: `margin-inline`, `padding-block`, `inset-inline`, `inline-size`, `block-size`. Enforced by: Stylelint `property-disallowed-list`.
- Nest at most three levels deep, including pseudo-classes. Enforced by: Fallow `css-selector-complexity`.
- No ID selectors, no `@extend`, no `!important` outside `global.scss`.
- Style states with native pseudo-classes and attributes (`:hover`, `:focus-visible`, `:disabled`, `[aria-pressed='true']`, `[data-state='active']`) rather than extra modifier classes.
- Use `:global()` only to style a child component's root, and say why in the review report.
- Global rules go in the matching cascade layer in `global.scss`.

### Layout and modern CSS

- Grid for two-dimensional layout, flexbox for one-dimensional alignment, `gap` for spacing between children. Never floats or absolute positioning for layout.
- Components and elements respond to their container with container queries, never to the viewport. `@media` is only for the overall page layout and for user and device preferences (`prefers-reduced-motion`, `hover`, `update`, `monochrome`).
- Wrap every component's `<style>` in `@layer components`, so page stylesheets can restyle the component they place.
- Build mobile-first and nest `@container` and `@media` inside the rule they change.
- Prefer `clamp()`, `min()` and `max()` over stacks of breakpoints.
- Wrap features without universal support in `@supports`, with the fallback outside it.
- Focus rings use `:focus-visible` with `var(--focus)` and are never removed without a visible replacement.
- Every transition and animation duration is multiplied by `var(--motion)`.

## Commits

- Conventional Commits: `type(scope): summary`, in the imperative, lower case, no full stop. Enforced by: commitlint in the `commit-msg` hook and CI.
- Types: `feat`, `fix`, `refactor`, `perf`, `style`, `docs`, `test`, `build`, `ci`, `chore`, `revert`. Scopes are a Side or area: `gateway`, `ytw`, `mat`, `styles`, `tooling`.
- Branch names use the same types: `type/short-kebab-description`, for example `feat/add-bulma-sass`, `fix/pre-push-hook`, `test/vitest-cypress`. Branch from the branch the work builds on.
- Write commits with `cz commit` (Commitizen, configured in `cz.toml`), which prompts for each part. Any commit works too: the `post-commit` hook runs `cz changelog` and amends `CHANGELOG.md` into the same commit. The hook skips rebases and cherry-picks, and does nothing when `cz` is not installed.
- Release with `cz bump`: it reads the version from `package.json`, tags `v<version>` and updates `CHANGELOG.md`.
- No `Co-Authored-By` lines and no AI attribution in commits or PRs.
