# Reading site / 在线手册

Version 2 requires Python 3.9+ on PATH as python for tests and ZIP packaging. Run npm test before publishing. The planner keeps only fixed choices and sanitized summaries in this browser. The local probe runs in the foreground.

中文和英文正文来自 `docs/` 和 `templates/`。在 `site/catalog.mjs` 登记新章节，并同时提供两个语言版本。请勿编辑自动生成的 `site/pages/`。插图为 OpenAI 辅助生成的回环信使 13B。

Optional browser regression checks use Playwright with local Chrome. Run `node tests/browser.cjs` after building, or add `--live` after deployment. The tests use disposable browser contexts and synthetic evidence.

Use Node 22 and run these commands from the repository root.

- `npm ci` installs locked dependencies.
- `npm run dev` prepares both languages and starts the preview. Restart after changing source Markdown.
- `npm run build` builds and checks local links, anchors and language metadata.
- `npm run preview` serves the production build locally.
- After reviewing and pushing the source to main, run `npm run deploy` with Git write access. This rebuilds and publishes only the generated site to the root of gh-pages using a fast-forward push. Keep GitHub Pages set to that branch and root. Changes to main alone do not deploy.

发布前先检查并推送源码，再执行 `npm run deploy`。仅更新 main 不会自动发布。恢复旧版时，可还原对应源码后重新构建发布，保留发布历史。
