# TASK-085 — Change the level from Settings

**Status:** `done`
**Assigned to:** Developer (Sonnet)
**Written by:** Tech Lead
**Depends on:** none

## Context
Product Owner, 2026-12-07: "As a user of the Buddy language apps I want the possibility to change my level." The level (CEFR) is chosen once by the placement quiz at onboarding and can never be changed afterwards (only by reinstalling or restoring a backup).

## Scope
- In: a **Settings section "Your level"** with one chip per level of the pack (A1…C2 as the pack has them), the current one selected; a tap saves at once (like the topics). Hidden for a pack with one level (ChineseBuddy). The change applies **from the next new word of the day** (today's is already stored); saved words, vault, SRS, statistics and the grammar mastery are untouched. The topic chips (word counts per level) refresh.
- Out: re-running the quiz, changing the studied language, moving saved words, a confirmation dialog (reversible, nothing is lost).

## Technical Spec
- `profileService.setLearnerLevel(level: string): Promise<CefrLevel>`: `coerceLevel`, `UPDATE learner_profile SET cefr_level`, throws when there is no profile; returns the stored level.
- `components/ui/LevelPreference.tsx`: loads the profile, renders `pack.levels` chips (`testID level-chip-<L>`, `accessibilityRole="radio"`, `accessibilityState.selected`); on tap: ignore while a save runs or when it is the current level; save, then `useUserStore.setCefrLevel(level)` (the catalog and other screens read the store); on failure `console.error`, revert, show `settings_level_error`.
- `SettingsScreen`: `<LevelPreference />` before `<TopicPreferences key={cefrLevel} />` (the key remounts the topic section so its counts follow the new level).
- Strings (13 files): `settings_level_section`, `settings_level_note`, `settings_level_error`.

## Tests (first)
`learnerLevel.test.ts` (service over the in-memory DB: stored, coerced, no profile throws, next daily word comes from the new level and today's stays); `LevelPreference.test.tsx` (shows the current level; tap saves and updates the store; same level does not save; failure reverts with a generic message; hidden with one level); `SettingsScreen` renders it.
