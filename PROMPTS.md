# Prompts used — Intern Ledger

## Prompt 1 — initial build

Build a small React + TypeScript expense tracker app called "Intern Ledger". Requirements:
- Add an expense via a form: description (text), amount (positive number), category (select: Food / Transport / Study / Other) — submit by Enter or an Add button
- Reject empty descriptions and amounts that are zero, negative, or not a number
- Delete an expense
- Filter view by category: All / Food / Transport / Study / Other
- Show a running total of the visible (filtered) expenses, formatted in PKR
- Each expense shows when it was added
- Persist to localStorage so data survives reload
- Functional components and hooks only; logic in App.tsx, styles in App.css
- Every interactive element needs a meaningful aria-label

Write tests for this component using @testing-library/react and vitest covering: adding an expense by Enter and by button, rejecting empty description, rejecting zero/negative/non-numeric amounts, deleting an expense, filtering by category, the total recalculating when the filter changes, and persistence across a remount. Run them and fix the component until they pass.