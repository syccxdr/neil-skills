# Coordinator State: <run-name>

> Used only for multi-lane parallel runs (≥3 lanes) or cross-turn work. Save at `.scratch/coordinator/<run-name>/STATE.md`.

## Header
- **Goal**: <one-line objective + done proof>
- **Host / Runtime**: `<runtime>` (`<threadId>`)
- **Live Pool**: <enabled providers probed at start>
- **Base**: `<branch>` @ `<sha>`

## Lanes

| Lane | Role | Model & Effort | `taskId` | Thread Link | Branch / Worktree | Head SHA | Owned Paths | CR | State |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — | — | — | `n/a` / `r1:APPROVE` | `planned` / `running` / `review` / `done` / `blocked` |

## Fallbacks & Exceptions

| Time | Lane | Event (Fallback / Stall / Conflict) | Action Taken |
| --- | --- | --- | --- |

## Leader Approvals (Red Lines)

| Time | Scope Approved (Exact Words) | Target | Status |
| --- | --- | --- | --- |
