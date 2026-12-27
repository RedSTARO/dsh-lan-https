import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as migration from '../index.js';
import * as gateway from '../../dsh-remote-web-control/plugin/index.js';

const file = path => fileURLToPath(new URL(path, import.meta.url));
const read = path => readFile(file(path), 'utf8');

test('DSH selects one 3081 owner, disabling the old HTTP plugin before TLS starts',
  { skip: !process.env.DSH_INSTALL_DIR }, () => {
    const require = createRequire(`${process.env.DSH_INSTALL_DIR}/package.json`);
    const { composeEntries, loadOverlayPatches } = require('@deepseek-ai/dsh-app-boot');
    const layers = ['../../dsh-remote-web-control/plugin/cordis.patch.yml', '../cordis.patch.yml'];
    const entries = composeEntries(layers.map(path => loadOverlayPatches('dsh', file(path))), assert.fail);
    assert.equal(entries.find(row => row.id === 'local-remote-web-control').disabled, true);
    const enabled = entries.filter(row => !row.disabled);
    assert.deepEqual(enabled.map(row => row.name), ['@local/dsh-lan-https']);
    assert.equal(enabled[0].config.port, 3081);
    assert.equal(migration.apply, gateway.apply);
    assert.equal(migration.Config, gateway.Config);
    assert.equal(migration.inject, gateway.inject);
  });

test('the linked client uses the same settings, without a second proxy or copied keys', async () => {
  const manifest = JSON.parse(await read('../package.json'));
  const source = await read('../../dsh-remote-web-control/plugin/client.js');
  const built = await read('../client.js');
  assert.equal(built.slice(built.indexOf('\n') + 1), source.replace("id: '@local/dsh-remote-web-control',", `id: '${manifest.name}',`));
  assert.doesNotMatch(await read('../index.js'), /createServer|createLanServer|proxy\.js|readRecord|\.listen\(/);
  assert.doesNotMatch(manifest.files.join(' '), /\.key|\.pem|proxy\.js/);
  for (const locale of ['zh', 'en']) {
    const { meta } = JSON.parse(await read(`../locale/${locale}.json`));
    assert.ok(meta.title.includes('HTTPS') && meta.description.includes('HTTPS'));
  }
  const icon = await read('../icon.svg');
  assert.match(icon, /viewBox="0 0 36 36"/);
  assert.doesNotMatch(icon, /<script|href=|<foreignObject|onload=/i);
});
