import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { nextVersion } from './next-version.mjs';

test('release preview uses the configured tags and never publishes', async t => {
  const cwd = mkdtempSync(join(tmpdir(), 'gitpure-release-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 'Release test');
  git('config', 'user.email', 'release@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  git('config', 'tag.gpgsign', 'false');
  git('commit', '--allow-empty', '-m', 'feat: initial release');
  git('tag', '1.2.3');
  git('commit', '--allow-empty', '-m', 'ci: update tooling');
  assert.equal(await nextVersion(cwd), undefined);
  git('commit', '--allow-empty', '-m', 'fix: read tags');
  assert.equal(await nextVersion(cwd), '1.2.4');
  assert.equal(git('tag'), '1.2.3');
});
