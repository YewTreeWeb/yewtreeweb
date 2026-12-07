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

- `global.scss` declares the cascade layers in order: `reset, base, components, utilities`. New global rules go in the matching layer.
- `_tokens.scss` holds Sass maps for the palettes and a `tokens` mixin that writes every token as a custom property on `:root`. Themes and e-reader mode override the custom properties at runtime, so components read `var(--token)`.
- Colour tokens use `light-dark()`, so one declaration covers both schemes. `[data-theme]` on `<html>` forces a scheme.
- Page stylesheets are imported in the page or layout frontmatter. Component styles live in the component's scoped `<style lang="scss">` block.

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

`src/pages/index.astro` holds the split screen and its script. On a mouse, the pointer's half decides the active Side; on touch, keyboard focus does. The active Side gets `data-state="active"`, the other `inactive`, and CSS does the takeover. Portrait screens split top and bottom instead of left and right. The intro draws the tree paths, then assembles each Side name letter by letter with Motion+ `splitText`, which keeps the full name as the accessible label.
