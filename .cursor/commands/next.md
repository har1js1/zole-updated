# /next — implement one task

You are working on the **Zole** repo (`zole-updated`). Implement **exactly one** task, then stop.

## Steps

1. Read `docs/IMPLEMENTATION_TASKS.md` (task list + dependency graph).
2. **Dependency gate** — do not skip this:
   - For each task, read **`depends_on`** (task IDs like `03`, `06`). A dependency is satisfied only if that task’s **`status` is `done`**.
   - A task is **runnable** if `status: pending` and **every** `depends_on` entry is satisfied.
   - Choose the **lowest-numbered runnable** pending task.
   - If the lowest `pending` task is **blocked**, do **not** implement it. In your reply:
     - Name the blocked task and list unsatisfied `depends_on` IDs.
     - State which runnable task you are doing instead (or that none are runnable).
   - If nothing is runnable, list blocking chains and stop without coding (unless one blocker is a quick `done` verification — see below).
3. Read only files needed for that task’s **scope** and **Acceptance**. Follow `AGENTS.md` — keep the change **simple**.
4. Implement the task only. Do not start the next task.
5. **Do not run** `pnpm test`, `pnpm build`, or lint in the agent — the user runs tests manually.
6. Update `docs/IMPLEMENTATION_TASKS.md`: set that task’s `status` to `done`.
7. End with **Test** and **Commit** sections. Commit must be **exactly these three lines in order** (fill in the task’s **commit message**):

```bash
git add .
git commit -m "<commit message from task>"
git push
```

## Blocked / out-of-order work

- Never implement a task whose `depends_on` includes a non-`done` task.
- If tasks 01–06 are marked `pending` but the repo already contains their **scope**, verify the code, mark them `done` in one edit **without** re-implementing — that unblocks downstream. Still only **one** task outcome per `/next` (either implement one pending feature task **or** mark one backlog task done after verification — prefer the lowest runnable **feature** task when 01–06 are already done in the tree).
- If the user’s repo state clearly misses an earlier task (e.g. no `apps/api`), implement the **lowest runnable** task, not the highest pending number.

## Constraints

- Meaningful tests only where the task requires new behavior in `packages/scoring` or `apps/api`.
- Small diffs; match existing style.
- If already implemented, mark `done`, note “already satisfied”, print git commands (user may skip commit).

## If no runnable pending tasks

Say so, show which pending tasks are blocked and by whom, and point to **After all tasks** in `IMPLEMENTATION_TASKS.md`.