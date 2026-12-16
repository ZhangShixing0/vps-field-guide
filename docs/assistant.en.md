# Set up your VPN with AI

[Preview and copy the prompt](https://zhangshixing0.github.io/vps-field-guide/en/assistant.html) · [Repository entry point](../AI-START-HERE.md) · [简体中文](assistant.md)

1. If you just bought a VPS, start with the setup prompt. Choose read-only inspection, limited resources or existing Docker services when appropriate. See the [first inspection](unbox.en.md#inspect).
2. Paste into a new chat. Ask the assistant to name the chapter it read and give one verifiable action.
3. Reply with what you observed. For example, “I see a VNC button but haven’t signed in yet.” Use your own results for verification. Keep untested checks open.

For a working browser and a failing terminal, select Troubleshoot → Browser works, terminal gets 403. For occasional evening stalls choose First week and [review the sampling plan](week.en.md). Copying the prompt never starts monitoring.

If your assistant cannot open GitHub, attach the [guide text](https://zhangshixing0.github.io/vps-field-guide/field-guide.en.txt) with the prompt. The file contains only public material.

## When something fails

[Choose the closest symptom](https://zhangshixing0.github.io/vps-field-guide/en/diagnose.html), try one comparison, select the actual result and choose **Preview my AI prompt**. Choose **Not checked yet** for help with the first comparison. You can also [read the eight troubleshooting paths](../knowledge/README.en.md).

For example, if another connection opens the same page, your prompt includes that difference and reminds the assistant to preserve working access. The site never connects to your VPS. Ask your assistant to explain what to check and where before granting access.

## Start directly from GitHub

> I want to host my own VPN. Read AI-START-HERE.md in https://github.com/ZhangShixing0/vps-field-guide and recommend one path for my situation. Use the RackNerd and QQG case studies. Give one step at a time, say where to do it and what to expect, then wait for my reply. Verify using my own results. If the guide is unavailable, ask me for the text file. Never ask for passwords or keys. Explain risks and recovery and wait for authorization before changes.

Only **Resume from notes** includes saved records. Review locations, links and observations before sending. Switching to another tab removes those notes from the prompt.

## Advanced use

**Codex.** Extract the entire deploy-personal-vps folder into your project's `.agents/skills/`. Keep SKILL.md, agents, scripts and references together. Reopen the project and restart Codex if needed. Attach the generated plan or try this prompt.

> Use $deploy-personal-vps. Resume my current step. Give one action, where to run it, expected result and a safe stop. Wait for feedback. Finish with a redacted report. Leave unverified checks open.

Assistants can also use the [document index](https://zhangshixing0.github.io/vps-field-guide/llms.txt).

A repository link grants no server access. Keep secrets local. Inspect commands and scope before authorizing changes. Preserve recovery access and running services.
