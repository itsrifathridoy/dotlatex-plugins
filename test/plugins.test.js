import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { strFromU8, unzipSync } from 'fflate';
import plugin from '../index.js';
import { antigravity, archive, auth, bundles, connection, metadata } from '../scripts/bundles.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
const json = buffer => JSON.parse(strFromU8(buffer));
const skillNames = ['dotlatex-build', 'dotlatex-paper', 'dotlatex-review'];
const endpoint = 'https://dotlatex.com/mcp';

test('marketplace paths resolve to the same plugin and version', () => {
  const codex = read('.agents/plugins/marketplace.json');
  const claude = read('.claude-plugin/marketplace.json');
  const pkg = read('package.json');
  for (const market of [codex, claude]) {
    assert.equal(market.name, 'dotlatex-plugins');
    assert.equal(market.plugins.length, 1);
    assert.equal(market.plugins[0].name, metadata.name);
  }
  const path = claude.plugins[0].source;
  assert.equal(codex.plugins[0].source.path, path);
  const manifest = read(path + '/.claude-plugin/plugin.json');
  assert.equal(manifest.version, metadata.version);
  assert.equal(pkg.version, metadata.version);
  assert.equal(claude.plugins[0].version, metadata.version);
  assert.deepEqual(read(path + '/plugin.json'), metadata);
  assert.equal(manifest.name, metadata.name);
  assert.equal(manifest.license, metadata.license);
  assert.equal(pkg.license, metadata.license);
  assert.deepEqual(manifest.mcpServers.dotlatex, { type: 'http', url: endpoint });
  assert.deepEqual(connection, { type: 'streamable-http', url: endpoint });
  assert.deepEqual(readdirSync(new URL('../plugins/dotlatex/skills/', import.meta.url)).sort(), skillNames);
});

test('Antigravity installs from GitHub and from its standalone ZIP with the same server and skills', () => {
  const packaged = bundles().antigravity;
  const standalone = json(packaged['plugin.json']);
  const root = read('mcp_config.json');
  assert.deepEqual(root, { mcpServers: { studio: { serverUrl: endpoint } } });
  assert.deepEqual(json(packaged['mcp_config.json']), root);
  assert.equal(antigravity.$schema, 'https://antigravity.google/schemas/v1/plugin.json');
  assert.equal(antigravity.displayName, metadata.name);
  assert.equal(antigravity.version, metadata.version);
  assert.deepEqual(antigravity.author, metadata.author);
  assert.deepEqual(antigravity.suggestedPrompts, metadata.extensions['com.openai'].interface.defaultPrompt);
  assert.deepEqual(antigravity.skills, ['./plugins/dotlatex/skills']);
  assert.equal(standalone.skills, undefined);
  assert.deepEqual(standalone.suggestedPrompts, antigravity.suggestedPrompts);
  assert.equal(standalone.logo, 'assets/dotlatex.svg');
  assert.deepEqual(Buffer.from(packaged[standalone.logo]), readFileSync(new URL('../' + antigravity.logo, import.meta.url)));
  assert.equal(standalone.version, metadata.version);
});

test('the OpenCode 1 adapter extends configuration once and respects existing servers', async () => {
  const { config } = await plugin.server();
  const settings = { skills: { paths: ['other'] }, mcp: { existing: { enabled: false } } };
  await config(settings);
  await config(settings);
  assert.deepEqual(settings.mcp.dotlatex, { type: 'remote', url: endpoint, enabled: true });
  assert.equal(settings.mcp.existing.enabled, false);
  assert.equal(settings.skills.paths.length, 2);
  assert.deepEqual(readdirSync(settings.skills.paths[1]).sort(), skillNames);
  for (const mcp of [{ dotlatex: { enabled: false } }, { personal: { type: 'remote', url: endpoint } }]) {
    const original = structuredClone(mcp);
    await config({ mcp });
    assert.deepEqual(mcp, original);
  }
});

function editor() {
  const entries = new Map();
  return {
    entries,
    list: () => Array.from(entries),
    get: key => entries.get(key),
    set: (key, value) => entries.set(key, value),
    add: value => entries.set(value.id, value),
    async transform(callback) { callback(this); },
  };
}

test('OpenCode 2 loads the bundled workflows and preserves local overrides', async () => {
  const ctx = { mcp: editor(), skill: editor() };
  await plugin.setup(ctx);
  assert.deepEqual(ctx.mcp.get('dotlatex'), { type: 'remote', url: endpoint });
  assert.deepEqual([...ctx.skill.entries.keys()].sort(), skillNames);
  for (const [id, skill] of ctx.skill.list()) {
    assert.equal(skill.name, id);
    assert.ok(skill.description);
    const source = readFileSync(pathToFileURL(skill.path), 'utf8');
    assert.ok(source.includes('name: ' + id + '\n'));
    assert.ok(source.includes(skill.content));
    assert.ok(skill.content.length > 0);
  }
  ctx.mcp.set('dotlatex', { disabled: true });
  ctx.skill.set('dotlatex-paper', { custom: true });
  await plugin.setup(ctx);
  assert.deepEqual(ctx.mcp.get('dotlatex'), { disabled: true });
  assert.deepEqual(ctx.skill.get('dotlatex-paper'), { custom: true });
});

test('ZIPs are reproducible and expose only the intended client files', () => {
  const packages = bundles();
  for (const [name, files] of Object.entries(packages)) {
    const zipped = archive(files);
    assert.deepEqual(archive(files), zipped);
    const paths = Object.keys(unzipSync(zipped));
    assert.ok(paths.every(path => !path.startsWith('/') && !path.includes('..') &&
      /^(?:README\.md|DATA\.md|LICENSE|(?:index\.js|package\.json|mcp_config\.json)|(?:\.claude-plugin\/|\.codex-plugin\/)?plugin\.json|\.mcp\.json|assets\/(?:icon\.png|dotlatex\.svg)|(?:plugins\/dotlatex\/)?(?:mcp\.json|skills\/dotlatex-[a-z]+\/SKILL\.md))$/.test(path)), name);
    const prefix = name === 'opencode' ? 'plugins/dotlatex/' : '';
    for (const id of skillNames) assert.ok(files[prefix + 'skills/' + id + '/SKILL.md']);
    assert.ok(files.LICENSE);
    assert.equal(Boolean(files['index.js']), name === 'opencode');
    assert.equal(Boolean(files['mcp_config.json']), name === 'antigravity');
  }
  const portable = packages['agent-plugin'];
  assert.deepEqual(json(portable['mcp.json']).mcpServers, { dotlatex: connection });
  const openai = packages['chatgpt-codex'];
  const manifest = json(openai['.codex-plugin/plugin.json']);
  const mcp = json(openai[manifest.mcpServers.slice(2)]).mcpServers.dotlatex;
  assert.deepEqual(mcp, { url: endpoint, extensions: { 'com.openai': { auth } } });
  assert.deepEqual(auth.client, { mode: 'dcr' });
  assert.equal(auth.resource, endpoint);
  assert.ok(openai[manifest.interface.logo.slice(2)]);
  assert.ok(openai[manifest.interface.composerIcon.slice(2)]);
  const cases = manifest.extensions['com.openai'].review.test_cases;
  assert.equal(cases.positive.length, 5);
  assert.equal(cases.negative.length, 3);
  assert.deepEqual(json(packages.opencode['plugins/dotlatex/mcp.json']), json(portable['mcp.json']));
});
