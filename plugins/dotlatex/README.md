# dotlatex

Work on a LaTeX paper with the collaborators who already share it. This plugin connects to [dotlatex](https://dotlatex.com) over HTTPS using the client's built-in MCP and OAuth support. It includes three workflows for source editing, compile diagnostics and manuscript review.

## Install in Claude Code

```text
/plugin install dotlatex --marketplace itsrifathridoy/dotlatex-plugins
```

## Install in Antigravity

```sh
agy plugin install https://github.com/itsrifathridoy/dotlatex-plugins
```

In **Plugins → Installed**, select dotlatex and sign in. Try `/dotlatex-paper`, `/dotlatex-review` or `/dotlatex-build` in a new chat. The plugin uses one remote MCP server and has no background hooks.

## Start with a read-only connection

1. [Install the plugin for your client](https://github.com/itsrifathridoy/dotlatex-plugins#installation). Use a single dotlatex connection.
2. Choose **Connect** in your client and verify that the sign-in page is on `dotlatex.com`. Choose a display name, the workspaces you need and an expiry. Read access is enough to look up a paper.
3. Try “List the titles of my personal dotlatex papers without joining them.” Then name a paper and ask for a specific task.

| Workflow | Example |
| --- | --- |
| Paper | Find my heat study, read the abstract and propose a shorter version in chat. |
| Build | Read the latest log, identify the first actionable error and check whether the PDF is current. |
| Review | Check citation keys in the introduction against our BibTeX files and report missing entries. |

Opening a paper makes the assistant visible to its members. Edits change the live document and appear in History. Ask for suggestions in chat when you want to review wording first. Signing in never increases your existing access to a paper.

Open [AI collaborators](https://dotlatex.com/agents) to review activity or revoke a connection. Revocation stops future requests. Content already shared with your assistant remains subject to its provider's handling. [Read about data flow](https://github.com/itsrifathridoy/dotlatex-plugins/blob/main/DATA.md) before connecting a sensitive manuscript.
