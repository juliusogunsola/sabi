---
name: low-data-pwa
description: Use when building or changing how Sabi behaves on weak phones, slow networks or no network. Keywords - PWA, install, home screen, Add to Home Screen, iPhone hint, service worker, Serwist, offline, Dexie, IndexedDB, outbox, reconnect, resume, network drop, low-data mode, data usage, sign-out wipe, F12, F18, F19, F22, E1. Paths - src/app/sw.ts, src/app/manifest.ts, src/lib/offline/.
---

Load when: the task touches F12, F18, F19, F22, E1, or `src/app/sw.ts`, `src/app/manifest.ts` or `src/lib/offline/`.
Skip when: the task is about generating the answer on the server (use `gemini-answers`) or counting a resent question (use `plans-and-limits`).

## Purpose

Make Sabi usable through power cuts, data rationing and 2GB phones. Chats stay readable offline, cut-off answers come back whole, and nothing is downloaded that the student didn't ask for. The targets live in PRD 3.2 and 4.1.

## Steps

1. **Manifest.** Use `src/app/manifest.ts` with name, icons from the brand guide, `display: "standalone"`, and `start_url` pointing to the chat home.
2. **Service worker.**
   - Set up Serwist in `src/app/sw.ts`. Precache only the app shell.
   - Use network-first for pages and cache-first for static assets. Never cache API responses holding chat text in the service worker. Dexie holds those.
3. **Offline store.**
   - In `src/lib/offline/db.ts`, create Dexie tables `chats`, `messages` and `outbox`.
   - Keep only the most recent chats, up to the F22 count. Trim older ones on each save.
4. **Outbox.**
   - A question typed offline goes to `outbox` with its client message ID.
   - Send the outbox on the `online` event and on app open. Background Sync is missing on iPhone Safari, so never rely on it.
   - The message ID makes resends safe (see `plans-and-limits`).
5. **Resume after a drop (F12, E1).**
   - On reconnect or app open, fetch every message still marked `streaming` or newer than the last saved chunk.
   - Replace the partial text with the server row. `gemini-answers` keeps writing that row while the phone is off.
6. **Install prompt (F19).**
   - Count visits in `localStorage`. Catch `beforeinstallprompt`, and show the button from the visit in F19.
   - On iPhone Safari, detect iOS with `navigator.standalone === false` and show the F19 hint once, then store a flag.
7. **Low-data mode (F18).**
   - Store the setting on the profile and in `localStorage` so it holds across sessions.
   - When it's on: no images, no link previews, and `prefetch={false}` on every `next/link`.
8. **Sign-out wipe (F22).** On sign-out, run `db.delete()` on Dexie, then clear Serwist runtime caches, before redirecting.

## Pitfalls

- Wrap every `localStorage` and IndexedDB call in try/catch. Private mode and full storage throw errors.
- Test on the lowest device in PRD 4.1 (Responsiveness), not a laptop. Memory limits show up only there.

## Done checklist

- [ ] A Playwright test in offline mode opens the saved chats and shows full answers (`pnpm test:e2e`).
- [ ] A Playwright test cuts the network mid-answer, restores it, and finds the full answer within the F12 time (`pnpm test:e2e`).
- [ ] A question typed offline sends once after reconnect, and the server counts it once (`pnpm test:e2e`).
- [ ] Sign-out leaves Dexie empty and runtime caches cleared, asserted in the test (`pnpm test:e2e`).
- [ ] A low-data chat measured in Playwright stays under the F18 budget (`pnpm test:e2e`).
- [ ] The iPhone hint appears once and never again. The test stubs `navigator.standalone` and uses an iOS user agent (`pnpm test:e2e`).

## Example

Blessing's light goes off halfway through an answer. The server keeps writing the message row. Twenty minutes later she opens Sabi. The app sees a message still marked `streaming` locally, fetches the server row (now `complete`), replaces the partial text, and saves it to Dexie so she can read it offline tonight.
