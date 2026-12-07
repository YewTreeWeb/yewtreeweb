# Upstream

- Source: `install-anti-slop` agent skill, bundled plugin copied by `scripts/install.mjs`.
- Source commit: unknown (skill directory is not a git checkout; no pinned revision available at install time, 2026-12-04).
- Installed paths: `tools/oxlint/anti-slop/` (generic plugin only; the opt-in Effect plugin was deleted because the project has no `effect` dependency).
- Paired packages: `oxlint` and `@oxlint/plugins` pinned to the same exact version.
- Intentional deviations: `effect/` removed (unused, see above).
