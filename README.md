# dotlatex for AI assistants

[Download a release](https://github.com/itsrifathridoy/dotlatex-plugins/releases/latest) · [Installation](#installation) · [Privacy](DATA.md)

Read, review and edit a shared LaTeX paper in [dotlatex](https://dotlatex.com) using Claude Code, ChatGPT, Codex, GitHub Copilot, OpenCode or Google Antigravity. Each integration uses the hosted MCP endpoint and the client’s own OAuth flow. There is no API key to copy or local server to run.

> Start with “Show my personal dotlatex paper titles without joining a paper.” Once you find the right title, try “Read the introduction in Urban Heat Research and check for missing citation keys. Keep suggestions in this chat.”

| Workflow | What it does |
| --- | --- |
| `dotlatex-paper` | Find the right workspace, inspect sources and history, and make focused edits against current file revisions. |
| `dotlatex-review` | Check BibTeX entries, ground comments in the manuscript and post shared feedback only when requested. |
| `dotlatex-build` | Diagnose the first actionable error, check the log and distinguish the latest run from a stale PDF. |

## Installation

Pick **one** setup per client. If you already added dotlatex as a custom MCP server, avoid enabling it twice. The packaged URL is `https://dotlatex.com/mcp`. For a private installation, configure your own endpoint directly in the client.

### Claude Code

Run these commands inside Claude Code.

```text
/plugin marketplace add itsrifathridoy/dotlatex-plugins
/plugin install dotlatex@dotlatex-plugins
/reload-plugins
```

Open `/mcp`, select dotlatex and sign in. On a recent Claude Code release you can also use `/plugin install dotlatex --marketplace itsrifathridoy/dotlatex-plugins`.

### ChatGPT

Open [ChatGPT Plugins](https://chatgpt.com/plugins) and choose **+ → Add custom MCP server** if your workspace permits it. Name the connection **dotlatex**, enter `https://dotlatex.com/mcp` and select **OAuth**. Review the server and choose **Create as a plugin**. Connect the account and select the plugin in a new conversation.

A custom server provides the tools. For the bundled skills in a supported desktop client, add the marketplace with the Codex command below and install **dotlatex** from the local Plugins directory. A public listing in the OpenAI directory requires a separate review.

### Codex

```sh
codex plugin marketplace add itsrifathridoy/dotlatex-plugins
codex plugin add dotlatex@dotlatex-plugins
```

Start a new Codex session, open `/mcp` and complete the connection for dotlatex. Use `codex plugin list` to check the installed version.

### GitHub Copilot CLI

```sh
copilot plugin marketplace add itsrifathridoy/dotlatex-plugins
copilot plugin install dotlatex@dotlatex-plugins
```

Open `/mcp` in a new session and authorize dotlatex. In VS Code with agent plugins enabled, add the same GitHub marketplace in the Plugins view, install dotlatex and review the server prompt.

### OpenCode

For OpenCode 2, install the tagged Git package and restart the client.

```sh
opencode plugin add "github:itsrifathridoy/dotlatex-plugins#v1.1.0"
opencode mcp list
```

For OpenCode 1.18.29 or later in the 1.x series, download the **OpenCode ZIP** from [Releases](https://github.com/itsrifathridoy/dotlatex-plugins/releases/latest) and extract it into a `dotlatex` folder beside your `opencode.json`. Add the entry to your existing `plugin` array.

```json
{
  "plugin": ["./dotlatex/index.js"]
}
```

Keep the extracted directory together. Check `opencode mcp list` and use `opencode mcp auth dotlatex` on 1.x or select dotlatex under `/mcps` on 2.x. The adapter preserves an existing server named `dotlatex` and avoids a second server at the hosted URL.

### Antigravity

Install directly from GitHub in the [Antigravity CLI](https://antigravity.google/docs/plugins/).

```sh
agy plugin install https://github.com/itsrifathridoy/dotlatex-plugins
agy plugin list --json
```

Look for **dotlatex** with three skills and one MCP server. In the app, open **Plugins → Installed → dotlatex** and sign in when prompted. The server is named `dotlatex_studio`. Start a new conversation and try `/dotlatex-review` with the title of a sample paper.

For a workspace-only installation, extract the **Antigravity ZIP** from [Releases](https://github.com/itsrifathridoy/dotlatex-plugins/releases/latest) so that `.agents/plugins/dotlatex/plugin.json` is at the workspace root. Keep its `skills`, `assets` and `mcp_config.json` together. The ZIP also works with `agy plugin install ./dotlatex` after extraction to a local directory. Use one installation method at a time.

## Connect in Claude

For the [Claude web app](https://claude.ai), users with custom connector access can choose **Add custom connector** in the connector settings, name it **dotlatex** and enter `https://dotlatex.com/mcp`. Leave the client ID and secret empty for dynamic registration. Select **Connect**, sign in on dotlatex.com and verify that the return address belongs to Claude. The same server powers the Claude Code plugin. Choose the plugin for the three guided workflows.

## Choose access

Approve only the workspaces and actions you need. Reading an existing build or PDF needs read access. A source fix and a new PDF also need edit and compile access. Posting a shared note needs notes access. The paper’s own permissions still apply.

Joining or working on a paper shows the assistant to its members. Edits update the live manuscript. Ask for a draft in chat first if you want to review it. Review or revoke access in [AI collaborators](https://dotlatex.com/agents). Read the [privacy and data use notice](DATA.md).

## What the server can do

The server only offers tools covered by your connection. Your current role on each paper still applies.

| Grant | Examples |
| --- | --- |
| Read | List workspaces and titles. Open a paper, inspect its source, search, check references, view saved versions and read previous build output. Opening or working in a paper makes the assistant visible. |
| Create | Start a new paper in an approved workspace. |
| Edit | Save a version or update LaTeX files using their current revisions. A conflict requires a fresh read. |
| Compile | Build the project. Changing the compiler or main file also requires edit access. |
| Notes | Read, add, reply to and resolve manuscript discussions. |
| Chat | Read project messages, address collaborators and respond to mentions. |
| Assets | Inspect supported attachments or add a file up to 2 MiB. |
| Organize | Move or remove source files with edit access. Asset changes also require asset access. |

To test a setup, list personal titles, select a sample paper and ask for its main filename and first citation key. Check the assistant in the editor and the calls in **AI collaborators**. Revoke the grant and verify that a new request requires authorization.

## Troubleshooting

- **No tools** — Check the plugin is enabled and restart the client. Verify that the MCP entry points to the expected host. If your workspace disables plugins, ask its administrator about access.
- **Sign-in required** — Complete OAuth in the client. Check the dotlatex domain, return address, permissions and expiry. Never send an access token in chat.
- **Missing paper** — Select the right personal, shared or team workspace during consent and verify that your account has access.
- **Stale preview** — A failed compile can leave an older PDF visible. Inspect the latest log before relying on a page.

## Verify a release

[Download the ZIPs and SHA256SUMS](https://github.com/itsrifathridoy/dotlatex-plugins/releases/latest). Use the Agent Plugin ZIP for the portable format, Claude for Claude Code, ChatGPT-Codex for OpenAI import, OpenCode for a standalone adapter or Antigravity for the native Google format. The Git marketplace installs directly from this repository.

To test from source, use Node.js 24 or later.

```sh
npm ci --ignore-scripts
npm test
npm run check:server
npm run package
```

Tests run locally. The server check makes anonymous HTTPS requests for schema validation and OAuth discovery. The build writes five archives and SHA-256 checksums to `dist/`. The OpenAI package uses its own OAuth metadata because portable MCP fields are restricted. Run `agy plugin validate --strict .` at the repository root to check the native Antigravity package. No release includes credentials or a copy of the hosted editor.

[Report an installation problem](https://github.com/itsrifathridoy/dotlatex-plugins/issues) with a client version and redacted error. Keep private paper data out of issues.

All rights reserved. See [LICENSE](LICENSE).
