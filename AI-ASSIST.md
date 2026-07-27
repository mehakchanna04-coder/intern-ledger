# Intern Ledger — AI-assisted build notes

## 1. Prompts used
See PROMPTS.md — 3 prompts: initial build (Claude Code, plan mode), test suite, plus small dev-utility prompts (e.g. launching the dev server). Claude Code credits ran out mid-task, so the test suite and review were done via Claude chat — same workflow, different surface.

## 2. How AI assisted
- Scaffolded the full app (Vite + React + TS) from one precise prompt: state shape, validation, filtering, persistence.
- Got several things right unprompted that I had expected to fix manually: Intl.NumberFormat for PKR (not a hardcoded "Rs"), stable keys (expense.id, not index), per-item delete aria-labels, and try/catch around localStorage reads.
- Generated the 9-test vitest suite matched to my component, saving the boilerplate.

## 3. Manual improvements and corrections (after code review)

1. **Unreachable validation discovered by a failing test:** the AI wrote a
   "greater than zero" check, but also set min="0" on the number input — so the
   browser's native validation blocked negative submissions before handleSubmit
   ever ran. The app's accessible role="alert" error was dead code for negatives;
   users got an inconsistent browser tooltip instead. Fixed with noValidate on
   the form so the app's own validation handles all cases. Found because the
   "rejects a negative amount" test failed (8/9) against the custom alert.
   (commit: fix: negative-amount validation was unreachable)

2. **Corrupted-storage bug → "PKR NaN":** loadExpenses checked the parsed value
   was an array but not the shape of items inside it. Injecting a malformed entry
   via DevTools rendered a row showing "PKR NaN". Added an isValidExpense type
   guard and filter items on load.
   (commit: fix: validate localStorage items on load)

3. **Contradictory accessibility attributes:** the error message had both
   role="alert" (assertive) and aria-live="polite" — conflicting semantics.
   Removed aria-live; role="alert" already announces assertively.
   (commit: fix: remove contradictory aria-live on alert)

4. **UX judgment call:** after each add, the category select reset to Food,
   punishing repeated entries in the same category. Removed the reset so the
   last-used category sticks.
   (commit: fix: keep last-used category after adding)

Each fix is its own commit; the test suite (9/9) was re-run after every change.

## 4. Verification
Final: 9/9 tests passing (vitest + @testing-library/react). `npm run build` (tsc + vite) completes with no errors.

