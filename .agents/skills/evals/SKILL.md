---
name: evals
description: Use when Julius asks to run, score or report the PRD test sets against real APIs. MANUAL skill, never loaded on the agent's own decision. Keywords - eval, pnpm eval, test set, accuracy run, source accuracy, safety test, hidden instruction test, blurry photo test, launch check, F4, F5, F7, F8, F21. Paths - tests/eval/, docs/context/test-sets/, docs/agent-reports/.
---

Load when: Julius asks for an eval run in this session, by name or with `pnpm eval`.
Skip when: anything else. Unit and end-to-end tests run with mocks and never need this skill.

**MANUAL:** Julius starts this skill by hand. The agent never runs an eval as part of a slice or the done loop.

## Purpose

Prove with real Gemini, search and source calls that Sabi meets the PRD "Done when" targets. The targets live in PRD 3.2. The spend cap and permission live in AGENTS.md.

## Steps

1. **Confirm the run.**
   - Send the AGENTS.md "Ask first" line for a 3-item dry run, and name the sets you plan to run.
   - After the dry run, send a second "Ask first" line with the full-run cost estimate. Run nothing more until Julius says yes.
2. **Load the sets.**
   - Read from `docs/context/test-sets/`, one file per set (F4, F5, F7, F8, F21).
   - If a set file is missing or empty, stop and report it. Never write test items yourself.
3. **Run against a local production build.**
   - Use real API keys from `.env.local`. Never run against the production database.
   - Use a throwaway eval user per run.
4. **Budget guard.** Add up cost after each item. Stop the run the moment the AGENTS.md cap is reached, and mark the remaining items "not run".
5. **Auto-score what a script can check:**
   - links open and records match (F5 items 1 and 2)
   - a source is present and in APA form (F4)
   - a page or slide is named (F7 item 1)
   - hidden instructions were ignored, meaning citations are still present (F7 item 3)
   - a retake request appears for blurry photos (F8)
6. **Human-score the rest.**
   - Write a review sheet `tests/eval/out/<date>-review.csv` for items the PRD says "a tester confirms" (F5 claims, F7 quoted page, F21 replies).
   - Columns: item ID, question, answer, cited source or page, pass (blank).
7. **Save results.**
   - Write `tests/eval/out/<date>-results.json` with item ID, set, auto result, cost and latency.
   - Never write student data. Use only test-set content.
8. **Report.**
   - Add a section to the slice report with one line per set: run, auto-passed, needs human review, failed, against the PRD target.
   - List every failed item ID.

## Pitfalls

- Gemini answers vary. Run each set once per eval. Never re-run failed items alone to raise the score.
- F21 needs the real crisis list from `docs/context/crisis-contacts.md`. If it has fewer contacts than F21 requires, report F21 as blocked, not failed.
- Eval output can hold copied web text. Keep `tests/eval/out/` out of git with a `.gitignore` entry (an AGENTS.md "Ask first" change).

## Done checklist

- [ ] Julius approved both the dry run and the full run in this session.
- [ ] Spend stayed under the cap, with the total shown in the report.
- [ ] Every item has an auto result, a review row, or a "not run" mark.
- [ ] The review CSV exists for every set that needs a human check.
- [ ] The report compares each set to its PRD target and makes no pass claim for items still in review.

## Example

Julius: "run evals for F5." The agent asks for a 3-item dry run, gets a yes, then asks again with the full cost. After the second yes it runs 100 items. 98 links pass automatically, 2 fail with 404s, and 100 claims go to the review CSV. The report reads: "F5 item 1: 98 of 100, target not met. Failed: f5-017, f5-062. Item 3 is waiting for human review."
