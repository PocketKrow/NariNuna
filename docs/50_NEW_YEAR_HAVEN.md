# A new welcome for Nari’s Haven

14 December 2026 · [PR #39](https://github.com/PocketKrow/NariNuna/pull/39) · `codex/nari-first-visit` · starting revision `b476040`

Jake requested a warmer, happier site for the new year with a clear likeness to Nari’s model. This review continues the five-room structure and static runtime in [document 49](49_V1_CONSOLIDATION.md). The changes preserve the seasonal artwork year-round and introduce no event date, live status, new lore or schedule claim.

## What visitors see

- Home opens at the window with Nari. A new greeting welcomes people who want to chat, choose a nail color or quietly watch. A clip and the Haven remain one click away. The Twitch shortcut uses the same glyph as the profile row. The down arrow takes visitors to the three illustrated rooms and Twitch schedule.
- Each room uses its existing painting. Wide layouts put the introduction on a shaded part of the scene. On smaller screens, the artwork and copy have their own space. The journal on Meet Nari includes the existing portrait of the actual model in the slot described in [ASSET-2026-015](asset-records/ASSET-2026-015-nari-supplied-character-and-emotes.md). The portrait is separate from the painted scene. No character art was drawn, altered or imported.
- Nail Studio opens with the same illustrated banner as the other rooms. The centered Amazon collection link sits just below it, above the four collections and their direct product links. The search field matches every typed word against product and brand names in any order. Clearing restores the previously open collections. The visible count also announces changes. No queries leave the page. With JavaScript disabled, all 64 links remain available through the disclosures.
- Home and Streams render a local illustration for each clip. Once the Vue island mounts, a successful no-referrer thumbnail load replaces the illustration. Blocked thumbnails and disabled scripts leave the local art and outbound link intact.
- Haven keeps its values before the optional three knocks. The new wording gives concrete examples of respect and privacy. Free support still comes first. Work With Nari retains its contact limits and Credits keeps the existing attribution registry.

## Implementation and review

`styles/objects/arrival.scss` owns all six opening scenes. Shared typography and controls live in `styles/_type.scss`, the token and material layers and the site shell. Room-specific styles remain in `styles/rooms/`. `components/astro/NailSearch.astro` reads the rendered collection labels, so there is no second product index to maintain. `components/ui/MediaCard.vue` owns the thumbnail lifecycle. Paths here are relative to `src/`.

The [asset inventory](06_ASSET_MANIFEST_AND_ART_PIPELINE.md) records local fonts and their licenses. The small decorative underline and glints on Home are inline vectors with no separate accessible content. The shared brand glyph comes from the existing social dock.

The starting lockfile failed the current dependency audit. The focused patch updates cross-spawn to 7.1.2 and the existing minimatch overrides to 11.0.13. SVGO 4.1.0 still requires css-what 7, so the override is scoped to its dependency tree and selects 8.1.0. This BSD-2-Clause selector parser supports the project’s Node floor. Remove that override once SVGO and its selector dependency resolve a patched version on their own. Recheck a style-to-attribute SVG optimization, both npm audits, and the full build when changing it. No new browser runtime library or external service was added.

## Verification and rollback

Local Node 24.22.3 checks included a locked install, full and production audits with zero reported vulnerabilities, lint, strict types, credit and performance checks, the twelve-page build, 106 passing repository tests and HTTP verification of 165 essential assets and 27 Prinnies. Chromium smoke covered 320, 390, 768 and 1440 CSS pixels. The visual suite now loads the shipped fonts for eight full-page comparisons. It retains the existing pixel threshold. Browser regressions exercise search, clear and focus return, thumbnail success, no-script fallbacks and hit testing over the painted background.

Use `npm ci`, `npm run check`, `npm run verify:browser` and `npm run verify:browsers` with the project Playwright Chromium and Firefox builds. The PR workflow reports Node 22 results for each pushed revision. Revert the welcome redesign commit to restore the previous site and snapshots while retaining the dependency fixes.

All new voice is draft review copy. Public rights, credits, Nari’s approval, verified professional contact, real nail photographs, the Discord recheck, production settings and final manual accessibility and device review remain subject to the release registry. No release approval or deployment is part of this change.
