# AI Developer Agent

This folder contains a draft-safe infrastructure template for an AI developer agent that can receive tasks from Telegram or Google Sheets, plan project changes, update GitHub files, trigger a Netlify build, and report the result back to Telegram.

The agent is intentionally isolated from the MicroProject Factory application. It must operate only inside `allowedPaths`, must not modify secrets or critical project files, and defaults to `mode: "draft"` so it can produce a plan before any commit-capable automation is enabled.

## Architecture

1. **Task intake**
   - Telegram Trigger receives a natural-language task or a JSON task payload.
   - Google Sheets Read Row can be used as an alternate queue source.
   - Manual Trigger is included for local n8n testing.

2. **Task validation**
   - Tasks must match `task.schema.json`.
   - Every task must include `acceptanceCriteria`.
   - Tasks that are too broad, unsafe, or outside `allowedPaths` should be refused with clarification questions.

3. **Planning**
   - The OpenAI/API node receives `prompts/system.md`, `prompts/developer.md`, the task, and the agent config.
   - The model must return a JSON plan with target files, proposed patch summary, risks, and a report.

4. **Repository access**
   - GitHub Get File fetches existing files needed for context.
   - GitHub Create/Update File writes changes only when `mode` is `"commit"`.
   - In `"draft"` mode, the workflow should skip write operations and send the plan to Telegram.

5. **Build and deploy**
   - Netlify Build Hook HTTP Request is called after successful GitHub updates.
   - The build hook should never run for refused tasks or draft-only plans.

6. **Reporting**
   - Telegram Send Message posts a concise report with the task id, mode, changed files, risks, and next steps.
   - Error Handler catches failed workflow runs and reports the failure to Telegram.

## Safety Rules

- Never edit `.env`, `.env.*`, `package-lock.json`, `node_modules`, `.git`, or generated build output.
- Work only within `allowedPaths`.
- Default to `mode: "draft"`.
- Enable writes only when `mode` is `"commit"`.
- Require non-empty `acceptanceCriteria` for every task.
- Refuse unsafe or overly broad tasks and ask for clarification.

## Local Commands

Validate a task:

```bash
npm run agent:validate
```

Generate a fresh example task:

```bash
npm run agent:task
```

Run a local draft plan without commits:

```bash
npm run agent:dry-run
```

Run the local safe executor:

```bash
npm run agent:run
```

Run the prepared calculator generation task:

```bash
npm run agent:run:calculators
```

Run the same task in commit mode only after explicit review:

```bash
npm run agent:run:calculators:commit
```

The local executor can write only to task target files inside `allowedPaths` and to `agent/reports`. Netlify build hooks and Telegram sends are intentionally disabled at this stage.

## Commit Mode

The default config stays in draft mode:

```json
{
  "mode": "draft"
}
```

To enable GitHub commits, create `agent/agent.config.local.json` and keep it uncommitted. This file is ignored by git. Copy `agent.config.example.json`, then set:

```json
{
  "mode": "commit",
  "allowCommit": true,
  "allowDeploy": false,
  "allowTelegramDelivery": false
}
```

Required environment variables can be placed in `.env`, `agent/.env`, or the shell environment:

- `GITHUB_TOKEN`
- `GITHUB_OWNER`
- `GITHUB_REPO`
- `GITHUB_BRANCH`

Before any GitHub commit, the agent checks:

- task JSON and acceptance criteria
- target files are inside `allowedPaths`
- forbidden paths are not changed: `.env`, `package-lock.json`, `node_modules`, `.git`
- generated slugs do not duplicate existing slugs
- `relatedItems` point to existing slugs
- `npm.cmd run lint`
- `npm.cmd run build`

If any check fails, the GitHub commit is skipped.

## Full Autonomous Loop

The full loop is:

```text
Telegram command -> generated task -> local agent-run -> lint/build -> GitHub commit -> optional Netlify build hook -> Telegram delivery
```

It remains disabled by default. Draft mode is still the safe baseline:

```json
{
  "mode": "draft",
  "allowCommit": false,
  "allowDeploy": false,
  "allowTelegramDelivery": false
}
```

For the full local autonomous loop, create `agent/agent.config.local.json` and keep it uncommitted:

```json
{
  "githubOwner": "your-github-owner",
  "githubRepo": "your-github-repo",
  "githubBranch": "main",
  "netlifyBuildHookUrl": "https://api.netlify.com/build_hooks/your-hook-id",
  "telegramChatId": "123456789",
  "allowedPaths": ["src/data/microprojects"],
  "maxFilesPerRun": 20,
  "mode": "commit",
  "allowCommit": true,
  "allowDeploy": true,
  "allowTelegramDelivery": true
}
```

Required environment variables:

- `GITHUB_TOKEN`
- `GITHUB_OWNER`
- `GITHUB_REPO`
- `GITHUB_BRANCH`
- `NETLIFY_BUILD_HOOK_URL`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

You can place them in `.env`, `agent/.env`, or the shell environment. Do not commit files containing real tokens.

Create a Netlify build hook:

1. Open Netlify site settings.
2. Go to **Build & deploy**.
3. Find **Build hooks**.
4. Create a hook for the production branch.
5. Copy the hook URL into `NETLIFY_BUILD_HOOK_URL`.

Create a Telegram bot token:

1. Open Telegram and message `@BotFather`.
2. Run `/newbot`.
3. Copy the bot token into `TELEGRAM_BOT_TOKEN`.

Find `TELEGRAM_CHAT_ID`:

1. Send any message to your bot.
2. Open `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates`.
3. Copy `message.chat.id` into `TELEGRAM_CHAT_ID`.

Disable deploy without disabling commit:

```json
{
  "allowDeploy": false
}
```

Safe draft tests:

```bash
npm.cmd run agent:telegram:status
npm.cmd run agent:full:test
npm.cmd run agent:telegram -- "/agent status"
```

Netlify deploy is called only after a successful GitHub commit. If there is no commit, deploy is skipped.
Netlify deploy also requires an explicit command flag: `--deploy --confirm`.

## Production Hardening

Before the first production test, use the command layer instead of calling dangerous actions directly.

Secrets are sanitized before they are written to agent reports, printed to console, or sent to Telegram. The sanitizer redacts known values from `.env`, `agent/.env`, `agent/agent.config.local.json`, shell environment variables, GitHub tokens, Telegram bot tokens, and Netlify build hook URLs.

Commit and deploy confirmations:

```text
/agent generate documents 5 --commit
```

This is refused because `--confirm` is missing.

```text
/agent generate documents 5 --commit --confirm
```

This can commit only when `agent.config.local.json` has `"mode": "commit"` and `"allowCommit": true`. It does not deploy.

```text
/agent generate documents 5 --commit --deploy --confirm
```

This can deploy only when commit succeeds, `"allowDeploy": true`, and `NETLIFY_BUILD_HOOK_URL` is present.

## Telegram Commands

Supported commands:

```text
/agent status
/agent preview documents 5
/agent clone-site calculators --name calculator-factory
/agent clone-site calculators --name calculator-factory --confirm
/agent generate calculators 20
/agent generate documents 10
/agent generate checklists 10
/agent generate pdf-products 10
/agent generate calculators 20 --commit --confirm
/agent generate calculators 20 --commit --deploy --confirm
```

Safety limits:

- Commands must start with `/agent`.
- Supported generate types are `calculators`, `documents`, `checklists`, and `pdf-products`.
- Maximum count per run is `50`.
- Default mode is always `draft`.
- `preview` creates a temporary task and lists planned slugs without changing `src/data`, committing, or deploying.
- `clone-site` supports one clone request per command and requires `--name`.
- `--commit` works only with `--confirm` and only when `agent.config.local.json` has both `"mode": "commit"` and `"allowCommit": true`.
- `--deploy` works only with `--commit --confirm`, a successful commit, `"allowDeploy": true`, and `NETLIFY_BUILD_HOOK_URL`.
- Telegram input never becomes an arbitrary shell command. The n8n workflow base64-encodes the command text, and the local entrypoint validates it against an allowlist.
- Status output shows only yes/no for GitHub, Netlify, and Telegram environment presence. It never prints token values or hook URLs.
- Netlify build hooks are disabled unless `mode=commit`, `allowCommit=true`, `allowDeploy=true`, `--deploy --confirm` is present, and a GitHub commit succeeds.

Test locally:

```bash
npm.cmd run agent:telegram:test
npm.cmd run agent:telegram -- "/agent status"
npm.cmd run agent:telegram -- "/agent preview documents 5"
npm.cmd run agent:telegram -- "/agent clone-site calculators --name calculator-factory"
npm.cmd run agent:telegram -- "/agent generate documents 10"
```

The generated Telegram tasks are written to `agent/tasks/generated/`. JSON task files in that folder are ignored by git; `.gitkeep` keeps the folder present.

## Site Cloner

The Site Cloner creates a new microsite from the current MicroProject Factory project without manual file copying.

Available profiles:

- `calculators`
- `documents`
- `checklists`
- `construction`
- `business`

Preview a clone without writing a folder, creating a GitHub repository, or creating a Netlify site:

```bash
npm.cmd run agent:clone:preview
npm.cmd run agent:telegram -- "/agent clone-site calculators --name calculator-factory"
```

Confirmed full clone command:

```bash
npm.cmd run agent:clone:calculators
npm.cmd run agent:telegram -- "/agent clone-site calculators --name calculator-factory --confirm"
```

The confirmed command creates `../calculator-factory`, applies the selected profile, initializes a local git repository, creates a GitHub repository, pushes the code, creates a Netlify site from GitHub, and triggers the first deploy.

Required environment variables for a full clone:

- `GITHUB_TOKEN`
- `GITHUB_OWNER`
- `GITHUB_BRANCH`
- `NETLIFY_AUTH_TOKEN`
- `SITE_URL` for the cloned site runtime after deploy

If any required GitHub or Netlify token is missing, a confirmed clone falls back to preview-only and does not create the folder, repository, or Netlify site.

Clone safety rules:

- Never copy `.env` or `.env.*` files, except `.env.example`.
- Never copy `agent/agent.config.local.json`.
- Never copy `agent/reports/*`.
- Never copy `node_modules`, `.next`, `.git`, build output, logs, or generated temporary task JSON files.
- Never overwrite an existing target folder.
- Never create GitHub or Netlify resources without `--confirm`.

## n8n Setup

1. Import `workflows/n8n-ai-agent-workflow.json` into n8n.
2. Add Telegram credentials.
3. Set `TELEGRAM_CHAT_ID` for error reporting.
4. Keep the agent config in draft mode until the JSON plan and safety checks are verified.

Mode A: local n8n with Execute Command

Use this when n8n runs on the same machine as the project. The workflow calls:

```bash
npm.cmd run agent:telegram -- --base64=<telegram-command-base64>
```

Mode B: hosted n8n with GitHub Actions or webhook

Hosted n8n usually cannot access this local filesystem. In that case, replace the Execute Command node with an HTTP Request node that calls your own webhook or GitHub Actions workflow. The remote runner should execute the same command layer, not raw Telegram text, and should return stdout to the Telegram Send Message node.
