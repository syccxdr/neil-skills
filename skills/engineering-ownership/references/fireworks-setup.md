# 可视化依赖安装说明

环境缺少 `show-me` 或 `fireworks-tech-graph` 时，沿用已有安装授权执行对应命令；尚未授权时先说明用途并确认。安装失败或用户暂不安装时，直接用最小 Mermaid、调用树或伪代码继续讨论。

## 1. `show-me`（默认轻量视图）

```bash
npx skills add humanlayer/skills --skill show-me
```

来源：<https://github.com/humanlayer/skills#show-me>

安装后确认 `show-me/SKILL.md` 存在，并按客户端要求重新加载或显式调用。

## 2. `fireworks-tech-graph`（复杂架构与正式技术图）

```bash
npx -y skills@1.5.17 add \
  yizhiyanhua-ai/fireworks-tech-graph/skills/fireworks-tech-graph \
  --agent codex claude-code -g -y --copy
```

来源：<https://github.com/yizhiyanhua-ai/fireworks-tech-graph>

安装后确认 `fireworks-tech-graph/SKILL.md` 及其脚本和引用文件存在。加载后遵循其中的生成、验证、导出和视觉检查流程。
