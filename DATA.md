# Privacy and data use for the dotlatex plugins

This notice covers the files in the [plugin repository](https://github.com/itsrifathridoy/dotlatex-plugins). It describes what happens when you install the plugin, connect an account and use a tool. The hosted editor and your AI provider each handle account data separately.

These integrations use the remote server at [dotlatex.com](https://dotlatex.com). The plugin files contain workflow instructions, a server address and client configuration. The OpenCode adapter reads its bundled files and registers the same workflows. It has no telemetry, account database, proxy or background uploader.

- The client opens the dotlatex OAuth page in your browser. Check the domain, return address, workspace selection, expiry and permissions before approving. Your MCP client manages the connection credentials. Do not paste passwords, cookies or tokens into a prompt.
- When the assistant uses a tool, the client sends its arguments to dotlatex. Responses can include manuscript text, past versions, citation data, build logs, PDF pages and other content permitted by the grant. The client and model provider can receive these results. Review their retention settings and your institution's rules before connecting.
- Paper members can see a joining assistant, its displayed name and activity. Source reads and edits can move its cursor. A connected assistant can remain listed when idle. To remove it from a paper's roster, explicitly ask it to leave that paper.
- Edits affect live source and can appear in version history. Notes and messages are visible to their intended collaborators. A suggestion requested only in chat should stay in chat.
- Visit [AI collaborators](https://dotlatex.com/agents) to review activity or revoke a connection. Removing a plugin locally and revoking a grant are separate actions. Revocation stops future access through that grant. It does not undo earlier edits, remove published messages or erase data the client has received.

## Connection records

dotlatex uses the approving account, client identity, selected permissions and workspaces to authorize each request. Grants last for 24 hours, 7 days or 30 days unless revoked earlier. Activity records identify the tool, paper if applicable, outcome and time. The connection manager displays recent actions. Server cleanup removes activity records older than 30 days and expired or revoked connection records after 30 days. The plugin has no additional storage for paper content.

This cleanup applies to connection records. Paper content, version history, comments, assets and chat remain part of the workspace. Your chosen client and model provider set their own retention periods for data they receive. Check their privacy settings before connecting.

For installation help, open a [support issue](https://github.com/itsrifathridoy/dotlatex-plugins/issues) with your client version and a redacted error. Do not include a manuscript, private link, account details or OAuth parameters in a public issue.
