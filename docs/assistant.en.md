# Use an AI assistant with your plan

Choose a task on Steps. Do one action per turn. Run it yourself if your assistant lacks local access. Transfer privately and resume the newest copy.

## Two ways to start

**Chat only.** Copy your plan to an assistant with link access. If it cannot read GitHub, provide SKILL.md and the relevant chapters from the download. Ask where to run each command, what success looks like and how to recover.

**Codex.** Extract the entire deploy-personal-vps folder into your project's `.agents/skills/`. Keep SKILL.md, agents, scripts and references together. Reopen the project and restart Codex if needed. Attach the generated plan or try this prompt.

> Use $deploy-personal-vps. Resume my current step. Give one action, where to run it, expected result and a safe stop. Wait for feedback. Finish with a redacted report. Leave unverified checks open.

Assistants can also use the [document index](https://zhangshixing0.github.io/vps-field-guide/llms.txt).

A repository link grants no server access. Keep secrets local. Inspect commands and scope before authorizing changes. Preserve recovery access and running services.
