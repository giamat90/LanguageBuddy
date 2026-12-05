# TASK-082 — Search the vocabulary by word or translation

**Status:** `done`
**Assigned to:** Developer (Sonnet)
**Written by:** Tech Lead
**Depends on:** none

---

## Context

User story (Product Owner, 2026-12-05): *"As a LanguageBuddy user I want to search a word in the vocabulary on the main page by its name or by its translation."*
The vault (home, `VaultScreen`) lists saved words newest first, 20 per page. A learner with a few hundred words has no way to find one but scrolling.

---

## Scope

### In scope
- A search field on the vault screen, under the action buttons, shown when the vault has words (or a query is typed).
- Matching on the **headword** (also with its article, "die Katze"), on the **meaning as the row shows it** (in the learner's UI language), and, for a pack with a reading layer (Chinese), on the word's **pinyin** with or without tone marks.
- Case-, accent- and spacing-insensitive matching, in every app (no language-specific `if`).
- Headword matches listed before meaning-only matches.

### Out of scope
- Searching the whole word bank (the catalog screen does that by browsing).
- Searching examples or notes, fuzzy/typo-tolerant matching, search history.
- Any schema change.

---

## Acceptance Criteria

- [x] AC1: typing in the field filters the vault list to words whose headword, headword with article, or displayed meaning contains the query.
- [x] AC2: matching ignores case, diacritics and whitespace ("gemutlich" finds *Gemütlichkeit*, "strasse" finds *Straße*, "nihao" finds 你好 by *nǐ hǎo*).
- [x] AC3: a word whose headword matches comes before one that matches only by meaning; a headword that starts with the query comes first; otherwise vault order (newest first) is kept.
- [x] AC4: the search covers the **whole** vault, not only the pages loaded so far; paging is off while a query is active.
- [x] AC5: no match shows `vault_search_empty`; the clear button (✕) empties the query and restores the normal list.
- [x] AC6: the field is hidden on an empty vault.
- [x] AC7: new strings in all 13 UI files; parity test green. `tsc`, `npm test`, `test:app -- es` and `-- zh` green.

---

## Technical Spec

### Files to create
```
mobile/src/lib/vaultSearch.ts           — pure matching and ranking
mobile/__tests__/vaultSearch.test.ts    — unit tests (German pack, testPack, a reading pack)
```

### Files to modify
```
mobile/src/services/vaultService.ts     — fetchAllVault(): every saved word, newest first (same columns as fetchVault)
mobile/src/screens/VaultScreen.tsx      — search field, filtered list, empty-result text
mobile/src/i18n/*.ts (13)               — vault_search_placeholder, vault_search_clear, vault_search_empty (%{query})
mobile/__tests__/VaultScreen.test.tsx   — screen tests
mobile/__tests__/vaultWord.test.ts      — fetchAllVault over the in-memory DB
mobile/__tests__/activeApp/content.test.ts — each app finds its sample word by headword and by meaning
```

### `lib/vaultSearch.ts`
```ts
/** Lower-case, no diacritics, ß→ss, no whitespace: the form both sides of a comparison take. */
export function searchKey(s: string): string;

export interface SearchFields { headwords: string[]; meanings: string[] }

/** Fields of a saved word: headword (pack.fold applied too), "article word", the reading when the pack has one; the displayed meaning. */
export function vaultSearchFields(
  item: Pick<VaultItem, 'word' | 'article'>, meaning: string | null, pack: LanguagePack): SearchFields;

/** Items matching `query`, ranked: headword prefix, headword contains, meaning contains; stable. Blank query → items unchanged. */
export function filterVault<T>(items: readonly T[], query: string, fieldsOf: (item: T) => SearchFields, fold?: (s: string) => string): T[];
```
- `searchKey`: `normalize('NFKD')`, strip U+0300–U+036F, lower-case, `ß`→`ss`, remove all whitespace.
- A headword is compared as `searchKey(word)` and `searchKey(pack.fold(word))` (so a pack's own folding, e.g. French œ→oe, also applies); the query is matched when either `searchKey(query)` or `searchKey(fold(query))` (the screen passes `pack.fold`) is contained in a field key.
- The reading comes from `bankReading(word)?.pronunciation` only when `pack.reading` is set (searching never reveals an answer, so it ignores the Pinyin visibility setting).

### `fetchAllVault()`
Same SELECT as `fetchVault` without `LIMIT/OFFSET`. A vault holds hundreds of words: loading it once per query session is cheap.

### Screen
- State: `query`, `allItems: VaultItem[] | null`. When `query` turns non-blank and `allItems` is null, load `fetchAllVault()`; a load started before a newer one is ignored (request counter). On focus, `allItems` is reset to null and reloaded if a query is active (a word saved meanwhile shows up).
- List data: blank query → the paged `items`; else `filterVault(allItems ?? [], query, …)` with the meaning computed by `localizedText(lang, 'meaning', { word }, it, en)` — exactly what the row shows.
- `onEndReached` does nothing while a query is active. Empty component: `vault_search_empty` with the query when searching.
- `TextInput`: `testID="vault-search"`, `accessibilityLabel=t('vault_search_placeholder')`, `autoCorrect={false}`, `autoCapitalize="none"`, colours from `theme/colors`. Clear button: `accessibilityRole="button"`, label `vault_search_clear`, shown when the query is non-empty.
- A load failure logs with `console.error` and shows `vault_error`.

---

## Tests (write first, see them fail)

`vaultSearch.test.ts`
- `searchKey` folds case, accents, ß and spaces.
- blank / whitespace query returns the items unchanged.
- finds by headword, by "article word", by meaning; case- and accent-insensitive (German pack and testPack).
- ranking: headword prefix > headword contains > meaning only; ties keep input order.
- reading: with a pack whose `reading` is set, a pinyin query without tones finds the word; with no reading, the pinyin is not a field.

`VaultScreen.test.tsx`
- typing a headword shows only matching rows; typing a meaning shows the word; the whole vault is searched (a word not in the first page is found via `fetchAllVault`).
- no match shows the empty-search text; ✕ restores the full list.
- no search field when the vault is empty.

`vaultWord.test.ts`: `fetchAllVault` returns every saved word, newest first.

`activeApp/content.test.ts`: the app's A1 sample word is found by its headword and by its Italian meaning.

---

## Definition of Done
- [x] All acceptance criteria checked, tests green, strings in all UI files
- [x] CONTEXT.md updated
- [ ] Commit `feat(TASK-082): search the vocabulary by word or translation` — when the Product Owner asks
