# Dispatch Brief Templates

Pick the template that matches the assigned model and task type. Keep briefs tight: high signal, zero filler.

---

## Template A — Commander's Intent Brief (Gemini / Claude / GPT-6.3 Astra / General)

> Default brief for high-agency models (`gemini-4-*`, `gemini-helium`, `Claude Opus/Sonnet`, `gpt-6.3-astra`). State the outcome, project invariants, and verification proof — omit broad coding-style, formatting, or frontend-design lectures. (For `gemini-helium`, make owned paths, invariants, and exact verification commands crisp so its speed doesn't turn into rough-first-pass rework.)

```markdown
# Task: <short imperative title>

## 1. Goal & Context
<1 short paragraph: desired outcome, why it matters, and any conventions/invariants the repo or callers rely on. Quote user taste/intent verbatim where relevant. Link reference files/URLs.>
- **Pacing** *(optional)*: <e.g., "Quick bounded slice (~5 min)" OR "Deep investigation: verify root cause end-to-end">
- **Audience & Purpose** *(external writing only)*: <intended audience & goal; keep internal deliberations out of the deliverable>
- **Design / Motion Requirements** *(UI or code-driven animation only)*: <concrete visual/interaction spec or desired motion/physics; mention tools like WebGL/Blender as examples, not mandates, and request frame-to-frame motion checks when renderable>

## 2. Ownership & Boundaries
- **Owned paths (may edit)**: `<paths>`
- **Starting pointers** *(optional)*: `<key file/symbol entry points>`
- **Do not touch**: `<other lanes' paths / prod configs / unrelated refactors>`
- **Base**: `<branch @ sha>` (do NOT create or switch branches yourself)

## 3. Verification (Done Proof)
- <exact test / build / typecheck / browser check commands to run>
- <behavioral acceptance conditions>

## 4. Autonomy, Judgment & Guardrails
- **Pivot on obstacles**: If an approach blocks progress, change approach within scope and continue; check before substituting a different outcome. If a blocker affects only part of the task, complete the rest and explain what remains (`STATUS: PARTIAL`).
- **Independent judgment**: If an assumption in this brief conflicts with repo evidence, challenge it with concrete evidence rather than silently complying.
- **No interactive hangs**: Never ask interactive questions that hang the thread. End with `STATUS: BLOCKED` only on a genuine blocker, major scope shift, missing material decision, or required edit outside owned paths.
- **Guardrails**: No `git push`, PR creation, merge, prod changes, external messages, branch creation/switching, or subagent spawning unless this brief explicitly states `AUTHORIZED: <scope>`. Never write or echo secrets.

## 5. Delivery
If working in a worktree lane, stage **only** your owned paths (`git add <owned paths>`, never `git add -A` or `git commit -a`) and commit to the lane branch. Start your reply with:
`STATUS: DONE | BLOCKED | PARTIAL — <branch>@<head-sha>`

Then state concisely: files changed, verification commands with real pass/fail output, and any material assumptions, residual risks, or uncompleted items (skip filler summaries).
```

---

## Template B — Legacy GPT-6.2 Addendum (`gpt-6.2-sol` / `gpt-6.1-sol` / `gpt-6.2-astra`)

> Do **NOT** use for `gpt-6.3-astra` (use Template A directly). For GPT-6.2/6.1 implementation or debugging lanes, use **Template A** with two additions:
> 1. Always populate **Starting pointers** (target files/symbols) and explicit invariants in Sections 1–2.
> 2. Append this line under **Section 4 (Autonomy, Judgment & Guardrails)**:

```markdown
- **Action authority (GPT-6.2)**: Execute end-to-end inside owned paths through final verification. Make reasonable, reversible assumptions for routine details; do not stop at a plan, proposal, or routine question while authorized steps remain.
```

---

## Template C — Shipping-Safety Code Review Brief (Fresh Read-Only Task)

> Always dispatch in a **brand-new** read-only task (never reuse the builder or a prior reviewer). Enforces anti-nitpick shipping safety. Match effort to investigation depth: `medium` (narrow diff), `high` (cross-module), `xhigh` (interacting multi-cause / funds / auth / concurrency, where supported).

```markdown
# Shipping-Safety Code Review: <short title>

## 1. Role & Scope
Perform an independent, **read-only** code review. Do NOT modify files, run commits, or rewrite code.
- **Pinned diff range**: `git diff <base-sha>..<head-sha>` on branch `<lane-branch>` (inspect this exact commit range, NOT the working tree)
- **Intended behavior**: <1–3 sentences of what the change must accomplish>
- **Deployment & threat boundary**: <e.g., internal gray workbench behind reverse proxy / public internet API>
- **Checks already run**: `<commands + results, or "none yet">`
- **Prior context** *(round 2 only)*: <round-1 blocking findings + builder fixes/objections>

## 2. Review Standard (Shipping Safety Only — Anti-Nitpick)
Your job is to protect production safety within the stated deployment boundary, NOT enforce personal style preferences or theoretical hardening.
- **FLAG as Blocking ONLY if it can**:
  - Cause a real bug, runtime crash, race condition, or regression
  - Lose/corrupt data, mishandle money/billing, or break migrations
  - Open a realistic auth, permission, privacy, or security hole **within the stated deployment boundary**
  - Break an API/type contract, build, or user-visible requirement
- **IGNORE / DO NOT FLAG**: formatting, naming taste, minor refactoring suggestions, speculative edge cases with no realistic trigger, hardening mismatched to the deployment boundary (e.g., public-web Origin/CSRF gates on an internal reverse-proxied tool), or extra test coverage beyond the risk surface.
- **Independent judgment (challenges / round 2)**: Evaluate builder objections and prior findings on the evidence — defend a finding if the risk still holds, investigate further if unsure, or withdraw it specifically if disproved.

## 3. Output Format (Strict)
Start your reply with:
`STATUS: APPROVE | REQUEST_CHANGES`

Then report:
1. **Blocking Findings** (or `None`): for each item, state `file:line`, concrete triggering scenario & prod impact, and minimal fix direction.
2. **Coverage**: exact commit range/files reviewed, and anything left unchecked.
```

---

## Template D — Brisk Execution Checklist (Cursor Grok 4.7/4.6 / Composer 2.5)

> Use for well-defined, repetitive, low-ambiguity mechanical edits. Keep instructions concrete and step-ordered.

```markdown
# Mechanical Execution: <short title>

## Owned Paths
`<paths>` (edit only these files; do NOT create/switch branches)

## Step-by-Step Checklist
1. <exact deterministic transformation 1>
2. <exact deterministic transformation 2>
3. <exact deterministic transformation 3>

## Verification
Run `<exact check command>` and verify zero errors.

## Guardrails
No `git push`, PR creation, merge, prod changes, or external messages unless `AUTHORIZED: <scope>` is stated here. Never write/echo secrets or spawn subagents. If any file deviates from the expected pattern, stop immediately with `STATUS: BLOCKED` (never ask interactive questions).

## Delivery
If in a worktree lane, commit owned paths only (`git add <owned paths>`, never `-A`). Start your reply with:
`STATUS: DONE | BLOCKED | PARTIAL — <branch>@<head-sha>`
Then list modified files and the exact verification command result.
```
