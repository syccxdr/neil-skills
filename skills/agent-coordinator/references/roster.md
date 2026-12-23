# Model Roster（AI 编程员工手册）

> Single source of truth for model traits, effort defaults, brief tuning, task routing chains, and hard bans.
> Last calibrated: **2026-12-22** (added `gemini-helium` as high-speed parallel execution & scouting workhorse, enabled explicit `cursor` models for quota offload/failover, aligned with live T3 capabilities).
> Rule: Update rows from real project experience, never solely because a new model released.

---

## 1. Operating Baseline

- **Dynamic Pool & Channel Routing (Native + Cursor Quota Offload)**: Never assume fixed subscriptions. Always intersect the live probed provider pool with the priority chains below — whether all providers are active or only a 2–3 provider subset (e.g., Gemini + GPT) is available, every role degrades cleanly. Default to native providers (`codex` for GPT, `antigravity` for Gemini, `claudeAgent` for Claude — falling back to `antigravity` Claude when unavailable), while treating **explicit models on the native `cursor` provider** (e.g., `cursor` → `gemini-helium`, Grok, Composer, or other explicit models) as a first-class **quota-offload and high-availability channel**: when `cursor` is live and offers the same explicit model, ask the Leader once during heavy/parallel or high-spend dispatch whether to prefer native or `cursor` quota (then keep that choice for the thread); if `cursor` is unavailable, don't ask; on light dispatches without a stated preference, silently cascade to the explicit `cursor` model (noting it in the dispatch table) if native is unavailable or rate-limited. Still ban opaque routing groups (`auto/*`, `cursor/auto-smart`, `cursor/default`), and rank nested proxy wrappers (`claudeAgent` `cursor/*@*`) below native `cursor`.
- **Effort / Thinking Baseline** (**always pass explicitly** — catalog defaults vary, e.g., `low` on `gpt-6.2-*`, `medium` on `gpt-6.3-astra`):
  - Simple / bounded / quick reconnaissance: **`medium`**
  - Default work, cross-system single-lead tracing, or longer tasks that must persist through final verification: **`high`** *(higher effort drives persistence through final checks, not just deeper reasoning)*
  - Interacting multi-cause debugging, complex architecture, high-stakes review, or greenfield UI craft: **`xhigh`** *(only where supported — e.g., `gemini-4-carbon` caps at `high`)*
  - **Hard rule**: Never auto-select `ultra`, `persistent`, `ultrathink`, or `ultracode` unless the user explicitly asks; also never auto-select `max` on `gpt-6.3-astra` (cost guardrail — reserve `max`/`persistent` for Leader-authorized heavy/long-horizon runs), `gpt-6.2-astra`, or `gpt-6.1-terra` (5× cost spike).

---

## 2. Task Role Routing Matrix (Dynamic Pool ∩ Priority Chain)

Pick the **first available model** in the live probed pool that violates no hard ban. When cascading past #1, state the fallback and reason explicitly.

| # | Task Role | 1st Choice | 2nd Choice | 3rd / Fallback | Effort | Hard Bans & Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **主调度 / 需求交互 / 跨模块统筹** | `gemini-4-neon` | `Claude Opus` / `gpt-6.3-astra` | `gpt-6.2-sol` | `high` | Neon 交互顺手、长上下文稳且成本低；作为 Hybrid Tech Lead 兼顾简单实操。 |
| 2 | **前端 UI / 交互原型 / 设计还原** | `Claude Opus` *(默认：业务组件 / 设计系统落地 / 精修)* / `gpt-6.3-astra` *(Opus 背靠背平替；从零强视觉创意 / 代码驱动 2D·3D 动画 / 重逻辑前端)* | `gemini-4-neon` / `Claude Sonnet` / `gemini-helium` *(设计规范明确时的极速组件落地与样式快修)* | `gemini-4-carbon` *(精确参考图还原，可接受慢)* | `high`（从零设计可 `xhigh`） | **禁用 `gemini-4-argon`**（过度施工且细节弱）；**禁用 `gpt-6.2-sol` 盲写视觉稿**；`gemini-helium` 仅做规范明确的前端落地/快修，不做无参考图创意起稿；常规业务前端优先 `Claude Opus` 最新系列，Opus 不可用或遇强视觉创意/代码动画/重逻辑前端直接上 `gpt-6.3-astra`（直用 **Template A**，不堆泛前端禁令）。 |
| 3 | **后端业务 / API / SQL / 数据库迁移** | `gpt-6.3-astra` *(常规高频与核心复杂后端统一主力，`codex` / `cursor` 双通道均可用)* | `gemini-4-neon` / `Claude Opus` *(GPT 不可用时顺延)* | `gemini-helium` *(方案已定、边界清晰的并行接口/局部重构)* / `gpt-6.2-sol` *(旧代备用)* / `Claude Sonnet` | 常规高频 `medium`；核心复杂 `high` / `xhigh` | 常规高频与核心复杂后端均优先 `gpt-6.3-astra`（直用 **Template A**，`codex` 与 `cursor` 通道皆可走——通过降思考强度 `medium` 吃下常规后端，核心复杂再升 `high`/`xhigh`）；方案明确的多路并行常规后端可派 `gemini-helium` 提速；**避用 `gemini-4-argon`**。 |
| 4 | **复杂架构设计 / 技术方案拍板** | `gemini-4-carbon` / `gpt-6.3-astra` | `gemini-4-neon` / `Claude Opus` | `gpt-6.2-sol` | `high` → 难例 `xhigh` *(Carbon 上限 `high`)* | 专家组并列出马。重大不可逆方案可让不同阵营独立出反证；**禁用轻量/快模型拍板（含 `gemini-helium`）**。 |
| 5 | **疑难 Bug 排查 / 性能与并发根因** | `gpt-6.3-astra` | `Claude Opus` / `gemini-4-carbon` | `gpt-6.2-sol` / `gemini-4-neon` | `high` → 难例 `xhigh` *(Carbon 上限 `high`；极端可自检长闭环经 Leader 授权可开 `persistent`)* | 先给最小复现/日志证据再派专家（可先派 `gemini-helium` 并行搜日志/定位调用链），避免空转猜原因；**深层根因定位不交快模型**。 |
| 6 | **代码审查（核心 / 跨模块 / 上线安全 CR）** | `gpt-6.3-astra` *(核心/高危：资金/鉴权/并发)* / `gpt-6.2-sol` *(日常高频 CR，极少废话、高性价比)* | `gemini-4-neon` *(对抗视角)* / `Claude Opus` | `gemini-4-carbon` *(发版签审)* | `high`（高风险 `xhigh`，Carbon 上限 `high`） | **每次必开全新只读任务**，锁定 `<base>..<head>` 审查（有条件时可异构，不强禁新会话 GPT 审 GPT）；**禁用 `auto/*`、`cursor/default`、`auto-smart`、Grok/Composer 及 `gemini-helium` 把关高危 CR**；严控只报上线安全 Blocking 项。 |
| 7 | **常规小改 / 补单测 / 回归验证 / 并行执行子任务** | `gpt-6.2-sol` / `gemini-helium` *(极速周转、高性价比并发子代理主力)* | `gemini-4-neon` / `Claude Opus` | `Claude Sonnet` / `cursor/grok-4.7` *(步骤极明确时)* | `medium`（多文件边界实现 `high`） | 方案清晰、需高频迭代或多路并行落地时优先 `gemini-helium`；必须检查真实测试执行与断言，防口头宣称完成。 |
| 8 | **超大代码库探索 / 长文档 / 多模态（图、视频、PDF、音频）** | `gemini-4-neon` *(深度全局溯源)* / `gemini-helium` *(极速并发代码测绘 / 多模态大批量初筛)* | `gpt-6.3-astra` *(1.05M + 原生音频/按需抽帧视频，兼深度推理)* / `gemini-4-carbon` *(超复杂跨仓溯源)* | `gemini-4-hydrogen` *(旧代备用)* / `gpt-6.1-terra` *(纯截图比对)* | `high`（并发初筛 `medium`） | 要求返回精确 `file:line`、页码或时间戳，不凭印象总结；多路并发探索超大仓或批量看图/PDF/视频时优先用 `gemini-helium` 控延迟与额度。 |
| 9 | **设计 & 文案二审 / 视觉挑刺** | `gemini-4-neon` *(多模态 + 产品体验与视觉视角)* | `Claude Opus` *(高端视觉审美与文案终审)* | `gpt-6.1-terra` *(低成本截图还原)* / `gemini-helium` *(极速多模态/录屏初筛)* | `medium` / `high` | 重磅视觉终审或对外专业沟通稿在 Leader 指定时可派 `gpt-6.3-astra`（给清受众与目的）；日常轻量挑刺优先 `gemini-4-neon` / `gpt-6.1-terra` / `gemini-helium` 控成本；**避用 `gemini-4-argon` 做视觉终审**。 |
| 10 | **步骤明确、重复性/机械性批改与信息抽取** | `gemini-helium` *(高智商原厂极速快工，支持 1M 上下文与聚焦改写)* / `cursor/grok-4.7` 或 `grok-4.6` *(干活极麻利不拖泥带水)* | `Claude Sonnet` / `gemini-4-hydrogen` | `cursor/composer-2.5` *(关 `fastMode`，按明文计划)* / `gpt-6-luna` | `medium` | 能用确定性脚本/formatter 解决的优先用工具；**禁用旗舰模型搬砖**；给明文步骤清单与验收命令。 |
| 11 | **实时生态调研 / 最新库与 X 社区动态** | 带联网工具的 `gemini-4-neon` / `gpt-6.2-sol` *(X 线索优先外部 Grok Bot)* | 另一家搜索通道交叉核对 | — | `medium` / `high` | 必须保留日期、版本号与原始出处，回代码仓用实测验证 API。 |

> **两家主力缩编速查（仅留 Gemini + GPT 时）**：
> - 主控交互 / 轻量前端原型 / 深度长仓溯源 / 多模态：`gemini-4-neon` (`high`)
> - 专家组与后端主力（常规高频 + 核心复杂后端 / 高端视觉前端平替 Opus / 疑难架构 / 深层排障 / 高危 CR）：`gpt-6.3-astra`（`codex` / `cursor` 双通道，常规高频后端 `medium`，核心复杂/专家任务 `high`/`xhigh`，`codex` 设 `serviceTier: "default"`，Template A）+ 架构/发版并列 `gemini-4-carbon` (`high`)
> - **高速并发执行官**（多路并行子代理落地 / 代码库并发测绘 / 常规小改补测 / 批改与多模态初筛）：`gemini-helium` (`medium` / `high`，Template A)
> - 高性价比常规 CR / 小改与后端替补：`gpt-6.2-sol` (`high` / `medium`，Template A + B 补丁)
> - 视觉截图二审：`gpt-6.1-terra` (`medium`)；超低价抽取：`gpt-6-luna` (`medium`)。

---

## 3. Employee Profile Cards（员工档案与派单特调）

### A. Google DeepMind｜Gemini (`antigravity`, option: `thought_level`)

#### `gemini-4-neon` — 全能主力 / 交互核心 / 对抗搭档
- **定位**：日常最顺手的 Tech Lead、长上下文/多模态主力与异构对抗搭档。
- **强项**：1M 长上下文精准溯源、原生多模态（图/视频/PDF）、前端交互原型、跨模块协作理解、与 Claude/GPT 互补做对抗 Review 与头脑风暴。
- **短板与禁区**：`xhigh` 长尾耗时偏长，简单抽取/格式化勿开高档；最好运行在原厂 Antigravity 通道。
- **推荐档位**：默认 `high`；简单任务 `medium`；复杂跨仓或视觉起稿才 `xhigh`。
- **派单特调**：主动性强，直接用 **Commander's Intent**（目标 + 边界 + 验收标准），**勿堆死板禁令清单或 few-shot 示例**（易引发指令冲突白烧思考 token）；UI/图表任务直接给参考图/录屏并要求肉眼检查渲染产物；长任务换阶段优先落盘简短 handoff 文件转新线程/子代理，而非中途压缩。

#### `gemini-4-carbon` — 重型专家：慢工出细活的发版/架构大拿
- **定位**：允许等待的疑难架构推演、跨仓迁移规划与发版安全审查专家。
- **强项**：复杂工程与架构深度推演、精确参考图设计还原、1M 长上下文高精度检索、社区公认极受信任的发版/安全审查官。
- **短板与禁区**：**非常慢**（实测常达 6 分钟级）且输出 token 多、价格高；**严禁用于快节奏日常迭代、短反馈微调或批量扫描**。
- **推荐档位**：`medium` 起步，专家任务 `high`（上限即为 `high`）。
- **派单特调**：拆成清晰的阶段交付物（证据地图 → 方案/风险结论 → 验证清单），给足不变量与验收边界。

#### `gemini-helium` — 首席高速执行官 / 并发子代理主力（极速高性价比快手）
- **定位**：取代 `gemini-4-hydrogen` 的新一代高速高智商执行主力，专打**多路并行子代理落地、超大仓并发测绘/多模态初筛、高频小改/补单测与明确范围的批改**，填补 `gemini-4-neon`（深思统筹）与 `grok-4.7`（纯机械搬砖）之间的黄金生态位。
- **强项**：生成与工具调用周转极快、输出 token 精炼且额度消耗低（约 Neon 半价）、保留完整 1M 全模态上下文（图/视频/音频/PDF）、编辑紧贴目标文件范围少乱改，非常适合“主脑定调 → 蜂群并发落地”的 orchestrator-worker 闭环。
- **短板与禁区**：高歧义需求、复杂架构推理或缠绕逻辑下第一遍实现容易粗糙漏边界（反复返工反而抵消速度优势）；**禁用其负责复杂架构拍板、深层并发排障、高危上线安全 CR 或无参考图盲写高端视觉稿**。
- **推荐档位**：并发探索 / 简单小改 / 批改用 `medium`；多文件并行实现 / 补单测 / 复杂信息整合用 `high`（支持 `xhigh`，但常规少开——需要极深推理时直接升格派 `gemini-4-neon` 或旗舰专家，而非硬顶 `helium xhigh`）。
- **派单特调**：走 **Template A**，且务必把 **Owned paths、系统不变量与确定性验收命令** 写实（目标越清晰，它跑得越稳越快；目标模糊先由 Tech Lead 收敛再派发）。

#### `gemini-4-hydrogen` / `gemini-3.8-flash` — 旧代经济快手（Helium 备用）
- **定位**：`gemini-helium` 不可用时的低延迟多模态分拣与预算敏感兜底（优先选用 `gemini-helium`）。
- **短板与禁区**：速度、token 效率与代码聚焦度均弱于 `gemini-helium`；不做架构拍板与高风险 CR。
- **推荐档位**：`medium`（多文件按计划实现用 `high`）。
- **派单特调**：提供文件 allowlist、精确 schema 与退出边界。

#### `gemini-4-argon` — ⚠️ 旧代降级（不作首选）
- **实测教训**：真实仓库容易 **overbuild**（写出两倍冗余代码并自作主张加行为），前端细节弱于 Opus/Sonnet/Neon，且正逐步被 Neon/Carbon/Hydrogen 替代。
- **定位**：仅作历史兼容兜底，不主动派单。

---

### B. OpenAI｜GPT / Codex (`codex`, option: `reasoningEffort`, `serviceTier`)

> **GPT 阵营派单要点**（完整模板见 `templates/brief.md`，此处不重复）：
> - 必显式传 `reasoningEffort`（`gpt-6.3-astra` 目录默认 `medium`，`gpt-6.2-*` 默认 `low`）：快速摸底 `medium`、默认/跨系统收尾 `high`、多因交叉排查 `xhigh`。
> - `serviceTier`：`gpt-6.2-sol` 沿用默认 `priority`（Fast）；**`gpt-6.3-astra` / `gpt-6.2-astra` 默认显式设 `serviceTier: "default"`**（Fast 为 2× 费率，仅 Leader 要求提速时开启）。
> - 模板分流：**`gpt-6.3-astra` 直接用 Template A**（勿堆泛风格/防早停套话）；**`gpt-6.2-sol` / `gpt-6.1-sol` 用 Template A + Template B 补丁**。
> - 验收必核实真实 commit SHA / `git diff` 与命令退出码。

#### `gpt-6.3-astra` — 顶尖全能重型旗舰（全量后端主力 / 架构 / 排障 / 高危 CR / 前端 Opus 平替 / 音视频）
- **定位**：低防御性、高自主性且响应快的现役顶尖工程王牌，扛起**常规高频与核心复杂后端**、疑难架构、深层排障与高危审查，`codex` 与 `cursor` 双通道皆可走；同时可作 `Claude Opus` 的前端背靠背平替（擅长从零强视觉创意、代码驱动 2D/3D 动画与重逻辑前端）。
- **强项**：1.05M 上下文（128K 输出）、遇阻自主换路与持续自检、独立判断敢按证据质疑偏差假设、强后端工程与高可维护性代码、出色视觉审美与代码驱动 2D/3D 动画、原生音频理解与按需抽帧视频理解；支持 `persistent` 长程迭代推理（最长达 24h）。
- **短板与禁区**：高档与长上下文成本较高（标准 $8/$40，>272K $16/$60，Fast 2×）；不支持旧版 `pro` / `ultrafast`；**严禁用于无脑纯机械搬砖**；绝不自动开 `max` / `ultra` / `persistent`（纯成本护栏）。
- **推荐档位**：**常规高频后端用 `medium`**（通过降思考强度用顶级模型，兼顾质量与速度/额度）；**核心复杂后端用 `high` / `xhigh`**；多因交叉排障 / 复杂架构 / 高危 CR 用 `xhigh`；`codex` 通道**默认显式 `serviceTier: "default"`**，`cursor` 通道用 `reasoning`（`fastMode: false`）；大型迁移、多约束求解等可自验长任务经 Leader 明确拍板后再开 `max` 或 `persistent`。
- **派单特调**：**直接套用 Template A**（给清目标、不变量、验收命令即可）；主动剔除泛代码风格、前端装饰和冗长格式说教；对外沟通稿注明受众与目的；动画任务描述物理运动与帧间检查。

#### `gpt-6.2-sol` — 高性价比高频 CR / 小改与后端替补
- **定位**：性价比极高的**高频常规 Code Reviewer**、常规小改/补单测主力与后端备用工程师。
- **强项**：高精度少废话的上线安全 CR（天然契合“只抓上线风险、不钻牛角尖”）、测试驱动多文件实现、常规后端 API/SQL、把复杂系统讲清楚。
- **短板与禁区**：复杂代码可维护性与视觉审美弱于 `gpt-6.3-astra`；不适合无参考图盲写高端 UI 视觉稿或超复杂核心架构。
- **推荐档位**：默认 `high`（边界极清晰的窄单/快速摸底 `medium`），`serviceTier` 保持默认 `priority`。
- **派单特调**：套用 **Template A + Template B 补丁**（实现）或 **Template C**（只读 CR）。

#### `gpt-6.1-terra` — 低成本视觉二审与窄 diff 核查员
- **定位**：截图比对、参考图还原验收、UI 可用性与清晰文案二审。
- **强项**：参考图还原表现亮眼、高性价比看图与表单/交互核查、高精度窄 diff 检查。
- **短板与禁区**：不负责复杂后端架构与高危独签；**禁用 `max`**（费用暴涨 5 倍）。
- **推荐档位**：`medium`（精细看图可用 `high`）。

#### `gpt-6.2-astra` / `gpt-6.1-sol` / `gpt-6-luna` — 轮换备份与超低价抽取
- `gpt-6.2-astra`：`gpt-6.3-astra` 不可用时的旧代重型备份（`high`/`xhigh`，`serviceTier: "default"`，禁 `max`，需附 Template B 补丁）。
- `gpt-6.1-sol`：`gpt-6.2-sol` 不可用时的稳定后端/CR 替补（`high`）。
- `gpt-6-luna`：极低价（$0.10/$0.50）窄 schema 抽取、fixture 生成；复杂工程能力弱，**严禁做复杂多文件编程或规划**。

---

### C. Anthropic｜Claude (`claudeAgent` 优先，不可用时回退 `antigravity` Claude；option: `effort`)

> **版本无关原则**：不写死具体版本号，仅按 **Opus / Sonnet** 两个系列归类；派单时从 `orchestrator_capabilities` 中动态选用当前最新可用的 `claude-opus-*` 或 `claude-sonnet-*`。

#### `Claude Opus` — 审美与克制感天花板（旗舰系列）
- **定位**：前端视觉/动效王者 + 代码最克制不冗余的高级架构师。
- **强项**：前端审美与动效还原、复杂工程判断、代码精简少 overbuild、高召回深度 CR。
- **短板与禁区**：极高档容易顺手扩大修改范围且消耗额度快；**绝不自动开 `ultrathink` / `ultracode`**，严禁拿去搬砖。
- **推荐档位**：`medium` 日用、`high` 规划/前端/评审（重难题按需 `xhigh` / `max`）；显式写死允许写入路径与停止条件。

#### `Claude Sonnet` — 极速并行子代理 / 全栈快手（主力系列）
- **定位**：响应快、性价比高的全栈与并行 subagent 替补主力。
- **强项**：UI 组件落地、清晰范围的功能实现与补测、多子任务并发推进与批量改造。
- **短板与禁区**：自检不足时偶有整文件覆写倾向，需给明确验证命令；复杂架构与核心后端优先交给 `Claude Opus` / `gpt-6.2-sol` / `gemini-4-neon`。
- **推荐档位**：`medium` / `high`。

---

### D. Cursor & Grok (`cursor` / `grok`)

#### `cursor/grok-4.7` & `cursor/grok-4.6` — 干活麻利的快刀手（Leader 一手实测）
- **定位**：速度极快、行动果断、不拖泥带水的明确步骤执行者。
- **强项**：**步骤清楚、不用深度动脑、偏重复或机械性的代码改动与整理**；在明确指令下推进极快；`grok-4.6` + `composer-2.5` 可作轻量规划执行备选。
- **短板与禁区**：深度推理与复杂工程上限低于最新 Gemini 4 / GPT-6.2 / Claude Opus；`grok-4.7` 开 `xhigh` 性价比差、易成 token 黑洞。**严禁派复杂架构拍板、深层并发排障或高危安全 CR**。
- **推荐档位**：`medium` / `high`（勿开 `xhigh`）。
- **派单特调**：拆成清晰清单（1、2、3 步明确做什么），让它麻利扫完跑检查。

#### `cursor/composer-2.5` — 按明文计划落盘的多文件快工
- **定位**：拿到详细 Plan 后的廉价多文件编辑执行层。
- **强项**：已有模式批量改写、低成本快速多文件实现。
- **短板与禁区**：**必设 `fastMode: false`**（保质量）；**严禁放任做无人看管的 subagent、复杂设计或高危 CR**。

#### `cursor/auto-smart`、`cursor/default` 与 `auto/*` 路由组 — ⚠️ 禁止用于编排确定性任务
- 底层路由不透明且常丢失原厂选项（如 `fastMode`/`reasoning_effort`）。原生 `cursor` provider 除 Grok / Composer 外，也可作为其他**明确指定模型**（如 `gemini-helium` 等）的额度分流与高可用通道；但 **Coordinator 派单永远显式指定确定模型，严禁派 `auto-smart`、`default` 或 `auto/*`**。

#### Grok Bot（外部 X 实时搜索）
- 当前本机 `grok` provider 禁用；需要查最新 X 社区一手口碑与生态动态时，可提示用户交由外部 Grok Bot 搜索落盘。

---

## 4. High-Leverage Cross-Model Combos（黄金搭档）

1. **全能高效闭环**：`gemini-4-neon`（主控交互 / 超大仓探索 / 多模态）+ `gpt-6.3-astra`（全量后端主力 / 高危 CR，`codex` 或 `cursor` 双通道，直用 Template A）+ `gpt-6.2-sol`（高频常规 CR，Template C）。
2. **专家攻坚档**：`gemini-4-carbon` + `gpt-6.3-astra`（架构定调 / 疑难诊断 / 独立反证）→ 方案定稿后再交给 `gpt-6.3-astra` / `gpt-6.2-sol` / `gemini-4-neon` / `Claude Opus` 落地。
3. **高审美视觉档**：`Claude Opus` / `gpt-6.3-astra`（互为背靠背主力：常规组件/设计系统优先 Opus，强视觉创意/代码动画/Opus 不可用切 Astra）+ `gpt-6.2-sol` 或 `gemini-4-neon`（异构独立 CR）。
4. **主脑定调 + Helium 蜂群并发档**：`gemini-4-neon` / `gpt-6.3-astra` / `gemini-4-carbon`（拆解架构、锁死接口契约与验收命令）→ **并发派出多路 `gemini-helium` (`medium`/`high`)** 同步做代码库测绘、独立模块落地、UI 组件快修与补单测 → `gpt-6.2-sol` / `gpt-6.3-astra` / `gemini-4-neon` 统一做上线安全 CR。
5. **纯机械批改提速档**：主 Agent 出明文步骤清单 → `gemini-helium` 或 `cursor/grok-4.7`（或 `composer-2.5` `fastMode: false` / `Claude Sonnet`）快速扫盘执行 → 跑确定性测试验收。

---

## 5. Adding a New Model（扩展模板）

收到新模型或新体验时，按此卡片格式追加到对应阵营并更新路由表：

```markdown
#### `<model-id>` — <一句话人设定位>
- **定位**：...
- **强项**：...
- **短板与禁区**：...
- **推荐档位**：...
- **派单特调**：...
```

## 6. Calibration Log（实战校准记录）

- `2026-11-28`：基于 Codex 全网调研 + Grok X 近 3 月实测 + 个人实测初始化。建立 11 岗位动态候选链与 Gemini+GPT 双家缩编路径；沉淀 GPT 手术刀放权特调、Cursor Grok 4.7/4.6 麻利快工定位、Argon 过度施工避坑、Composer 2.5 禁无人看管 subagent。
- `2026-11-28`（Leader 复核微调）：Claude 精简为无版本号的 `Claude Opus` / `Claude Sonnet` 双系列（Opus 始终优先于 Sonnet）；复杂架构 1st=`gemini-4-carbon`/`gpt-6.2-astra`、2nd=`gemini-4-neon`/`Claude Opus`；后端 2nd=`gemini-4-neon`/`Claude Opus`、3rd=`Claude Sonnet`/`gpt-6.1-sol`；设计/文案二审改为 1st=`gemini-4-neon`、2nd=`Claude Opus`、3rd=`gpt-6.1-terra`。
- `2026-11-28`（OpenAI GPT-6.2 官方文档对齐）：吸收 GPT-6.2 API 最佳实践与 Codex Prompting 指南——细化 `medium`/`high`/`xhigh` 按调查深度与收尾自检坚持度分档；Template B 补齐可逆假设放权+禁脑补需求、可读性禁 code-golf、单测策略显式声明、自包含终稿（禁带入内部推理简写）、UI 参考图真实视口尺寸校验及共享机收尾清理。
- `2026-11-29`（Gemini 4 Neon 实践对齐，Philipp Schmid）：`gemini-4-neon` 派单避堆死板代码禁令与 few-shot，改给判断线索；UI/图表强制视觉参考 + 渲染产物肉眼自检；长任务切阶段优先用 handoff 文件转新线程或独立 agent，少做中途压缩。
- `2026-11-29`（Claude Opus 5.5 异构评审加固）：补齐 worktree 提交→集成→安全清理闭环、CR 锁定 `<base>..<head>`、禁子代理自建分支、子代理红线 Guardrails 与 `STATUS:` 首行协议；修正 Carbon 上限 `high`、`omittedModels` 二次 search 复核、原厂通道优先（禁 `auto/*` 与 `cursor/default`）、显式传 effort、`gpt-6.2-astra` 默认 `serviceTier: "default"`（`sol` 保持 `priority`）、Claude 仅禁自动 `ultrathink`/`ultracode`（不硬禁 `max`）；同步精简与 Template B 重复的文案。
- `2026-12-14`（GPT-6.3 Astra 升级与去防御化瘦身）：按 OpenAI `latest-model` / `persistent-reasoning` 官方指南与 Leader 校准，将 `gpt-6.3-astra` 升格为核心后端、深层排障、高危 CR 主力，与 `gemini-4-carbon` 并列负责复杂架构，并在前端与 `Claude Opus` 形成背靠背 1st Choice 分工（常规业务组件/设计系统默认 Opus，强视觉创意/代码动画/重逻辑前端及 Opus 平替用 Astra）；`gpt-6.3-astra` 直用精简后的 **Template A**（移除泛代码风格、前端禁令、防早停与固定汇报说教，补入遇阻换路、`PARTIAL` 部分完成与独立判断），**Template B** 收缩为仅服务 `gpt-6.2-sol`/`6.1-sol` 的 2 条补丁；全表去除跑分数字，保留纯定性能力与价格护栏；`t3.md` 同步补齐 `persistent` 档位与默认 `medium` / `serviceTier: "default"` 规则。
- `2026-12-22`（新增 `gemini-helium` 首席高速执行官 + `gpt-6.3-astra` 统领常规/核心后端 + 放开 `cursor` 明确模型额度分流）：结合 Google DeepMind / Antigravity 定位、社区实测口碑与实测 T3 `orchestrator_capabilities`（原厂 `antigravity` 为 `gemini-helium`，`thought_level` 支持 `low/medium/high/xhigh` 默认 `high`；原生 `cursor` 提供 `gemini-helium`（`reasoning_effort` + `contextWindow`）与 `gpt-6.3-astra`（`reasoning` + `contextWindow` + `fastMode`）），将 `gemini-helium` 升格为 **Row 7（常规小改/补单测/并行子任务）**、**Row 8（极速并发代码测绘/多模态初筛）**、**Row 10（高智商批改与信息抽取）** 的 1st Choice（禁用于高歧义架构拍板、深层排障与高危 CR）；按 Leader 校准将 **Row 3（常规高频与核心复杂后端）统一归口 `gpt-6.3-astra`**（`codex`/`cursor` 双通道皆可走，常规高频降思考强度用 `medium`、核心复杂升 `high`/`xhigh`，GPT 不可用时顺延 `gemini-4-neon` / `Claude Opus`），`gpt-6.2-sol` 聚焦高频 CR 与小改/替补；同步放开原生 `cursor` 明确模型作为额度分流与高可用通道（有 `cursor` 时重活一轮合并确认通道偏好并全线程沿用，严禁 `auto-smart`/`default`/`auto/*` 黑盒）。
