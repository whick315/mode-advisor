/**
 * Publish mode-advisor to GitHub and open the curated-list PR.
 *
 * The GitHub API refuses account passwords (password auth was removed in 2021),
 * so this script needs a token with repo access:
 *
 *   set GITHUB_TOKEN=ghp_...
 *   node --use-system-ca dev/publish-github.mjs
 *
 * Flags:
 *   --repo-only   create/update the repository, stop before the market PR
 *   --no-pr       same as --repo-only
 *
 * It creates (or updates) <login>/mode-advisor, uploads every file from the
 * package's `files` list plus README/CHANGELOG/LICENSE, sets the `dsh-plugin`
 * topic, forks awesome-dsh-plugin/awesome-dsh-plugin, adds
 * data/plugins/<login>__mode-advisor.yml and opens the pull request.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) {
  console.error('missing GITHUB_TOKEN (needs a classic token with the `repo` scope, or fine-grained with Administration + Contents + Pull requests write)');
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const repoName = pkg.name;
const repoOnly = process.argv.includes('--repo-only') || process.argv.includes('--no-pr');
const listRepo = { owner: 'awesome-dsh-plugin', repo: 'awesome-dsh-plugin' };
const headers = {
  Authorization: 'Bearer ' + token,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'mode-advisor-publish',
};

async function api(method, route, body) {
  const res = await fetch('https://api.github.com' + route, {
    method,
    headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, ok: res.ok, data };
}

const skip = new Set(['node_modules', 'dist', '.git']);
const skipFile = /\.tgz$|^ui-.*\.png$|^dev\/check-github\.mjs$|^dev\/probe-asar\.mjs$/;

function collect(dir, prefix = '') {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? prefix + '/' + entry.name : entry.name;
    if (skip.has(entry.name)) continue;
    if (entry.isDirectory()) {
      if (skip.has(relative)) continue;
      files.push(...collect(path.join(dir, entry.name), relative));
    } else if (!skipFile.test(relative)) {
      files.push(relative);
    }
  }
  return files.sort();
}

const user = (await api('GET', '/user')).data;
if (!user || !user.login) {
  console.error('cannot read the token owner; is the token valid?');
  process.exit(1);
}
const owner = user.login;
console.log('owner:', owner);

// 1. Repository
let repo = await api('GET', `/repos/${owner}/${repoName}`);
if (repo.status === 404) {
  const created = await api('POST', '/user/repos', {
    name: repoName,
    description: 'Judge which DeepSeek Harness mode fits a task before you send it — sidebar panel plus a composer hint.',
    homepage: '',
    private: false,
    has_issues: true,
    has_wiki: false,
    has_projects: false,
    auto_init: false,
  });
  if (!created.ok) {
    console.error('create repo failed:', created.status, JSON.stringify(created.data).slice(0, 400));
    process.exit(1);
  }
  repo = created;
  console.log('created repo:', repo.data.full_name);
} else if (repo.ok) {
  console.log('repo exists:', repo.data.full_name, 'default branch:', repo.data.default_branch);
} else {
  console.error('read repo failed:', repo.status, JSON.stringify(repo.data).slice(0, 400));
  process.exit(1);
}
const branch = repo.data.default_branch || 'main';

// An empty repository rejects blob creation with 409, so seed the first commit
// through the contents API before switching to the git data API.
const seedRef = await api('GET', `/repos/${owner}/${repoName}/git/ref/heads/${branch}`);
if (!seedRef.ok) {
  const seed = await api('PUT', `/repos/${owner}/${repoName}/contents/README.md`, {
    message: 'init',
    content: fs.readFileSync(path.join(root, 'README.md')).toString('base64'),
    branch,
  });
  if (!seed.ok) {
    console.error('seed commit failed:', seed.status, JSON.stringify(seed.data).slice(0, 400));
    process.exit(1);
  }
  console.log('seeded first commit on', branch);
}

// 2. Upload the working tree in a single commit
const files = collect(root);
const entries = [];
for (const relative of files) {
  const content = fs.readFileSync(path.join(root, relative));
  const blob = await api('POST', `/repos/${owner}/${repoName}/git/blobs`, {
    content: content.toString('base64'),
    encoding: 'base64',
  });
  if (!blob.ok) {
    console.error('blob failed for', relative, blob.status);
    process.exit(1);
  }
  entries.push({ path: relative, mode: '100644', type: 'blob', sha: blob.data.sha });
}
console.log('uploaded blobs:', entries.length);

const ref = await api('GET', `/repos/${owner}/${repoName}/git/ref/heads/${branch}`);
const parents = ref.ok && ref.data?.object?.sha ? [ref.data.object.sha] : [];

const tree = await api('POST', `/repos/${owner}/${repoName}/git/trees`, { tree: entries });
if (!tree.ok) {
  console.error('tree failed:', tree.status, JSON.stringify(tree.data).slice(0, 400));
  process.exit(1);
}

const commit = await api('POST', `/repos/${owner}/${repoName}/git/commits`, {
  message: `release ${pkg.version}`,
  tree: tree.data.sha,
  parents,
});
if (!commit.ok) {
  console.error('commit failed:', commit.status, JSON.stringify(commit.data).slice(0, 400));
  process.exit(1);
}

const refWrite = parents.length > 0
  ? await api('PATCH', `/repos/${owner}/${repoName}/git/refs/heads/${branch}`, { sha: commit.data.sha, force: true })
  : await api('POST', `/repos/${owner}/${repoName}/git/refs`, { ref: `refs/heads/${branch}`, sha: commit.data.sha });
if (!refWrite.ok) {
  console.error('ref update failed:', refWrite.status, JSON.stringify(refWrite.data).slice(0, 400));
  process.exit(1);
}
console.log('pushed commit:', commit.data.sha.slice(0, 10), '->', `https://github.com/${owner}/${repoName}`);

// 3. Topic used by the curated list
const topics = await api('PUT', `/repos/${owner}/${repoName}/topics`, { names: ['dsh-plugin', 'deepseek-harness', 'agent-mode'] });
console.log('topics:', topics.ok ? 'dsh-plugin, deepseek-harness, agent-mode' : 'failed ' + topics.status);

if (repoOnly) {
  console.log('\nrepo only; skipped the market PR. Re-run without --repo-only to open it.');
  process.exit(0);
}

// 4. Fork the curated list and add the entry
await api('POST', `/repos/${listRepo.owner}/${listRepo.repo}/forks`, {});
let forkReady = false;
for (let attempt = 0; attempt < 20; attempt += 1) {
  const fork = await api('GET', `/repos/${owner}/${listRepo.repo}`);
  if (fork.ok) {
    forkReady = true;
    break;
  }
  await new Promise((resolve) => setTimeout(resolve, 3000));
}
if (!forkReady) {
  console.error('fork of the curated list did not appear; open the PR manually');
  process.exit(1);
}
console.log('fork ready:', `${owner}/${listRepo.repo}`);

const entryPath = `data/plugins/${owner}__${repoName}.yml`;
const entry = `url: https://github.com/${owner}/${repoName}
name: ${owner}/${repoName}
category: ui
description:
  en: "${pkg.description}"
  zh: "发送前判断任务适合哪种 DSH 模式（标准、PTC、极简、创造），提供左侧栏面板与输入框下方的实时提示。"
icon: https://raw.githubusercontent.com/${owner}/${repoName}/main/assets/icon-180.png
`;

const existing = await api('GET', `/repos/${owner}/${listRepo.repo}/contents/${entryPath}`);
const putBody = {
  message: `add ${owner}/${repoName}`,
  content: Buffer.from(entry).toString('base64'),
  branch: 'main',
};
if (existing.ok) putBody.sha = existing.data.sha;
const put = await api('PUT', `/repos/${owner}/${listRepo.repo}/contents/${entryPath}`, putBody);
if (!put.ok) {
  console.error('entry upload failed:', put.status, JSON.stringify(put.data).slice(0, 400));
  process.exit(1);
}
console.log('entry uploaded:', entryPath);

const pr = await api('POST', `/repos/${listRepo.owner}/${listRepo.repo}/pulls`, {
  title: `Add ${owner}/${repoName}`,
  head: `${owner}:main`,
  base: 'main',
  body: 'Adds a DeepSeek Harness plugin that judges which agent mode fits a task before it is sent. Local heuristics only; sidebar panel plus a composer hint.',
});
if (pr.ok) {
  console.log('pull request:', pr.data.html_url);
} else {
  console.log('PR not created (' + pr.status + '):', JSON.stringify(pr.data).slice(0, 300));
  console.log('open it manually from the fork branch:', `https://github.com/${owner}/${listRepo.repo}`);
}
