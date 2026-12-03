---
name: plans-and-limits
description: Use when building or changing what a student is allowed to do today and what they pay. Keywords - daily limit, usage meter, question count, upload count, reset, midnight Lagos, Africa/Lagos, free tier, paid plan, upgrade, Paystack, webhook, card, bank transfer, USSD, renewal, reminder, cancel, unlock, F15, F16, E7, E12, E13, E14, S10, S11, S12. Paths - src/lib/limits/, src/lib/payments/, src/app/api/paystack/.
---

Load when: the task touches F15, F16, E7, E12 counting, E13, E14, screens S10 to S12, or any file in `src/lib/limits/`, `src/lib/payments/` or `src/app/api/paystack/`.
Skip when: the task needs a weekly plan or any price other than the monthly plan. That is blocked by PRD Q17, so stop and ask.

## Purpose

Keep the meter honest. Count each question and upload once, unlock paid limits only after Paystack confirms the right payment, and never lose a student's work at the limit. The numbers live in PRD 3.2 and A3, never in code comments or here.

## Steps

1. **Store limits in one config.**
   - Put the free and paid values in one config module that reads from PRD-approved values.
   - Tests import the config. They never repeat the numbers.
2. **Day key.**
   - Count usage per `(userId, dayKey)`.
   - Build `dayKey` with `Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' })`.
   - No reset job: a new day key is a fresh count.
3. **Count once.**
   - The client sends a UUID per message, and the upload flow sends one per file.
   - Insert usage with a unique constraint on `(userId, itemId)`, so a retry after a dropped connection never counts twice (F12).
   - Questions and uploads are separate counters. Ratings, copies and source opens never call the counter.
4. **Long writing.** Each part from `gemini-answers` gets its own message ID and counts once (E12, A12).
5. **Meter before send.**
   - The server returns both remaining counts with each chat load and after each answer or upload.
   - The meter shows both next to Send. When the question count is 0, show S12 instead of sending.
6. **Limit mid-task (E7).** Save the draft and chat before showing S12, then show the reset time from the day key.
7. **Start a payment.**
   - Card: create a Paystack transaction on the monthly plan code, which handles renewal.
   - Bank transfer or USSD: create a one-off transaction and store `paidUntil` = now + the F16 period.
   - Put the Sabi `userId` in the transaction metadata.
8. **Webhook.**
   - Read the raw body with `await req.text()`. Check `x-paystack-signature` as HMAC SHA512 of the raw body with the secret key, and reject on mismatch.
   - Then confirm with `GET /transaction/verify/:reference`.
   - Unlock only if status is `success`, currency is `NGN`, the amount equals the plan price in config, and the metadata `userId` matches.
   - Store `reference` as unique, so a repeat webhook is a no-op.
9. **Unlock.**
   - Set the plan only after step 8 passes.
   - If the client waits longer than the F16 unlock time, poll as described in E13. On final failure, alert the team. The alert channel is decision D6.
10. **Renewal.**
    - A daily scheduled job sends the F16 reminder to non-card payers before `paidUntil`. After `paidUntil`, they return to free with all data kept (E14).
    - Vercel Cron needs a new `vercel.json` file. Follow AGENTS.md "Ask first" before adding it.
    - Card cancel disables the Paystack subscription and keeps paid limits until the period ends.

## Pitfalls

- Never trust the client's redirect or callback as proof of payment. Only step 8 unlocks.
- Next.js may parse the body before you read it. Always use the raw text for the signature.
- Auto-renew for bank transfer and USSD waits on PRD Q8. Build manual renewal only.
- **Open conflict (D8):** at 0 questions left, F15 shows S12, but R17 needs a care reply for a student in danger. Never build the S12 send block without Julius's answer to D8.

## Done checklist

- [ ] The day key flips at 00:00 Africa/Lagos in a test with a frozen clock at 23:59 and 00:00 (`pnpm test`).
- [ ] The same message ID or upload ID sent twice counts once (`pnpm test`).
- [ ] The first question over the free limit returns S12 and no Gemini call, once D8 is settled (`pnpm test`).
- [ ] A bad signature is rejected, and a repeated reference changes nothing (`pnpm test`).
- [ ] A verified payment with a wrong amount, wrong currency or wrong `userId` unlocks nothing (`pnpm test`).
- [ ] A failed charge keeps the student on free with the provider's reason shown (`pnpm test`).
- [ ] The reminder and the downgrade job are tested with a frozen clock (`pnpm test`).

## Example

At 23:58 Lagos time, Musa has 0 free questions left. The meter shows 0, and tapping Send opens S12 with the reset time. At 00:01 a new day gives him his free questions back. Later he pays by USSD. Paystack's message is checked for the right signature, amount and account before his paid limits switch on.
