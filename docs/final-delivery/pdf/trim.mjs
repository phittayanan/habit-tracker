// Shortens included repository files for the PDF only; the files themselves are not changed (Issue #209, Issue #268, ADR 0116).
// Every cut must match, so a changed source stops the build instead of being cut wrongly (as in docs/deliverable-2/pdf/trim.mjs).
// Nothing a contract specifies is cut: identity, behaviour, rules, failures, permissions, UI, API, data, AC and the test
// specification (sections 1 to 10) stay whole. What is cut is process record: how and when a document was written and reviewed.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// The full files are linked at the submitted tag, the version the PDF describes.
const github = 'https://github.com/phittayanan/habit-tracker/blob/v3.1/';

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

// IDs that have their own row in the test specification (section 10) of a contract printed in this PDF.
function contractTests(repo) {
  const ids = new Set();
  for (const dir of ['docs/sprints/sprint-1', 'docs/sprints/sprint-2', 'docs/sprints/sprint-3']) {
    for (const f of readdirSync(join(repo, dir)).filter(f => /^F-.*\.md$/.test(f))) {
      for (const m of readFileSync(join(repo, dir, f), 'utf8').matchAll(/^\| (TC-\d+)[^|]*\|/gm)) ids.add(m[1]);
    }
  }
  return ids;
}

export function trim(file, text, repo) {
  const link = `[the file in the repository](${github}${file})`;
  // Contracts: sections 11 (Definition of done) to the end (open points, revision history, implementation evidence,
  // review notes) become one line. The team-wide Definition of done is in D.10.
  if (/^docs\/sprints\/sprint-[123]\/F-\d\d-/.test(file)) {
    const start = text.search(/^## 11\. Definition of done/m);
    if (start < 0) throw new Error(`${file}: section 11 not found`);
    text = text.slice(0, start) + `## 11 to the end. Definition of done, open points and revision history\n\nThe Definition of done is the team's, in D.10, page {{page:d-10}}. The open points, the decisions taken on them and the full revision history are in ${link}.\n`;
    text = text.replace(/\b(marked|listed|recorded) (as such )?in section 1[23]\b/g, "$1 in the contract's file");
  }
  if (file === 'docs/sprints/sprint-1/README.md') {
    const marks = ' The "pending" marks in the revision tables are the review state on the day of each row.';
    if (!text.includes(marks)) throw new Error(`${file}: pending-marks sentence not found`);
    text = text.replace(marks, '');
    for (const [from, to] of [
      [" later changes are in each contract's own revision history and in the rows below dated after 2026-11-08.", ' later changes are in the revision history of each contract file.'],
      [" is added to that file's revision history and to the table below.", " is added to that file's revision history."],
      ['Each contract also has its own definition of done (its section 11); this table applies', 'This table applies'],
    ]) {
      if (!text.includes(from)) throw new Error(`${file}: "${from.slice(0, 40)}" not found`);
      text = text.replace(from, to);
    }
    text = cutSection(text, '## Contract Revision History', '', file);
    text = cutSection(text, '## Implementation status', 'Every Sprint 1 feature is built and released; the state of each feature at `v3.1` is in A.1, page {{page:a-1}}.', file);
    text = cutSection(text, '## Open points', '', file);
    text = cutSection(text, '## Revision history of this overview', `The revision history of the contracts and of this overview is in ${link}.`, file);
  }
  if (file === 'docs/srs.md') {
    text = cutSection(text, '### 6.4 Questions for the TA (open)', '', file);
    text = cutSection(text, '## 7. Revision history', `## 7. Revision history\n\nIn ${link}; the approved changes since Deliverable 2 are in C.3, page {{page:c-3}}.`, file);
  }
  if (file === 'docs/features.md') {
    text = cutSection(text, '## Cross-cutting requirements', 'The non-functional requirements and the features they link to are in C.2, page {{page:c-2}}.', file);
    text = cutSection(text, '## Open points for the students', '', file);
  }
  if (file === 'docs/system-sds.md') {
    text = cutSection(text, '### 8.2 Open points and answers', `### 8.2 Open points and answers\n\nIn ${link}.`, file);
    text = cutSection(text, '## Revision history', `## Revision history\n\nIn ${link}.`, file);
  }
  if (file === 'docs/traceability.md') {
    // The paragraph under the FR map records the test state during Sprint 1; the results at v3.1 are in Part C.
    const para = /^Test IDs \(`TC-nn`\) map to the list below\.[^\n]*\n/m;
    if (!para.test(text)) throw new Error(`${file}: Sprint 1 test-state paragraph not found`);
    text = text.replace(para, 'Test IDs (`TC-nn`) map to the planned tests below. The results at `v3.1` are in Part C, page {{page:c-1}}.\n');
    // Planned tests: a test with its own row in a contract printed in Appendix D is not listed again.
    const have = contractTests(repo);
    const [head, rest] = text.split('\n## Planned tests\n');
    if (rest === undefined) throw new Error(`${file}: no Planned tests section`);
    const end = rest.search(/^## /m);
    let dropped = 0;
    const kept = rest.slice(0, end).split('\n').filter(line => {
      const id = /^\| (TC-\d+) \|/.exec(line)?.[1];
      const drop = id && have.has(id);
      if (drop) dropped++;
      return !drop;
    }).join('\n');
    if (!dropped) throw new Error('No planned test row was left out');
    text = `${head}\n## Planned tests\n\n${dropped} tests are specified, with level, input and expected result, in section 10 of their contract in Appendix D and are not listed again here.\n${kept}${rest.slice(end)}`;
  }
  return text;
}
