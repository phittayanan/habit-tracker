#!/usr/bin/env node
// Token saver: run tests and print only the counts and the failures.
// Usage (from the worktree root):
//   node <kit>/t.mjs server test/streak.test.js
//   node <kit>/t.mjs client test/goals.spec.js --project=375px
//   node <kit>/t.mjs all            (both suites; for the last round only)
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

// This worktree's own port and output folder (written by setup.mjs, ADR 0098).
const env = { ...process.env };
if (existsSync('.loop.env')) for (const l of readFileSync('.loop.env', 'utf8').split(/\r?\n/)) { const m = l.match(/^(\w+)=(.*)$/); if (m) env[m[1]] = m[2]; }

const [where = 'all', ...rest] = process.argv.slice(2);
const runs = where === 'all'
  ? [['server', ['test']], ['client', ['test']]]
  : [[where, rest.length ? (where === 'server' ? ['exec', '--', 'node', '--env-file-if-exists=.env', '--test', '--test-concurrency=1', ...rest] : ['exec', '--', 'playwright', 'test', ...rest]) : ['test']]];

let failed = false;
for (const [dir, args] of runs) {
  const r = spawnSync('npm', args, { cwd: dir, env, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
  const out = `${r.stdout || ''}\n${r.stderr || ''}`.split(/\r?\n/);
  const keep = [];
  for (let i = 0; i < out.length; i++) {
    const l = out[i];
    // counts (node:test and Playwright summaries)
    if (/^\s*[ℹ#] (tests|pass|fail|skipped|cancelled) \d+/.test(l) || /^\s*\d+ (passed|failed|skipped|flaky)\b/.test(l)) keep.push(l.trim());
    // a failure: its name and the next lines of the error
    else if (/^\s*(not ok|✘|✖|\d+\) \[)/.test(l) || /Error:|expected|Expected|Received/.test(l)) keep.push(...out.slice(i, i + 6).map(x => x.trimEnd()));
  }
  const uniq = [...new Set(keep)].slice(0, 80);
  console.log(`== ${dir} (exit ${r.status})`);
  console.log(uniq.join('\n') || '(no summary lines found; rerun the npm command to see full output)');
  if (r.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
