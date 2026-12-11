# System Map Schema

Closed node types and frontmatter rules for `map/`.

## Naming

- All card slugs use `kebab-case.md`.
- Every cluster folder holds a generated `_index.md` built by `python3 -I map/_tools/index.py`. Never hand-edit `_index.md`.
- Source citations use workspace-relative paths with line numbers (`path:line`).

## Node types

### `object` (noun card)

Lives in `map/objects/<cluster>/<slug>.md`. Frontmatter:

```yaml
---
type: object
cluster: shell | scenes | views | assets
universe: live | leftover | ghost
status: stub | verified | stale
verified_at: YYYY-MM-DD
revision: working-tree
entity: <owning workspace-relative path>
description: <short one-line summary for _index.md>
---
```

Required sections:
1. One-sentence summary (naming product word and code/file name if different)
2. `## Why this shape`
3. `## Shape` (with `path:line` citations)
4. `## Connected to` (`owns`, `owned-by`, `joins`, `looks-like-but-is-not`)
5. `## If you change this` (`Hits` / `Does not hit`, first-order only)
6. `## Surfaces` (table of who reads/writes)
7. `## See` (markdown link directly to owning source file)

### `process` (verb card)

Lives in `map/processes/<slug>.md`. Frontmatter:

```yaml
---
type: process
status: stub | verified | stale
verified_at: YYYY-MM-DD
consumes: [../objects/<cluster>/<card>.md]
produces: [../objects/<cluster>/<card>.md]
description: <short one-line summary for _index.md>
---
```

Required sections:
1. One-sentence movement summary
2. `## Input → Movement → Output`
3. `## Why this shape`
4. `## Steps` (numbered with `path:line` citations)
5. `## If you change this` (`Hits` / `Does not hit`)
6. `## Surfaces`
7. `## See` (links to object cards and source files)

## Verification rule

`status: verified` requires `verified_at` and live `path:line` citations checked directly against disk. If code and comments disagree, the code wins and the card states the discrepancy.
