#!/usr/bin/env node
// One-time setup of the loop worktree on this machine (macOS, Linux or Windows with Node 20+ and git).
// Usage, from the main checkout of the repo:
//   node <kit>/setup.mjs --branch feat/<N>-v32-ui-base --from origin/staging --port 33132 --db habit_v32_a_test
//   node <kit>/setup.mjs --branch feat/<M>-v32-ui-goals --from origin/feat/<N>-v32-ui-base --port 33150 --db habit_v32_b_test
// It creates the worktree, a local branch, and server/.env with its own TEST_DATABASE_URL.
// It never pushes, never touches main or staging, and never reads or prints passwords.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const arg = k => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined; };
const branch = arg('branch'), from = arg('from') || 'origin/staging', port = arg('port'), db = arg('db');
if (!branch || !port || !db) { console.error('Need --branch, --port and --db.'); process.exit(2); }
if (!/^(feat|fix|docs|chore)\/\d+-[a-z0-9-]+$/.test(branch)) { console.error('Branch must be feat|fix|docs|chore/<issue>-<slug> (CLAUDE.md).'); process.exit(2); }
if (['main', 'staging'].includes(branch)) process.exit(2);

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const root = git('rev-parse', '--show-toplevel');
const wt = path.join(root, '.claude', 'worktrees', branch.split('/')[1]);

git('fetch', 'origin');
if (!existsSync(wt)) git('worktree', 'add', '-b', branch, wt, from);
console.log(`worktree: ${wt} (branch ${branch} from ${from})`);

// server/.env: copy the main checkout's, replace only TEST_DATABASE_URL's database name,
// and drop the SEED_*_PASSWORD lines: with them TC-44 and TC-45 fail (CR-17), so the gate could not pass.
const mainEnv = path.join(root, 'server', '.env');
const wtEnv = path.join(wt, 'server', '.env');
if (!existsSync(wtEnv)) {
  if (!existsSync(mainEnv)) { console.error('No server/.env in the main checkout: make one from server/.env.example first.'); process.exit(1); }
  const text = readFileSync(mainEnv, 'utf8').split(/\r?\n/).filter(l => !/^\s*SEED_(MANAGER|PARTICIPANT)_PASSWORD=/.test(l)).join('\n').replace(/^(TEST_DATABASE_URL=.*\/)[^/?\s]+/m, `$1${db}`);
  if (!/^TEST_DATABASE_URL=/m.test(text)) { console.error('server/.env has no TEST_DATABASE_URL line.'); process.exit(1); }
  writeFileSync(wtEnv, text);
}
// Keep the loop's own files out of git (local exclude, never committed).
const exclude = path.join(git('rev-parse', '--git-common-dir'), 'info', 'exclude');
const ex = existsSync(exclude) ? readFileSync(exclude, 'utf8') : '';
if (!ex.includes('.loop.env')) writeFileSync(exclude, ex + '\n.loop.env\n.playwright-out/\nloop-status.md\nloop-supervise.log\nloop.lock\nloop-prompt.md\n');
// Loop variables for this worktree (ADR 0098): read by the brief, not secret.
writeFileSync(path.join(wt, '.loop.env'), `TEST_SERVER_PORT=${port}\nPLAYWRIGHT_OUTPUT_DIR=${path.join(wt, '.playwright-out')}\n`);
console.log(`server/.env: TEST_DATABASE_URL -> ${db}, seed password lines left out; .loop.env: port ${port}`);
console.log('Next: create the database once (createdb ' + db + ' or your Postgres tool), then in the worktree:');
console.log('  cd server && npm ci && npx prisma migrate deploy   (with DATABASE_URL set to the test database for this command)');
console.log('  cd ../client && npm ci && npx playwright install chromium');
