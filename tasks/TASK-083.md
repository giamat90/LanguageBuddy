# TASK-083 — Search in the word lists of the statistics

**Status:** `done`
**Assigned to:** Developer (Sonnet)
**Written by:** Tech Lead
**Depends on:** TASK-082

## Context
Product Owner, 2026-12-06: "I want same search also in word list in every stats". The lists behind each statistics number (`/(app)/stats-words`: a tier, all saved, a level, a topic) have no search.

## Scope
- In: the TASK-082 search field (same matching and ranking: headword, with article, pinyin, the meaning the row shows) on `StatsWordsScreen`, for every filter kind. It narrows what the status / level / topic filters left. The vault's field becomes a shared component.
- Out: the catalog screen (📖), which has its own filters; a new matching rule.

## Technical Spec
- `components/ui/SearchField.tsx` (field + ✕ clear, `testID` prop, default `vault-search`); `VaultScreen` uses it.
- `StatsWordsScreen`: `query` state; `shown = filterVault(view.entries, query, …)` with the meaning from `localizedText(lang, 'meaning', { word, level }, …)` exactly as `CatalogRow` shows it; field `testID="stats-words-search"`, hidden when the list is empty and no query. The header count stays the size of the list before the search.
- New string `stats_search_empty` (`%{query}`) in 13 files ("No words match …"; the vault's text says "saved word", wrong for a bank list).

## Tests
`StatsWordsScreen.test.tsx`: filters a tier list by word and by meaning and clears; no-match text; no field on an empty list; works inside a level list (whole bank).
