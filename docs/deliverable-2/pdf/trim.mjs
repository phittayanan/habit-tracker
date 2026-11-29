// Shortens included repository files for the PDF only. The files themselves are not changed.
// Every cut must match, so a changed source stops the build instead of being cut wrongly.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const github = 'https://github.com/phittayanan/habit-tracker/';
const review = (pr, id) => `[PR #${pr}](${github}pull/${pr}#pullrequestreview-${id})`;
const P171 = review(171, '6088317635'), P167 = review(167, '6087285792'), P174 = review(174, '6089586014');

// Sections 12 and 13 of each contract become one line.
const history = {
  'F-05': `First draft 2026-11-27 (Issue #150), approved in ${P171}; focus rule added the same day, approved in ${review(179, '6090311224')}.`,
  'F-11': `First draft 2026-11-27 (Issue #151), approved in ${P167}; revised the same day for Issue #150 (${P171}) and Issue #155 (${review(180, '6090324352')}).`,
  'F-12': `First draft 2026-11-27 (Issue #151), approved in ${P167}; screen rules revised 27 to 28 Nov (Issue #156), approved in ${review(185, '6091551110')}.`,
  'F-13': `First draft 2026-11-27 (Issue #150), approved in ${P171}; unsaved-edit question added the same day (Issue #154), approved in ${review(184, '6091416154')}.`,
  'F-14': `First draft 2026-11-27 (Issue #150), approved in ${P171}; revised the same day (Issue #153), approved in ${review(176, '6089444730')}.`,
  'F-15': `First draft 2026-11-27 (Issue #151), approved in ${P167}; revised the same day (Issue #156), approved in ${review(185, '6091551110')}.`,
  'F-16': `First draft 2026-11-27 (Issue #157), revised in review and approved in ${P174}.`,
  'F-17': `First draft 2026-11-27 (Issue #157), approved in ${P174}; revised for the build (Issue #158), approved in ${review(183, '6096383972')}.`,
};

// Cuts from a heading line up to the next heading of the same or a higher level (or the end of the file).
function cutSection(text, heading, replacement, file) {
  const lines = text.split('\n');
  const start = lines.findIndex(l => l.startsWith(heading));
  if (start < 0) throw new Error(`${file}: no heading "${heading}"`);
  const level = heading.match(/^#+/)[0].length;
  const stop = new RegExp(`^#{1,${level}} `);
  let end = lines.findIndex((l, i) => i > start && stop.test(l));
  if (end < 0) end = lines.length;
  lines.splice(start, end - start, ...(replacement ? [replacement, ''] : []));
  return lines.join('\n');
}

// IDs that have their own row in the test specification of a contract printed in this PDF.
function contractTests(repo) {
  const ids = new Set();
  for (const dir of ['docs/sprints/sprint-2', 'docs/sprints/sprint-3']) {
    for (const f of readdirSync(join(repo, dir)).filter(f => /^F-.*\.md$/.test(f))) {
      for (const m of readFileSync(join(repo, dir, f), 'utf8').matchAll(/^\| (TC-\d+)[^|]*\|/gm)) ids.add(m[1]);
    }
  }
  return ids;
}

export function trim(file, text, repo) {
  const contract = /docs\/sprints\/sprint-[23]\/(F-\d\d)-/.exec(file)?.[1];
  if (contract) {
    if (!history[contract]) throw new Error(`No history line for ${contract}`);
    const start = text.search(/^## 12\. /m);
    if (start < 0 || !/^## 13\. Revision history/m.test(text)) throw new Error(`${file}: sections 12 and 13 not found`);
    text = text.slice(0, start) + `## 12 and 13. Open points and revision history\n\n${history[contract]} The open points and the full revision table are in [this contract's file](${github}blob/staging/${file}).\n`;
    text = text.replace(/marked (as such )?in section 12/g, "marked as such in the open points of the contract's file");
    if (contract === 'F-11') {
      const cut = text.replace(/^Prototype screenshots[^\n]*\n\n(\|[^\n]*\n)+/m, '');
      if (cut === text) throw new Error(`${file}: prototype screenshots not found`);
      text = cut;
    }
  }
  if (file === 'docs/traceability.md') {
    const have = contractTests(repo);
    const [head, rest] = text.split('\n## Planned tests\n');
    const end = rest.search(/^## /m);
    let dropped = 0;
    const kept = rest.slice(0, end).split('\n').filter(line => {
      const id = /^\| (TC-(\d+)) \|/.exec(line);
      const drop = id && Number(id[2]) >= 110 && have.has(id[1]);
      if (drop) dropped++;
      return !drop;
    }).join('\n');
    if (!dropped) throw new Error('No planned test row was left out');
    text = `${head}\n## Planned tests\n\n${dropped} tests from TC-110 on are specified, with level, input and expected result, in section 10 of the Sprint 2 and Sprint 3 contracts (B.5 and C.4) and are not listed again here.\n${kept}${rest.slice(end)}`;
  }
  if (file === 'docs/features.md') {
    text = cutSection(text, '## Cross-cutting requirements', 'The non-functional requirements and the features they link to are in the results matrix in D.1, page {{page:d-1}}.', file);
    text = cutSection(text, '## Open points for the students', '', file);
  }
  const record = /docs\/deliverable-2\/(v2\.[01])-release\.md/.exec(file)?.[1];
  if (record) {
    const before = record === 'v2.1'
      ? 'Before the merge: release CI passed, a database backup was taken (`before-v2.1-release`), the migration was read by phittayanan, and the running data was read for comparison.'
      : 'Before the merge: release CI passed, a database backup was taken (`before-v2.0-release`), the migrations were read by phittayanan, and the running data was read for comparison. The Windows CI job did not exist yet.';
    text = cutSection(text, '## 2. Before the merge', before, file);
    text = cutSection(text, '## 6. Test data', '', file);
    text = cutSection(text, '## 7. Evidence', `The steps before the merge, the test data left and the evidence notes are in the [full record](${github}blob/staging/${file}). Screenshots and data readings are kept outside Git.`, file);
    if (record === 'v2.1') {
      const start = text.search(/^### Sprint 1 journey on the candidate/m);
      const count = text.indexOf('**Count:**', start);
      if (start < 0 || count < 0) throw new Error(`${file}: Sprint 1 journey table not found`);
      text = text.slice(0, start) + '### Sprint 1 journey on the candidate (J-1 to J-7)\n\nThe seven steps with actual results are in section A.2, page {{page:a-2}}.\n\n' + text.slice(count);
    }
  }
  if (file === 'docs/deliverable-2/readiness-and-plan.md') {
    const start = text.search(/^\*\*Owners, reviewers and the order\*\*/m);
    if (start < 0) throw new Error(`${file}: plan table not found`);
    const rest = text.slice(start).split('\n');
    const firstRow = rest.findIndex(l => l.startsWith('| Work |'));
    if (firstRow < 0) throw new Error(`${file}: plan table not found`);
    let end = firstRow;
    while (end < rest.length && rest[end].startsWith('|')) end++;
    rest.splice(firstRow, end - firstRow, 'The dated table with owner, reviewer, dependencies and next action is in C.3, page {{page:c-3}}.');
    text = text.slice(0, start) + rest.join('\n');
  }
  return text;
}
