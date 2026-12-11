#!/usr/bin/env node
// Keeps the overnight loop going until it is really done.
// It re-starts a headless Claude Code run whenever one ends early (a crash, a context limit,
// a usage limit, a network drop), and each run resumes from loop-status.md.
// Usage, from the worktree root, after setup.mjs:
//   node <kit>/supervise.mjs --kit <kit> --prompt <filled run-loop prompt file> --mode auto --until 08:00
// --mode is the permission mode the student chose (auto is the safer default; the deny rules stay).
// Stops when loop-status.md starts with "LOOP: DONE", at --until, or after --max runs (default 40).
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const bin = arg('claude', 'claude'), kit = arg('kit'), promptFile = arg('prompt'), mode = arg('mode'), until = arg('until'), max = Number(arg('max', '40'));
if (!kit || !promptFile || !mode) { console.error('Need --kit, --prompt and --mode.'); process.exit(2); }
if (mode === 'bypassPermissions') { console.error('Refused: keep a mode that still applies the deny rules.'); process.exit(2); }

const log = m => { const line = `[${new Date().toLocaleString('sv-SE')}] ${m}`; console.log(line); appendFileSync('loop-supervise.log', line + '\n'); };
const done = () => existsSync('loop-status.md') && /^LOOP: DONE/m.test(readFileSync('loop-status.md', 'utf8'));
// --until: the next time the clock shows HH:MM after the start.
const deadline = (() => { if (!until) return null; const [h, m] = until.split(':').map(Number); const t = new Date(); t.setHours(h, m, 0, 0); if (t <= new Date()) t.setDate(t.getDate() + 1); return t; })();
const pastUntil = () => deadline !== null && new Date() >= deadline;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Keep a Mac awake while this runs (Windows: set "Sleep: Never" while plugged in, see README section 8).
if (process.platform === 'darwin') spawn('caffeinate', ['-dims', '-w', String(process.pid)], { stdio: 'ignore', detached: true }).unref();

const resume = `\n\nRESUME RULES: First read loop-status.md if it exists and continue from the first task that is not marked DONE or PARKED; never redo a DONE task. After each task, update loop-status.md at once. When the acceptance gate of section "Finish" passes, or every remaining item is PARKED after escalation, write "LOOP: DONE" as the first line of loop-status.md and stop.`;
const prompt = readFileSync(promptFile, 'utf8') + resume;

// Preflight: a run that cannot start at all (not signed in, CLI missing) stops the night at once.
const FATAL = /not logged in|please run \/login|invalid api key|command not found|ENOENT|not recognized as an internal/i;
const pre = spawnSync(bin, ['-p', '--model', 'sonnet', '--output-format', 'text'], { input: 'Reply with the single word READY.', encoding: 'utf8', shell: process.platform === 'win32' });
const preOut = `${pre.stdout || ''}${pre.stderr || ''}${pre.error ? pre.error.message : ''}`;
if (pre.status !== 0 || !/READY/.test(preOut)) { log(`Preflight failed, nothing started: ${preOut.trim().slice(0, 300)}. Sign in with "claude" in a terminal first (/login).`); process.exit(1); }
log('Preflight ok.');

for (let run = 1; run <= max; run++) {
  if (done()) { log('LOOP: DONE found. Finished.'); break; }
  if (pastUntil()) { log(`Reached --until ${until}. Stopping; see loop-status.md.`); break; }
  log(`Run ${run} starts.`);
  const r = spawnSync(bin, ['-p', '--model', 'sonnet', '--fallback-model', 'opus', '--permission-mode', mode, '--output-format', 'text'],
    { input: prompt, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 256 * 1024 * 1024 }); // prompt on stdin: safe on Windows cmd
  const tail = `${r.stdout || ''}${r.stderr || ''}`.trim().split(/\r?\n/).slice(-5).join(' | ');
  log(`Run ${run} ended, exit ${r.status}. Last lines: ${tail.slice(0, 400)}`);
  if (done()) { log('LOOP: DONE found. Finished.'); break; }
  if (FATAL.test(tail)) { log('Stopped: the run cannot start (sign-in or CLI). Fix it and start the supervisor again.'); process.exit(1); }
  // A usage limit: wait for the window to reset. Anything else: short pause, then resume.
  const limited = /usage limit|rate limit|limit reached|resets? at/i.test(tail);
  await sleep((limited ? 30 * 60e3 : 60e3) * Number(process.env.LOOP_SLEEP_SCALE || 1));
}
