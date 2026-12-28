# AGENTS.md — OpenCode Engineering & Git Workflow Rules

## 1. Strict Git & PR Discipline (Mandatory)
- **NEVER commit directly to `main`.**
- For every single feature, component, API route, schema update, or test suite:
  1. Create a dedicated branch from `main`: `git checkout -b <type>/<short-scope>` (e.g., `feat/sidebar-shell`, `test/profile-api`, `style/toast-animation`).
  2. Write clean, modular, strictly typed TypeScript (no `any`).
  3. Run verification before committing:
     ```bash
     npm run lint && npm run typecheck && npm test
     ```
  4. Commit using Conventional Commits (`feat:`, `fix:`, `test:`, `style:`, `refactor:`, `docs:`, `chore:`) with a clear body.
  5. Push the branch and open + merge a Pull Request using GitHub CLI (`gh pr create` + `gh pr merge --merge --delete-branch`) so every PR is recorded cleanly on GitHub with `--no-ff` merge history.
  6. Update `PROGRESS.md` with the PR number, commit count, and current status.

## 2. Code & Quality Standards (For 7+ Rating)
- **Test File Ratio:** Every feature PR must either include unit tests (`*.test.ts` / `*.test.tsx`) or be immediately followed by a dedicated `test/*` PR. Target >= 25% test files.
- **No Dead Code / No Boilerplate Bloat:** Every file must be imported and used. Use real Zod validation, proper error handling, and accessible ARIA attributes.
- **Visual Fidelity:** Follow `SPEC.md` color tokens, serif/sans-serif font pairing, and exact VVIT ERP layout structure.
- **Animations:** Use Framer Motion (`AnimatePresence`, `motion.div`, `layoutId`) for tab transitions, modals, drawers, and the login success toast.
- **Local DB:** Use Prisma + SQLite (`prisma/dev.db`) with idempotent seeding (`npx prisma db seed`).
## 3. GitHub Account Attribution (`bhanu4125/erp`)
- Before starting any batch, verify:
  1. `git remote get-url origin` points to `https://github.com/bhanu4125/erp.git` (or SSH equivalent).
  2. `gh auth status` is authenticated as `bhanu4125`.
  3. `git config user.email` is set to the user's verified GitHub email (never override `--author`).
- Do NOT add `Co-authored-by:` trailers.
- Always push feature branches to `origin`, open a real GitHub PR with `gh pr create --base main`, and merge with `gh pr merge --merge --delete-branch` (never `--squash`).
- After merging each PR, run `git checkout main && git pull origin main` before branching for the next PR.
