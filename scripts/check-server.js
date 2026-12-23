import assert from 'node:assert/strict';
import Ajv from 'ajv/dist/2020.js';
import mcp from '../plugins/dotlatex/mcp.json' with { type: 'json' };
import { antigravity, auth, connection, metadata as manifest } from './bundles.js';

const origin = 'https://dotlatex.com';
const metadata = origin + '/.well-known/oauth-protected-resource/mcp';

async function get(url, status = 200) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'error' });
  assert.equal(response.status, status, url);
  return response;
}

// Anonymous discovery only. Never create an OAuth client, sign in or open a paper.
assert.equal(connection.url, origin + '/mcp');
const schemaBase = 'https://agent-plugins.org/schemas/1.0.0/';
const ajv = new Ajv();
for (const [kind, value] of [['plugin', manifest], ['mcp', mcp]]) {
  const url = schemaBase + kind + '.schema.json';
  assert.equal(value.$schema, url);
  const validate = ajv.compile(await (await get(url)).json());
  assert.ok(validate(value), ajv.errorsText(validate.errors));
}
console.log('Both portable manifests validate against the Agent Plugins schemas.');
const googleSchema = 'https://antigravity.google/schemas/v1/plugin.json';
assert.equal(antigravity.$schema, googleSchema);
const validate = ajv.compile(await (await get(googleSchema)).json());
assert.ok(validate(antigravity), ajv.errorsText(validate.errors));
console.log('The native Antigravity manifest validates against Google’s schema.');
const challenge = await get(connection.url, 401);
assert.ok(challenge.headers.get('www-authenticate')?.includes('resource_metadata="' + metadata + '"'));
const resource = await (await get(metadata)).json();
assert.equal(resource.resource, connection.url);
assert.ok(resource.authorization_servers.includes(origin));
const server = await (await get(origin + '/.well-known/oauth-authorization-server')).json();
assert.equal(server.issuer, origin);
assert.equal(auth.authorizationUrl, server.authorization_endpoint);
assert.equal(auth.registrationUrl, server.registration_endpoint);
assert.equal(auth.tokenUrl, server.token_endpoint);
assert.ok(server.code_challenge_methods_supported.includes('S256'));
assert.ok(server.grant_types_supported.includes('authorization_code'));
assert.ok(auth.baseScopes.every(scope => server.scopes_supported.includes(scope)));
console.log('The MCP challenge, OAuth discovery, registration and requested scopes match the release.');
