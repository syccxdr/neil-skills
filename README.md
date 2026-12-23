# neil-skills

一套面向 **T3 Code**（同时兼容 Codex / Claude Code / Antigravity 等 Agent CLI）的原创实用 Skills，覆盖**多模型编排、视觉表达与工程掌控**：

| 分类 | Skill | 角色定位 | 触发方式 |
| --- | --- | --- | --- |
| **多模型编排** | [`t3-delegation`](skills/t3-delegation/SKILL.md) | **派单前置门禁（18 行）**：防小改乱派单、续干复用旧线程、严守单写者，重活合并为「1 次确认」引入编排 | 写入全局规则，派单前自动加载 |
| **多模型编排** | [`agent-coordinator`](skills/agent-coordinator/SKILL.md) | **Hybrid Tech Lead 编排引擎**：动态探活可用模型池 ∩ 员工手册路由 + 原厂/Cursor 额度分流 + 差异化简报模板 + worktree 所有权校验脚本 + 务实上线安全 CR | 重活由 `t3-delegation` 引流，或显式调用 `$agent-coordinator` |
| **视觉表达** | [`show-neil`](skills/show-neil/SKILL.md) | **对话即时视觉讲解**：按信息结构选最小清晰视图（Mermaid / 静态内联 SVG / 交互 HTML），经视觉自检后呈现 | 显式调用 `$show-neil` |
| **视觉表达** | [`technical-article-illustration`](skills/technical-article-illustration/SKILL.md) | **技术文章编辑风配图**：根据文章或占位图描述生成低饱和扁平技术信息图，支持单图试稿、整篇统一配图与带图文章交付 | 显式调用 `$technical-article-illustration` |
| **工程掌控** | [`engineering-ownership`](skills/engineering-ownership/SKILL.md) | **AI 协作中的工程理解与判断**：写代码前对齐链路与方案（`before`），写完后核对真实实现与测试盲区（`after`），全程只读不越界 | 显式调用 `$engineering-ownership` |

---

## 编排协作流程（`t3-delegation` → `agent-coordinator`）

1. **轻活（0 次打断）**：文档/小修就地直办；同上下文返修走 `t3_thread_send` 复用旧线程；单次独立 CR 直接开新 `delegate_task`。
2. **重活（只停 1 次合并确认）**：遇到 ≥2 路并发写、跨模块多模型分工或大架构重写时，`t3-delegation` 直接读入 `agent-coordinator`，一次呈现「开多 lane 值不值 + 派单方案表 + 原厂/Cursor 通道选择」，拍板后直接执行。
3. **验证收口**：并发写强制独立 `worktree` + 互不重叠路径，收尾用 `scripts/lane-check.mjs` 核验真实 diff 与所有权，高危改动走全新只读 CR（Template C），红线操作（push/merge 主分支、生产变更、外发等）始终等你确认。

---

## 快速安装

### 方式一：使用 `skills` CLI 一键安装（推荐）

```bash
npx skills add syccxdr/neil-skills
```

### 方式二：Git Clone + 软链（适合自行魔改与 `git pull` 同步）

```bash
git clone https://github.com/syccxdr/neil-skills.git ~/neil-skills

# 公共 skills 目录（按你使用的 harness 软链到对应目录）
mkdir -p ~/.agents/skills ~/.claude/skills ~/.codex/skills ~/.gemini/config/skills

for s in t3-delegation agent-coordinator show-neil technical-article-illustration engineering-ownership; do
  ln -sfn ~/neil-skills/skills/$s ~/.agents/skills/$s
  ln -sfn ~/.agents/skills/$s ~/.claude/skills/$s
  ln -sfn ~/.agents/skills/$s ~/.codex/skills/$s
  ln -sfn ~/.agents/skills/$s ~/.gemini/config/skills/$s
done
```

---

## 推荐配合的一行全局规则

为了保证每次派单前都会先过 `t3-delegation` 门禁，建议在你的全局规则（`CLAUDE.md` / `AGENTS.md` / User Rules）里加上这一行：

```markdown
- Before dispatching another model/subagent (`delegate_task`), sending follow-ups or corrections to an existing child thread, or planning multi-lane / cross-model work, load the `t3-delegation` skill.
```

> **提示**：`agent-coordinator/references/roster.md` 采用「动态探活 ∩ 候选链」机制，你本机开通了哪些 provider 就会自动在可用池里降级路由，无需全套订阅；也可以按自己手感随时微调 `roster.md`。
