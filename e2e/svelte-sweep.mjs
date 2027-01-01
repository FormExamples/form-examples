// Build, preview and test Svelte front ends, several at a time. Run by bin/test-e2e --svelte.
//
//   node svelte-sweep.mjs [--jobs N] <slug>...     # default N: half the processors
//
// Each lane has its own port, from 4173 up, and stops only the preview it started. A form that
// fails to build or test does not stop the others; they are listed at the end, and the exit
// code is 1.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SPECS = ['svelte-smoke', 'svelte-record-list', 'svelte-answers', 'number-range'];

let jobs = Math.max(1, Math.floor(availableParallelism() / 2));
const slugs = [];
for (const args = process.argv.slice(2); args.length;) {
  const arg = args.shift();
  if (arg === '--jobs') jobs = Number(args.shift());
  else slugs.push(arg);
}

function run(command, args, cwd, env = {}) {
  return new Promise((done) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (chunk) => (output = (output + chunk).slice(-8192)));
    child.stderr.on('data', (chunk) => (output = (output + chunk).slice(-8192)));
    child.on('close', (code) => done({ ok: code === 0, output }));
  });
}

/** A server already on the port would be tested instead of ours. */
const isFree = (port) =>
  new Promise((done) => {
    const probe = createServer().once('error', () => done(false));
    probe.listen(port, '127.0.0.1', () => probe.close(() => done(true)));
  });

async function preview(app, slug, port) {
  // vite itself, not `pnpm run preview`: a signal to pnpm does not reach the server.
  const args = ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'];
  const server = spawn(process.execPath, args, { cwd: app, stdio: 'ignore' });
  for (let i = 0; i < 60 && server.exitCode === null; i += 1) {
    const answer = await fetch(`http://127.0.0.1:${port}/${slug}/`).catch(() => null);
    if (answer?.ok) return server;
    await new Promise((later) => setTimeout(later, 500));
  }
  server.kill();
  return null;
}

async function testForm(slug, port) {
  const app = join(HERE, '..', 'forms', slug, 'front-end-with-svelte');
  const install = await run('pnpm', ['install', '--frozen-lockfile', '--prefer-offline', '--silent'], app);
  if (!install.ok) return `pnpm install failed\n${install.output.slice(-2000)}`;
  const build = await run('pnpm', ['run', 'build'], app);
  if (!build.ok) return `build failed\n${build.output.slice(-2000)}`;
  const server = await preview(app, slug, port);
  if (!server) return 'the preview did not start';
  const stopped = new Promise((done) => server.once('exit', done));
  try {
    const args = ['exec', 'playwright', 'test', ...SPECS, '--workers=1', '--reporter=list', `--output=test-results/${slug}`];
    const test = await run('pnpm', args, HERE, { BASE_URL: `http://127.0.0.1:${port}`, SLUG: slug });
    return test.ok ? null : `tests failed\n${test.output.slice(-6000)}`;
  } finally {
    server.kill();
    await stopped;
  }
}

if (!Number.isSafeInteger(jobs) || jobs < 1 || !slugs.length || new Set(slugs).size !== slugs.length) {
  console.error('Supply distinct form slugs and a positive integer job count.');
  process.exit(2);
}
for (const slug of slugs) {
  const manifest = join(HERE, '..', 'forms', slug, 'front-end-with-svelte', 'package.json');
  if (!/^[a-z0-9-]+$/.test(slug) || !existsSync(manifest) || !JSON.parse(readFileSync(manifest, 'utf8')).scripts?.build) {
    console.error('No buildable Svelte form: ' + slug);
    process.exit(2);
  }
}
const queue = [...slugs];
let completed = 0;
const total = queue.length;
const failed = [];
const started = Date.now();
await Promise.all(
  Array.from({ length: Math.min(jobs, total) }, async (_, lane) => {
    const port = 4173 + lane;
    if (!(await isFree(port))) {
      console.error(`error: port ${port} is in use; stop that server, then run this again`);
      process.exit(1);
    }
    while (queue.length) {
      const slug = queue.shift();
      const problem = await testForm(slug, port);
      completed++;
      if (problem) failed.push(slug);
      console.log(problem ? `FAIL ${slug}: ${problem}` : `ok   ${slug}`);
    }
  }),
);
const minutes = ((Date.now() - started) / 60000).toFixed(1);
console.log(`svelte sweep: ${completed - failed.length} of ${total} form(s) passed in ${minutes} min`);
if (failed.length || completed !== total) {
  console.error(`FAILED: ${failed.sort().join(' ')}`);
  process.exit(1);
}
