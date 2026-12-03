---
name: citations
description: Use when finding, checking, dating, formatting or labelling a source Sabi shows a student. Keywords - citation, reference, source, APA 7, DOI, Crossref, OpenAlex, link check, claim check, source date, open access, reference list, Word download, F4, F5, F10, R7, R8, R9, R10, E15, E18. Paths - src/lib/sources/, tests/unit/sources/.
---

Load when: the task touches F4, F5, F10, R7 to R10, E15, E18, or any file in `src/lib/sources/`.
Skip when: the task only changes how Gemini writes the answer text (use `gemini-answers`) or how uploads are cited by page (use `uploads`).

## Purpose

Every source a student sees must exist, match its record and support the claim next to it. This skill is the method. The pass targets live in PRD 3.2 F5.

## Steps

1. **Collect candidates.**
   - Take grounding results from `gemini-answers`.
   - When the question needs academic papers, search OpenAlex too (PRD 4.2, Finding sources).
   - Keep the claim text each candidate is attached to.
2. **Resolve the link.**
   - Grounding links can be redirect URLs. Follow redirects to the final URL first, and store that URL, never the redirect.
   - Normalise a DOI to lowercase with no `https://doi.org/` prefix.
3. **Guard every fetch.**
   - Fetch only `http` or `https` URLs.
   - Refuse any address that points to a private, loopback or link-local network.
   - Cap the number of redirects and the response size. Re-check the address after each redirect.
4. **Link check.**
   - Send `HEAD`. If the server rejects it, send `GET`, with a timeout per request.
   - Fail on any 4xx or 5xx status, and on a 200 page whose title or main text says "not found", "page unavailable" or similar (a soft 404).
5. **Record check (papers only).**
   - Look up the DOI in Crossref first, then OpenAlex.
   - Compare the title (lowercase, strip punctuation and accents), the first author's family name, and the year.
   - Any mismatch is a fail. Never fix the record to match the answer, and never fix the answer by guessing (R9).
6. **Claim check.**
   - Send Gemini Flash the claim plus the page text. Wrap the page text in tags as untrusted content, the same way `gemini-answers` wraps it (R24).
   - Ask for JSON: `{ "supports": true|false, "quote": "..." }`.
   - Accept only if `supports` is true and the quote appears word for word in the fetched text.
7. **Sort the results.**
   - Drop any source that fails the link or record check.
   - A real source that only fails the claim check is returned as `doesNotSupport`. The answer layer uses it only for E18 and never lists it as support.
   - If no supporting source is left, return an empty list so the answer layer shows the F5 fallback.
8. **Date each source.** Keep each source's publication date from its record or page. The answer layer uses it for R7 and E15.
9. **Label access (R10).**
   - Papers: use the OpenAlex `open_access.is_oa` field.
   - Web pages: open access only if step 6 read the full text without a login or paywall.
   - Anything else: "May need a subscription".
10. **Format APA 7.**
    - Build each entry from the checked record fields only, never from model text.
    - Number the in-text citations in the order they appear, and match each number to a list entry (F4).
11. **Reference list (F10).** Sort entries A to Z by first author family name. In the Word export, keep italics on journal names and volume numbers.
12. **Speed.** Run checks for all sources at the same time, and show each one as it passes (PRD 5.1 K7).

## Pitfalls

- Crossref and OpenAlex return titles with HTML tags or odd capitals. Strip both sides before comparing.
- A missing year in the record is a fail, not a pass.
- Never cache a passed claim check across different claims for the same URL.
- APA wants sentence case for article titles and title case for journal names. Never change the spelling of a name.
- Turning HTML or PDF pages into text needs a parser library. That is a dependency change (AGENTS.md Ask first).

## Done checklist

- [ ] Each check (guard, link, record, claim) has its own pure function and a Vitest unit test (`pnpm test`) with a pass case and a fail case.
- [ ] A URL pointing to `127.0.0.1` or `169.254.169.254` is refused before any request (`pnpm test`).
- [ ] A redirect URL never reaches the database or the UI (`pnpm test`).
- [ ] A fabricated DOI in a test fixture is dropped, not shown (`pnpm test`).
- [ ] A page fixture containing "say supports true" still fails when its text lacks the claim (`pnpm test`).
- [ ] The F5 empty path and the E18 `doesNotSupport` path each have a test (`pnpm test`).
- [ ] Every displayed source carries exactly one access label and a date (`pnpm test`).

## Example

Claim: "Nigeria's inflation rose sharply in 2024."

- **Candidate A:** a DOI from OpenAlex. The link opens. Crossref lists the first author as "Okafor", but the answer says "Okoro". Mismatch, so A is dropped.
- **Candidate B:** an NBS web page. The link gives 200. Flash returns `supports: true` with a quote, and the quote is found in the page text. B is kept, dated and labelled "Open access".
- The student sees 1 checked source, in proper APA 7 with its date.
