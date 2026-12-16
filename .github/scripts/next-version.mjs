import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import semanticRelease from 'semantic-release';
import config from '../../.releaserc.json' with { type: 'json' };

export async function nextVersion(cwd) {
  // Verify Git access against the local checkout. Only the publish job needs write access.
  const result = await semanticRelease({
    ...config,
    plugins: config.plugins.filter(plugin => {
      const name = Array.isArray(plugin) ? plugin[0] : plugin;
      return name !== '@semantic-release/github';
    }),
    repositoryUrl: pathToFileURL(cwd).href,
    dryRun: true,
  }, { cwd, env: { PATH: process.env.PATH } });
  return result ? result.nextRelease.version : undefined;
}

if (import.meta.main) {
  const version = await nextVersion(process.cwd());
  if (version) appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`);
}
