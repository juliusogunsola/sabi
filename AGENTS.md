# AGENTS.md: Sabi

Antigravity agents read this file at the start of every task. It points to the PRD and context files and never repeats them.

## Layer 1: What is this?

### Project summary

Sabi is a web app where students at Nigerian universities ask course questions and get answers backed by checked APA 7 sources. It also answers from the student's own uploaded notes and writes longer pieces on request.
Source of truth: `docs/prd/sabi-prd-v0.3.md`. If this file and the PRD disagree, the PRD wins and you report the clash.

### Context map

| File              | Path                              | Read it when                                                                                                      |
| ----------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| This file         | `AGENTS.md`                       | Start of every task                                                                                               |
| PRD               | `docs/prd/sabi-prd-v0.3.md`       | Feature: PRD 3.2 by ID, then 4.1. AI answers: 3.3. Screens: 3.4. Error paths: 5.2. New tool: 4.2. Every plan: 5.3 |
| AI system prompt  | `docs/context/system-prompt.md`   | Any change in `src/lib/ai/`                                                                                       |
| Test sets         | `docs/context/test-sets/`         | Before `pnpm eval`                                                                                                |
| Crisis contacts   | `docs/context/crisis-contacts.md` | Any F21 work (read only)                                                                                          |
| Design links      | `docs/context/design-links.md`    | Any screen S1 to S16                                                                                              |
| Brand guide       | `docs/context/brand-guide.md`     | Any UI text, colour or type change                                                                                |
| Privacy and terms | `docs/context/legal/`             | S16, sign-up consent, F20                                                                                         |

## Layer 2: Stack and commands

### Tech stack and versions

| Tool         | Version        | Purpose                            |
| ------------ | -------------- | ---------------------------------- |
| Node.js      | 24 LTS         | Runtime, pinned in `.nvmrc`        |
| pnpm         | 10             | Package manager                    |
| Next.js      | 16, App Router | Web app framework                  |
| TypeScript   | 5.x            | Language, strict mode              |
| Prisma       | 7.x            | Database access and migrations     |
| PostgreSQL   | 17 on Neon     | `dev` and `main` database branches |
| Auth.js      | v5             | Google and email-code sign-in      |
| Tailwind CSS | v4             | Styling, no component library      |

Also used, exact versions in `pnpm-lock.yaml`: `@google/genai` (Gemini), Serwist `@serwist/next` (service worker), Dexie (offline chats), `browser-image-compression` (photos), Vitest, Playwright, ESLint with `typescript-eslint`, Prettier, Husky, gitleaks. Other PRD 4.2 services connect through variables in `.env.example`.

Install from a fresh clone, in order: `nvm use`, `corepack enable`, `pnpm install`, copy `.env.example` to `.env.local` and ask Julius for the values, `pnpm db:migrate`, `pnpm db:seed`, `pnpm dev`. The 2 db steps follow the Commands table permissions.

### Commands

| Task                                       | Command                                                     | Agent may run                          |
| ------------------------------------------ | ----------------------------------------------------------- | -------------------------------------- |
| Install, dev server                        | `pnpm install`, `pnpm dev`                                  | Yes                                    |
| Build, start                               | `pnpm build`, `pnpm start`                                  | Yes                                    |
| Type check, lint, format                   | `pnpm typecheck`, `pnpm lint`, `pnpm format`                | Yes                                    |
| Unit and end-to-end tests                  | `pnpm test`, `pnpm test:e2e`                                | Yes                                    |
| Secret scan, staged diff, diff size        | `pnpm secrets:scan`, `git diff --staged`, `git diff --stat` | Yes                                    |
| Seed                                       | `pnpm db:seed`                                              | Yes on local Docker, ask first on Neon |
| Dev migration, production migration, reset | `pnpm db:migrate`, `pnpm db:deploy`, `pnpm db:reset`        | Ask first                              |
| PRD test sets, real APIs, ₦2,000 cap       | `pnpm eval`                                                 | Ask first                              |

### Folder structure

```
.agents/skills/        One folder per skill, each with a SKILL.md
./                    AGENTS.md, package.json (scripts, engines), .nvmrc, .env.example, .env.local, .gitignore, tsconfig.json, pnpm-lock.yaml; .github/workflows/ holds CI
docs/prd/             PRD, read only
docs/context/         System prompt, test sets, crisis list, brand, design, legal
docs/agent-reports/   One report per slice
prisma/               schema.prisma, migrations, seed
src/app/              Routes and pages for S1 to S16
src/components/       UI components, one per file
src/lib/ai/           Gemini calls and prompt assembly
src/lib/sources/      Source search and F5 checks
src/lib/uploads/      Upload, shrink, malware scan, read
src/lib/limits/       Daily limits and usage meter; src/lib/offline/ holds the Dexie offline store
src/lib/payments/     Paystack; src/lib/auth/ holds Auth.js setup
tests/unit/           Vitest; tests/e2e/ holds Playwright, one file per PRD 3.4 key flow
tests/eval/           Runner for the PRD test sets
scripts/              One-off scripts
```

New files go in the folder whose purpose matches above. A file that fits no folder needs Julius's approval.

## Layer 3: How to write code

### Coding conventions

- `tsconfig.json` has `"strict": true`, and `pnpm typecheck` exits 0.
- `@typescript-eslint/no-explicit-any` and `@typescript-eslint/no-unused-vars` are set to `error`. Every new export has at least 1 import, checked by a search in review.
- Functions: max 40 lines (`max-lines-per-function`). Files: max 300 lines (`max-lines`). Components: max 150 lines (checked in review).
- File and folder names use kebab-case. Component names use PascalCase. One component per file.
- No commented-out code in any diff.
- Every new or changed function in `src/lib/sources/`, `src/lib/limits/`, `src/lib/payments/` and `src/lib/auth/` gets a Vitest test in `tests/unit/` in the same commit.
- UI text follows `docs/context/brand-guide.md`. Messages the PRD quotes are used word for word.
- Model IDs come only from `GEMINI_MODEL_FLASH` and `GEMINI_MODEL_PRO`. A model ID string in `src/` fails review.
- Branches: `feat/<PRD ID>-<slug>` or `fix/<PRD ID>-<slug>`. Commits: Conventional Commits with the PRD ID, for example `feat(F5): check DOI against Crossref`.
- GitHub Actions runs typecheck, lint, test, build and secret scan. A pull request merges only with all 5 green.

### Security and secrets

- Secrets live only in `.env.local` and Vercel environment variables. `.env.example` holds names with empty values. `.gitignore` lists `.env*` and `!.env.example`.
- The Husky pre-commit hook runs `pnpm secrets:scan` and `pnpm lint`. Never commit with `--no-verify`.
- Tests, seeds and fixtures use invented names and `@example.com` emails only. No real student data in logs.
- PostHog and Sentry calls never send a name, email, chat text or upload text. Review checks every event call.
- Unit and end-to-end tests mock Gemini, Crossref, OpenAlex, Paystack, Resend and R2. Only Paystack keys starting `sk_test_` outside production.
- Code for uploads, card data and file text must pass the PRD 4.1 Security tests and PRD 3.2 F7 test 3.

## Layer 4: Boundaries

### Always

- Before saying "done", run in order: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm build`, `pnpm secrets:scan`. All must exit 0. Any failure means "not done", with the failing output.

### Ask first

Ask in one line: `ASK: <action> | Why: <reason> | Could break: <risk>`. Wait for a "yes".

- Delete, move or rename any file.
- Run `pnpm db:migrate`, `pnpm db:deploy`, `pnpm db:reset`, or `pnpm db:seed` on Neon. Change `prisma/schema.prisma`. Add, remove or upgrade a dependency.
- Change environment variables, `.github/workflows/`, `AGENTS.md`, the PRD or anything in `docs/context/`.
- Run `pnpm eval`, call any paid API outside it, or touch any Paystack live key.

### Never

- Never push or merge to `main`. Push only to your own feature branch, then open a pull request.
- Never commit a secret. Check `pnpm secrets:scan` and read `git diff --staged` before each commit. If a secret was committed: stop, tell Julius the file and commit, and never rewrite history or rotate keys alone.
- Never build work without a PRD ID: F1 to F22, R1 to R25, S1 to S16 or E1 to E21. No ID means stop and ask.
- Never build L1 to L5 or anything in the PRD 3.1 out-of-scope table.
- Before every plan, read PRD 5.3. Work an open question there still decides is blocked. Every Q16 option keeps R11, so F9 and R11 are buildable. R12, R13 and the Q16 guide-only mode wait.
- Never write crisis phone numbers. F21 screens read only from `docs/context/crisis-contacts.md`.
- Never disable a lint rule, skip a test or weaken a check to get a pass.
- If two PRD items conflict, quote both IDs and ask.

## Layer 5: Workflow

### Start of every task

1. Read `AGENTS.md`, then the PRD sections the context map names, then PRD 5.3, then the files you will change.
2. Write a plan of max 7 steps. Name the PRD IDs, the files to change and the tests to add.
3. Wait for "go" if the plan changes more than 5 files, or touches `src/lib/auth/`, `src/lib/payments/`, `src/lib/sources/`, F21, `prisma/schema.prisma` or `docs/context/`.

### One slice at a time

- One slice is one "Done when" item from PRD 3.2, or one screen state from PRD 3.4.
- Max 200 changed lines per slice, measured with `git diff --stat`. Report after each slice and wait before starting the next.

### Definition of done loop

1. Build the slice.
2. Run every command in Layer 4 Always.
3. Check the slice against its PRD "Done when" item, line by line.
4. Any failure: fix and go back to step 2. After 3 failed loops on the same check, stop and report what failed, what you tried and the next step you suggest.
5. Done only when all checks exit 0 and each targeted "Done when" item is met, or marked "needs manual test" with the reason.

### Report after every slice

Post in chat and save to `docs/agent-reports/YYYY-MM-DD-<PRD ID>.md` with these headings: `PRD IDs covered`, `Files changed`, `Commands run (pass or fail)`, `Done when: met, not met, needs manual test`, `Risks and questions`, `Next slice proposed`, `Proposed AGENTS.md change`.

### Self-update

- When you hit a changed command, a moved path or the same mistake twice, write the exact line to add or replace under `Proposed AGENTS.md change`.
- Never edit `AGENTS.md` until Julius approves. Approved lines go in Lessons below.
- Lessons may grow until this file reaches 149 lines. Then Julius moves the oldest lesson into a layer above or removes it.

### Skill triggers

Skills live in `.agents/skills/<name>/SKILL.md`. Load the matching skill before step 1 of the plan, and name it in the plan.

- `citations`: F4, F5, F10, R7 to R10, E15, E18, or files in `src/lib/sources/`.
- `gemini-answers`: F3, F9, E12, R24, the PRD 4.1 cost switch, or files in `src/lib/ai/` or `src/app/api/chat/`.
- `uploads`: F6 to F8, R19 to R21, E3, E10, E11, E19, S7, S8, or files in `src/lib/uploads/` or `src/app/api/uploads/`.
- `plans-and-limits`: F15, F16, E7, E12, E13, E14, S10 to S12, or files in `src/lib/limits/`, `src/lib/payments/` or `src/app/api/paystack/`.
- `low-data-pwa`: F12, F18, F19, F22, E1, or `src/app/sw.ts`, `src/app/manifest.ts` or `src/lib/offline/`.
- `evals` (manual): only when Julius asks for an eval run. Never load it on your own.

## Lessons

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
