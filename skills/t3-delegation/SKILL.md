---
name: t3-delegation
description: Delegation gate for T3 Code. Load before dispatching another model/subagent (delegate_task), sending follow-ups or corrections to an existing child thread, or planning multi-lane / cross-model work.
---

# T3 Delegation Gate

> **Child guard**: If you are running as a delegated child or subagent, complete your assigned task directly; skip delegation unless your brief explicitly requires it.

Match the current task to one branch before calling any T3 orchestration tool:

1. **Keep small edits in-thread** — Handle doc tweaks, config edits, and few-line follow-up fixes yourself. Delegate only when the task earns the handoff cost (specialist reasoning, substantial implementation, or independent review).
2. **Reuse the existing child thread for follow-up work** — When continuing implementation, revisions, test fixes, or incremental questions in the same task context with a previously delegated agent, send to its existing `childThreadId` via `t3_thread_send` so context stays warm.
3. **Cancel before redirecting an active run** — If a running delegate is heading in the wrong direction or superseded, stop it with `task_cancel` first before issuing the corrected instruction. Keep file edits single-writer: never run two delegates concurrently on the same files.
4. **Open a fresh `delegate_task` only when independence is required** — Launch a new `delegate_task` for an independent review or re-check (matching T3 defaults), a different model/provider, or an isolated worktree.
5. **Escalate heavy orchestration to `$agent-coordinator` (single-turn confirmation)** — When the task needs **≥2 concurrent writer lanes**, **multi-model routing by roster** across modules, or a **major architecture / core-module rewrite**, read `~/.agents/skills/agent-coordinator/SKILL.md` directly first (it sets `disable-model-invocation: true`, so read the file rather than invoking it via a Skill tool) and present **one** concise proposal before launching any lanes:
   - State whether multi-lane delegation is worth its worktree/merge tax (vs. serial in-thread work), the proposed lanes (disjoint files, models/efforts, done criteria), and — if `cursor` is live with the target explicit model — whether to prefer native or `cursor` quota.
   - Wait once for the user's go-ahead (launch as planned, switch channel/models, or keep it single-thread), then execute without a second confirmation round.
   - Skip this escalation for single-model follow-ups, one-off independent reviews, or 1–2 serial steps.
