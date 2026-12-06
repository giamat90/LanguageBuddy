# TASK-084 — Search and "all levels" in the word catalog

**Status:** `done`
**Assigned to:** Developer (Sonnet)
**Written by:** Tech Lead
**Depends on:** TASK-082, TASK-083

## Context
Phone test of GermanBuddy (Product Owner, 2026-12-07): the search is missing in the "all words" screen (📖 catalog, `CatalogScreen`), and its level filter has no "all levels" entry, unlike the topic and status filters.

## Scope
- In: the shared `SearchField` on `CatalogScreen` (same matching as TASK-082, over what the filters left); an "all levels" option in the level filter (`levelSection(..., allowAll = true)`), level state `CefrLevel | null`; with all levels the rows show their level badge; the filter summary names "all levels"; reset returns to the learner's level (the default stays the own level). A pack with one level still has no level filter.
- Out: any change to the default level; no new strings (`stats_words_all_levels`, `stats_search_empty` exist).

## Tests
`CatalogScreen.test.tsx`: "all levels" counts the whole bank, shows it in the summary, and reset returns to the own level; search by word and by shown meaning across all levels, no-match text, clear.
