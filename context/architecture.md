# Architecture

## Layout

```text
src/
  pages/
    index.astro            Gateway
    yewtreeweb/            YewTreeWeb Side pages
    mathew/                Mathew Teague Side pages
  layouts/
    Base.astro             <html> shell, meta, pre-paint preference script
    Side.astro             Header, nav, footer and Side switch for every Side page
  components/              Shared Astro components (ThemeToggle, MotionToggle)
  scripts/                 Typed browser modules shared by component scripts
  styles/
    global.scss            Cascade layers, reset, base, e-reader and motion switches
    _tokens.scss           Design tokens, emitted as CSS custom properties
    _controls.scss         Shared mixins for header controls
    pages/                 One stylesheet per page type (gateway, side)
tools/oxlint/anti-slop/    Vendored lint rules; read-only, updated from upstream
```

Every Side page renders inside `Side.astro` with `side="ytw"` or `side="mat"`. `Side.astro` sets the `site--ytw` or `site--mat` modifier, and the page stylesheet switches fonts and palette from that class.

## Styles

- `global.scss` declares the cascade layers in order: `bulma, reset, base, components, utilities`. Every layer after `bulma` beats Bulma without extra specificity. New global rules go in the matching layer.
- Bulma 1 lives in one partial, `_bulma.scss`, and no Bulma CSS is global. A page stylesheet loads only the Bulma modules that page uses, so a page without Bulma ships none of it.
  - `@use '../bulma';` gives the toolkit: Bulma's variables, functions, CSS-variable helpers (`getVar`) and mixins, including the responsive ones (`mobile`, `tablet`, `from`, `until`, `container-from`, `container-until`). On its own it prints no CSS.
  - `@include bulma.load("grid/grid", "elements/button");` prints those modules inside the `bulma` layer. Paths are relative to `bulma/sass`.
  - `@include bulma.themes;` prints Bulma's colour themes inside the `bulma` layer, tied to our `data-theme` toggle. Load it on pages whose Bulma components use colour.
- The toolkit leaves out Bulma's `controls` and `extends` modules: both print CSS when loaded, and `extends` only holds `%placeholders` for `@extend`, which our conventions ban. A module loaded with `bulma.load` still pulls them in when it needs them.
- Every Bulma class carries the `bulma-` prefix (`bulma-button`, `bulma-columns`, `bulma-is-primary`), so Bulma never styles our own class names such as `.tag` and `.label` on the Gateway.
- Bulma's colours come from our tokens: primary is green 80, link is coral. Its colour list is cut to those two to keep the CSS small.
- The prefix also renames Bulma's theme attribute, so `bulma.themes` maps `[data-theme="light"]` and `[data-theme="dark"]` onto Bulma's themes. The theme toggle then drives Bulma too.
- Bulma's Sass still uses the deprecated `if()` syntax. `astro.config.mjs` sets Sass `quietDeps`, which hides warnings from dependencies only; our own deprecations still print. Bulma must ship a fix before Dart Sass 3.
- `_tokens.scss` holds Sass maps for the palettes and a `tokens` mixin that writes every token as a custom property on `:root`. Themes and e-reader mode override the custom properties at runtime, so components read `var(--token)`.
- Colour tokens use `light-dark()`, so one declaration covers both schemes. `[data-theme]` on `<html>` forces a scheme.
- Page stylesheets are imported in the page or layout frontmatter and stay unlayered, so they override any component they place.
- Component styles live in the component's scoped `<style lang="scss">` block, wrapped in `@layer components`. Without the layer, an Astro scoped rule ties with the page's rule on specificity and wins by coming later, so the page cannot restyle the component.

## Preferences: theme and motion

Theme and animation are per-visitor preferences stored in `localStorage` under `theme` and `motion`.

1. `Base.astro` runs an inline script in `<head>` before first paint. It copies the stored values onto `<html>` as `data-theme` and `data-motion`, so the page never flashes the wrong theme.
2. `ThemeToggle` cycles system, light, dark. `MotionToggle` flips `data-motion` between `on` and `off`. Both write through `remember()` in `src/scripts/preference.ts`, which swallows storage errors because private browsing can make storage throw.
3. When the operating system asks for reduced motion, `MotionToggle` is disabled and motion stays off.

## Motion

Two switches stop all animation, one for CSS and one for script.

- CSS: every `transition` and `animation` duration is written as `calc(<time> * var(--motion))`. `global.scss` sets `--motion: 0` for reduced motion, `data-motion="off"` and e-reader mode.
- Script: call `motionAllowed()` from `src/scripts/motion.ts` before starting any Motion animation.

A new animation that skips either switch is a bug.

## E-reader mode

`@media (update: slow), (monochrome)` detects e-ink panels. The styles turn motion off and simplify the page. It is never a user toggle.

## Gateway

`src/pages/index.astro` holds the split screen and its script; `src/styles/pages/gateway.scss` styles it and is the only stylesheet that loads Bulma's grid.

- Layout: `.gateway` is a Bulma fixed grid (`bulma-has-2-cols`, `bulma-has-1-cols-mobile`), so each Side is a real cell. Bulma's container query switches to one column below 769px of Gateway width, and the Sides stack top and bottom.
- Takeover: on a mouse, the pointer's half decides the active Side; on touch, keyboard focus does. The active Side gets `data-state="active"`, the other `inactive`. CSS then animates the grid tracks from `1fr 1fr` to `88fr 12fr` (columns side by side, rows when stacked), timed by `--motion`.
- Each Side clips its overflow and its label has a fixed width, so the shrinking Side's text stays in place and is covered rather than reflowed. The Side's own padding counts toward its minimum size, so offsets that must not stop it shrinking go on the label as margin.
- The script picks the pointer axis from the real layout (is the second Side below the first?), not from screen orientation, because a portrait tablet still gets two columns. The intro draws the tree paths, then assembles each Side name letter by letter with Motion+ `splitText`, which keeps the full name as the accessible label.
