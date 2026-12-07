# Project overview

One website for two audiences, served from `yewtreeweb.co.uk`. The site is for freelance work and a portfolio to show my projects and work. Terms in this file (Gateway, Side, Work, Project, Package, E-reader mode) are defined in [`GLOSSARY.md`](../GLOSSARY.md). Use those words in code, copy and commit messages.

## What the site is

- `/` is the Gateway: a full-viewport split screen that never scrolls. The visitor picks a Side.
- `/yewtreeweb/` is the YewTreeWeb Side: Mathew's freelance web studio, selling websites to small businesses. Brand colour: green.
- `/mathew/` is the Mathew Teague Side: Mathew as a developer, with blog, projects and CV. Brand colour: coral.

Each Side has its own header, footer and design, and links across to the other Side. Planned pages per Side are listed in [`task.md`](task.md).

## Content rules

Never invent clients, testimonials, prices, numbers or dates. Content that is not supplied yet stays as a clearly marked placeholder. Run the `antislop` skills on any design, copy or code change, and `antislop-copywriting` on any prose, docs included.

## Stack

| Area      | Choice                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------- |
| Framework | Astro 7, static output                                                                                                    |
| Language  | TypeScript, latest stable release only (no beta or RC). `tsc` checks `.ts` files; `.astro` files are not type-checked     |
| Styles    | SCSS with the Sass module system, CSS custom properties for every runtime token, and Bulma 1 with a `bulma-` class prefix |
| Animation | `motion` and Motion+ (`motion-plus`, an npm alias of `@motionplus/core`) and CSS animations                               |
| Fonts     | Bricolage Grotesque Variable (YewTreeWeb), Instrument Serif italic (Mathew Teague), system UI for body text               |
| Hosting   | Netlify, building `dist/` with `pnpm build`                                                                               |
| Runtime   | Node 24 and pnpm 12, pinned in `mise.toml`                                                                                |

## Tooling

| Tool                  | Job                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Biome                 | Formats and lints JS, TS, Astro, JSON, SCSS and HTML. Single quotes. Organises imports.                                           |
| Oxlint                | Runs only the vendored anti-slop rules in `tools/oxlint/anti-slop/` (see [`UPSTREAM.md`](../tools/oxlint/anti-slop/UPSTREAM.md)). |
| Stylelint             | SCSS and Astro `<style>` blocks: module system only, BEM class names, logical properties, modern colour notation.                 |
| Fallow                | Dead code, duplication, complexity, CSS token drift and suppressions. Every warn rule is promoted to error.                       |
| Commitlint            | Conventional Commits, checked by the `commit-msg` hook and in CI.                                                                 |
| Husky and lint-staged | `pre-commit` fixes staged files with Biome, Fallow, Oxlint and Stylelint. `pre-push` runs the unit tests.                         |
| Vitest                | Unit tests in `src/**/*.test.ts`.                                                                                                 |
| Cypress               | End-to-end tests in `cypress/e2e/`, run against the dev server.                                                                   |

`package.json` scripts are the source of truth for commands. The ones to know: `pnpm check` (lint, typecheck and Fallow), `pnpm fix`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`. Start the dev server with `astro dev --background`.

## Package manager

Nub is run locally. pnpm stays the declared package manager (`packageManager` in `package.json`, `pnpm-lock.yaml`), so write every command in docs and scripts as pnpm.

## Motion+ registry

`motion-plus` installs from Motion's private registry, configured in `.npmrc`. The auth token lives in Mathew's user-level pnpm config and in the `MOTION_TOKEN` GitHub secret for CI. Keep the token out of the repository.

## CI

`.github/workflows/ci.yml` runs on pull requests and on pushes to `master` and `new-site`: commitlint over the PR's commits, `biome ci`, Oxlint, Stylelint, Fallow, unit tests, `pnpm build` (which typechecks first), then the Cypress suite.

## Branches

`new-site` is the rebuild branch and becomes `master` when it ships. The previous site design is kept as the local tag `archive/hero`.
