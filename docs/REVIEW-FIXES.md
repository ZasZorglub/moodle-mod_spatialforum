# Marketplace review fixes

## Issues 2 and 3

The AMD build now transpiles the source, minifies the named Moodle modules and emits source maps. Pinned build dependencies and the lockfile make builds reproducible. CI installs the build dependencies and checks every generated module and map before running the four DOM regression suites.

Full Moodle GPL boilerplate has been added to all tracked PHP, JavaScript and Mustache source files that lacked it, including the three templates named in issue 3. Existing copyright attribution is preserved.

Development: `npm ci && npm run build`. Verification: `npm run check && npm test --prefix tests/javascript` (install the UI dependencies with `npm ci --prefix tests/javascript` first).

## Issue 5: Marketplace screenshot upload

Prepared files already exist in `docs/marketplace/screenshots/`. Upload at least these two images to the Marketplace listing:

1. `01-conversation-map.png` — Branching conversations in Map view, with unread markers and navigation controls.
2. `02-open-post-in-context.png` — Read a post while retaining its place in the surrounding conversation.

Repository files do not populate the Marketplace listing automatically. This issue remains outstanding until the images have been uploaded and verified on the listing.

Prepared release: **0.14.0-rc.2 (2026111600)**. Includes the AMD build and boilerplate corrections requested during Marketplace review. Marketplace publication must be verified separately.
