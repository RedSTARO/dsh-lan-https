import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { inspectIdentity, notice } from '../certificates.js';

const read = name => readFile(new URL(`../${name}`, import.meta.url), 'utf8');

test('host-only bundle, a single owned row and no network or client requirements', async () => {
  const manifest = JSON.parse(await read('package.json'));
  assert.deepEqual(manifest.dsh, { bundle: { patch: './cordis.patch.yml' } });
  assert.equal((await read('cordis.patch.yml')).trim().replaceAll('\r\n', '\n'),
    `- insert:\n    - id: local-lan-https\n      name: '${manifest.name}'`);
  assert.doesNotMatch(manifest.files.join(' '), /\.pem|\.key|client\.js/);
  for (const lang of ['zh', 'en']) assert.match(JSON.parse(await read(`locale/${lang}.json`)).meta.title, /HTTPS/);
  assert.match(await read('icon.svg'), /viewBox="0 0 36 36"/);
});

test('validates a public-only directory, reports renewal and rejects wrong addresses and expiry', async t => {
  const base = await realpath(tmpdir());
  const root = await mkdtemp(join(base, 'lan-cert-test-'));
  t.after(async () => {
    assert.equal(await realpath(root), root);
    assert.equal(dirname(root), base);
    assert.ok(root.startsWith(join(base, 'lan-cert-test-')));
    await rm(root, { recursive: true });
  });
  assert.deepEqual(await inspectIdentity(root), { state: 'missing' });
  const run = (...args) => execFileSync('openssl', args, { cwd: root, stdio: 'pipe' });
  run('req', '-new', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256', '-nodes',
    '-days', '120', '-keyout', 'fixture-ca', '-out', 'ca.pem', '-subj', '/CN=test', '-addext', 'basicConstraints=critical,CA:TRUE');
  run('req', '-new', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256', '-nodes',
    '-keyout', 'fixture-leaf', '-out', 'fixture.csr', '-subj', '/CN=lan');
  await writeFile(join(root, 'extensions'), 'subjectAltName=IP:192.168.1.100\nbasicConstraints=critical,CA:FALSE\n');
  run('x509', '-req', '-in', 'fixture.csr', '-CA', 'ca.pem', '-CAkey', 'fixture-ca',
    '-days', '60', '-out', 'server.pem', '-extfile', 'extensions');
  const config = join(root, 'lan.json');
  await writeFile(config, JSON.stringify({ ip: '192.168.1.100' }));
  assert.equal((await inspectIdentity(root)).state, 'ok');
  const renewal = await inspectIdentity(root, Date.now() + 40 * 86400000);
  assert.equal(renewal.state, 'renew');
  assert.match(notice(renewal), /续期/);
  assert.equal((await inspectIdentity(root, Date.now() + 61 * 86400000)).state, 'invalid');
  await writeFile(config, JSON.stringify({ ip: '192.168.1.101' }));
  assert.equal((await inspectIdentity(root)).state, 'invalid');
  await writeFile(config, 'broken');
  assert.equal((await inspectIdentity(root)).state, 'invalid');
});
