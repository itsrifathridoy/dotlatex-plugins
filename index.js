import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./plugins/dotlatex/', import.meta.url));
const skills = join(root, 'skills');
const config = JSON.parse(await readFile(join(root, 'mcp.json'), 'utf8'));
const url = config.mcpServers.dotlatex.url;

// Keep a user's own dotlatex entry, including explicit disablement or a self-hosted URL.
function hasServer(entries) {
  return entries.some(([name, server]) => name === 'dotlatex' || server?.url === url);
}

async function loadSkill(id) {
  const path = join(skills, id, 'SKILL.md');
  const text = await readFile(path, 'utf8');
  const [, header, content] = text.split(/^---\r?$/m);
  const description = header.match(/^description: (.+)$/m)?.[1];
  if (!description || !content?.trim()) throw new Error('Invalid bundled dotlatex skill ' + id);
  return { id, name: id, path, description, content: content.trim() };
}

// OpenCode 1.18.29+ calls server(). The newer plugin API calls setup().
// Both use built-in remote MCP transport, OAuth and tool permissions.
export default {
  id: 'dotlatex',
  async server() {
    return {
      async config(settings) {
        settings.mcp ??= {};
        if (!hasServer(Object.entries(settings.mcp))) {
          settings.mcp.dotlatex = { type: 'remote', url, enabled: true };
        }
        settings.skills ??= {};
        settings.skills.paths ??= [];
        if (!settings.skills.paths.includes(skills)) settings.skills.paths.push(skills);
      },
    };
  },
  async setup(ctx) {
    const bundled = await Promise.all(['dotlatex-paper', 'dotlatex-review', 'dotlatex-build'].map(loadSkill));
    await ctx.mcp.transform(editor => {
      if (!hasServer(editor.list())) editor.set('dotlatex', { type: 'remote', url });
    });
    await ctx.skill.transform(editor => {
      for (const skill of bundled) if (!editor.get(skill.id)) editor.add({ ...skill });
    });
  },
};
