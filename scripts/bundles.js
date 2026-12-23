import { readFileSync } from 'node:fs';
import { strToU8, zipSync } from 'fflate';

const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const load = path => JSON.parse(bytes(path));
const json = value => strToU8(JSON.stringify(value, null, 2) + '\n');
const plugin = 'plugins/dotlatex/';
export const metadata = load(plugin + 'plugin.json');
export const connection = load(plugin + 'mcp.json').mcpServers.dotlatex;
export const auth = load('openai/oauth.json');

// Package only these files. Keep build tools, local settings and test data out of every archive.
function pick(paths) {
  return Object.fromEntries(paths.map(path => [path, bytes(plugin + path)]));
}

export function bundles() {
  const skills = pick(['dotlatex-paper', 'dotlatex-build', 'dotlatex-review'].map(id => 'skills/' + id + '/SKILL.md'));
  const docs = { LICENSE: bytes('LICENSE'), 'DATA.md': bytes('DATA.md') };
  const base = { ...docs, ...skills, ...pick(['README.md', 'assets/icon.png', 'assets/dotlatex.svg']) };
  const { $schema, extensions, ...identity } = metadata;
  const { interface: presentation, ...review } = extensions['com.openai'];
  // The portable MCP schema disallows vendor fields. Use OpenAI's Codex ZIP format
  // for its submission portal, which requires explicit OAuth endpoints.
  const manifest = {
    ...identity, skills: './skills/', mcpServers: './.mcp.json', interface: presentation,
    extensions: { 'com.openai': review },
  };
  const server = { url: connection.url, extensions: { 'com.openai': { auth } } };
  const opencode = load('package.json');
  const { scripts, devDependencies, files, ...runtime } = opencode;
  return {
    'agent-plugin': { ...base, ...pick(['plugin.json', 'mcp.json']) },
    'chatgpt-codex': {
      ...base, '.codex-plugin/plugin.json': json(manifest),
      '.mcp.json': json({ mcpServers: { dotlatex: server } }),
    },
    claude: { ...base, ...pick(['.claude-plugin/plugin.json']) },
    opencode: {
      ...docs, 'package.json': json(runtime), 'index.js': bytes('index.js'), 'README.md': bytes('README.md'),
      [plugin + 'mcp.json']: bytes(plugin + 'mcp.json'),
      ...Object.fromEntries(Object.entries(skills).map(([path, data]) => [plugin + path, data])),
    },
  };
}

export function archive(files) {
  return zipSync(files, { level: 9, mtime: new Date(2020, 0, 1) });
}
