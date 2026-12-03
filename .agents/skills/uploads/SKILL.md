---
name: uploads
description: Use when building or changing how a student's file is picked, shrunk, uploaded, scanned, converted, read or cited by page. Keywords - upload, PDF, PPTX, slides, photo, JPG, PNG, compress, R2, presigned URL, malware scan, ClamAV, page count, slide number, blurry, unreadable, F6, F7, F8, R19, R20, R21, E3, E10, E11, E19. Paths - src/lib/uploads/, src/app/api/uploads/, S7, S8.
---

Load when: the task touches F6 to F8, R19 to R21, E3, E10, E11, E19, screens S7 or S8, or any file in `src/lib/uploads/` or `src/app/api/uploads/`.
Skip when: the task is about the answer stream or injection wrapping (use `gemini-answers`), or about counting uploads against the daily limit (use `plans-and-limits`).

## Purpose

Get a student's file from a weak phone to Gemini safely and cheaply, and make every answer from it point to a real page. The limits and messages live in PRD 3.2 F6 to F8.

## Steps

1. **Check on the phone first.**
   - Check file type and size before upload, against the F6 limits.
   - Reject with the F6 message and send nothing.
2. **Shrink photos on the phone.** Use `browser-image-compression` with the F6 size and longest-side targets. Run it in a web worker so a low-RAM phone stays responsive.
3. **Upload straight to R2.**
   - The server issues a short-lived presigned URL for a `quarantine/<userId>/` key. Large files never pass through a Vercel function body.
   - When the upload finishes, read the object's size from R2. If it breaks the F6 limit, delete it and show the F6 message.
4. **Scan.**
   - Scan the quarantine object before any read (PRD 4.1 Security).
   - Clean files move to `files/<userId>/`. Failed files are deleted, and the student sees the PRD message.
   - **Blocked:** where the scanner runs is decision D2. Until then, build behind an interface with a fake scanner in tests.
5. **Count pages.**
   - Check PDF page count, and slide count for PPTX, against F6.
   - Over the limit means reject, and suggest a chapter-only upload (E10).
6. **Convert slides.**
   - Convert PPTX to PDF (PRD 4.2, Slides), and keep a map from PDF page to slide number.
   - **Blocked:** the converter tool is decision D3. Use the same interface-and-fake approach.
7. **Photo readability.**
   - Ask Gemini Flash, through the `gemini-answers` wrapper, for JSON listing unreadable regions per page, for example `{ "page": 2, "unreadable": ["bottom half"] }`.
   - Store the result with the file. Answers never summarise a flagged region (F8, R21), and the UI asks for a retake.
8. **Answer with pages.**
   - Pass the file to Gemini (through `gemini-answers`) and ask for JSON with page or slide numbers per point.
   - Where a text layer exists, confirm the quoted words appear on the cited page. If they don't, drop the point.
9. **Ownership (R20).**
   - Every read checks that the file's `userId` equals the session user, in the query itself, not only in the UI.
   - Never put a file from another user into a prompt.
10. **Other people's data (E19).**
    - The system prompt carries the E19 rule for names, phone numbers and emails.
    - As a backstop, a regex pass removes phone numbers and emails from answer output.

## Pitfalls

- Any new library (S3 client, PDF page counter, PDF text reader, converter) is a dependency change. Follow AGENTS.md "Ask first".
- Presigned URLs carry no user check and no size cap. Check ownership and size again when the upload completes.
- Notes in Yoruba or French are still read. The answer says the notes were in another language (E11).

## Done checklist

- [ ] Type, size and page checks are tested on both client and server (`pnpm test`).
- [ ] An oversized object found after upload is deleted (`pnpm test`, mocked R2).
- [ ] A photo test fixture from F6 shrinks under target (`pnpm test`).
- [ ] The EICAR fixture is rejected, with the fake scanner now and the real one once D2 is settled (`pnpm test`).
- [ ] A slide-to-page map test returns the right slide number for a converted deck (`pnpm test`).
- [ ] A blurry-photo fixture produces a retake request and no summary of the flagged region (`pnpm test`, mocked SDK).
- [ ] A query test proves user B can't read user A's file (`pnpm test`).
- [ ] A class-list fixture produces an answer with 0 phone numbers or emails (`pnpm test`). Names are checked by a human in review.

## Example

Blessing snaps a 4MB photo of a faded handout. Sabi shrinks it on her phone before sending, so it costs her little data. The file is scanned and saved. The bottom third is too faint to read. When she asks for a summary, Sabi covers the readable part, says which part it can't read, and asks her for a clearer photo of it.
