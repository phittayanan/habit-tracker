// Builds pdf/dist/FD_sec31_EN-010_P8.pdf from front.md (cover page first), part-a.md to part-e.md, references.md and appendix.md (Issue #209; copied from the Deliverable 2 build, docs/deliverable-2/pdf/build.mjs).
// Each Part (level-1 heading) starts a new page; the font is Times New Roman (body 11.5 pt, tables 9.5 pt, code 8.5 to 9 pt, as in D2).
// Page numbers: the contents lists every level-1 and level-2 heading as a link, and every
// {{page:id}} / {{pages:id}} placeholder becomes a link to that heading. Chromium writes each
// link target into the PDF as a named destination with its page, so the build renders the PDF,
// reads the page of every target, fills the numbers and renders again until the numbers no
// longer change. It fails if a referenced heading has no page or the numbers do not settle.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { trim } from './trim.mjs';

const here = dirname(fileURLToPath(import.meta.url));
// A line `<!-- include: docs/path.md -->` (or `docs/path.md#Section title` for one level-2 section) is
// replaced by that repository file, so the PDF holds the documents themselves and keeps one source.
// The file's own title is dropped, its headings move down two levels (they never start a Part or
// enter the contents), relative links become GitHub links and relative images resolve from here.
const repo = join(here, '..', '..', '..');
const github = 'https://github.com/phittayanan/habit-tracker/blob/staging/';
// Paths in the page and in links always use "/", also on Windows where relative() returns "\\".
const posix = path => path.split(sep).join('/');
function include(spec) {
  const [file, section] = spec.split('#');
  let text = trim(file, readFileSync(join(repo, file), 'utf8').replace(/\r\n/g, '\n'), repo);
  if (section) {
    const lines = text.split('\n');
    const start = lines.findIndex(l => l.replace(/^##\s+/, '') === section && /^## /.test(l));
    if (start < 0) throw new Error(`Section not found: ${spec}`);
    const end = lines.findIndex((l, i) => i > start && /^#{1,2} /.test(l));
    text = lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
  } else {
    text = text.replace(/^# .*\n/, '');
  }
  const dir = dirname(join(repo, file));
  let fence = false;
  return text.split('\n').map(line => {
    if (/^```/.test(line)) { fence = !fence; return line; }
    if (fence) return line;
    line = line.replace(/^(#{1,4}) /, (_, h) => '#'.repeat(h.length + 2) + ' ');
    line = line.replace(/(!?)\[([^\]]*)\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (_, bang, label, target) => {
      const [path, anchor] = target.split('#');
      const abs = join(dir, path);
      if (bang) return `![${label}](${posix(relative(here, abs))})`;
      return `[${label}](${github}${posix(relative(repo, abs))}${anchor ? '#' + anchor : ''})`;
    });
    return line;
  }).join('\n');
}
// Check: an included link or image path never keeps a Windows separator.
function assertPosix(text) {
  const bad = [...text.matchAll(/\]\(([^)]*\\[^)]*)\)/g)].map(m => m[1]);
  if (bad.length) throw new Error(`Backslash in a link or image path: ${bad.join(', ')}`);
  return text;
}
const source = ['front.md', 'part-a.md', 'part-b.md', 'part-c.md', 'part-d.md', 'part-e.md', 'references.md', 'appendix.md', 'appendix-tdd.md']
  .map(f => readFileSync(join(here, f), 'utf8')).join('\n\n').replace(/\r\n/g, '\n')
  .replace(/^<!-- include: (\S+?) -->$/gm, (_, spec) => assertPosix(include(spec.replace(/_/g, ' '))));
let filled = source;
const identity = process.env.FD_IDENTITY ? JSON.parse(readFileSync(process.env.FD_IDENTITY, 'utf8')) : null;
if (identity) for (const [name, id] of Object.entries(identity)) {
  const line = name + '<br>[student ID — fill privately]';
  if (!filled.includes(line)) throw new Error('No placeholder line for ' + name);
  filled = filled.replace(line, name + '<br>' + id);
}
if (!filled.includes('**Team (LEB2 group):**')) throw new Error('No team line in the project summary');
filled = filled.replace('**Team (LEB2 group):**', '**Section and lab group:** Section 31, group EN-010_P8\n\n**Team (LEB2 group):**');
// GitHub draws the two Mermaid blocks of the SDS; the PDF shows the same diagrams as SVG files (the D2 drawings until the
// final SDS needs new ones). A drawing is used only when the SDS is included; any other Mermaid block stops the build.
const drawings = [
  ['flowchart LR', '![Figure SDS-1. SDS 2.1, components.](../../deliverable-2/pdf/img/sds-components.svg)'],
  ['erDiagram', '![Figure SDS-2. SDS 3.1, entities and relationships (1: one; 0..1: none or one; 0..&#42;: any number; 1..&#42;: one or more).](../../deliverable-2/pdf/img/sds-entities.svg)'],
];
for (const [first, figure] of drawings) {
  const block = new RegExp('```mermaid\\n' + first + '\\n[\\s\\S]*?\\n```');
  if (!block.test(filled)) continue;
  filled = filled.replace(block, () => figure);
}
if (filled.includes('```mermaid')) throw new Error('A Mermaid block has no drawing');
// A screenshot with a cropped copy in img/crop (blank space at the bottom removed) is printed from that copy.
filled = filled.replace(/^(!\[[^\n]*\]\()([^)\n]*\/)?([^)\/\n]+\.png)\)$/gm, (line, head, dir, name) => existsSync(join(here, 'img', 'crop', name)) ? head + 'img/crop/' + name + ')' : line);
const out = join(here, 'dist');
const slug = t => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Split into Parts at level-1 headings outside code fences; give every level-1 and level-2 heading an id.
const parts = [];
const headings = [];
const ids = new Set();
let current = { id: 'front', lines: [] };
let fence = false;
for (const line of filled.split('\n')) {
  if (/^```/.test(line)) fence = !fence;
  const h = !fence && /^(#{1,6}) (.*?)(?: \{#([\w-]+)\})?$/.exec(line);
  if (!h || (h[1].length > 2 && !h[3])) { current.lines.push(line); continue; }
  const title = h[2].trim();
  const id = h[3] || slug(title);
  if (ids.has(id)) throw new Error(`Duplicate heading id: ${id}`);
  ids.add(id);
  const heading = `${h[1]} ${title} {#${id}}`;
  if (h[1].length <= 2) headings.push({ id, title, level: h[1].length });
  if (h[1].length === 1) { parts.push(current); current = { id, lines: [heading] }; }
  else current.lines.push(heading);
}
parts.push(current);

const marked = new Marked({ gfm: true });
marked.use({
  renderer: {
    heading({ tokens, depth }) {
      const raw = this.parser.parseInline(tokens);
      const m = /^(.*?) \{#([\w-]+)\}$/.exec(raw);
      return m ? `<h${depth} id="${m[2]}">${m[1]}</h${depth}>\n` : `<h${depth}>${raw}</h${depth}>\n`;
    },
  },
});

const css = `
@page { size: A4; margin: 15mm 13mm 17mm 13mm; }
body { font-family: "Times New Roman", Times, serif; font-size: 11.5pt; line-height: 1.28; color: #111; }
h1 { font-size: 18pt; margin: 0 0 8pt; }
h2 { font-size: 14pt; margin: 12pt 0 6pt; }
h3 { font-size: 12.5pt; margin: 10pt 0 5pt; }
h4, h5, h6 { font-size: 11.5pt; margin: 8pt 0 4pt; }
h1, h2, h3, h4, h5, h6 { break-after: avoid; }
table { border-collapse: collapse; width: 100%; margin: 5pt 0 8pt; font-size: 9.5pt; line-height: 1.2; }
th, td { border: 0.5pt solid #999; padding: 3pt 4pt; vertical-align: top; text-align: left; overflow-wrap: break-word; }
th { background: #eee; }
tr { break-inside: avoid; }
code { font-family: "Times New Roman", Times, serif; font-size: inherit; }
td code, th code { overflow-wrap: normal; }
pre { background: #f4f4f4; border: 0.5pt solid #ccc; padding: 5pt; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 9pt; line-height: 1.2; }
pre code { font-family: "Courier New", Courier, monospace; font-size: 8.5pt; }
td a, th a { overflow-wrap: anywhere; }
a.page { color: inherit; text-decoration: none; }
img { max-width: 100%; box-sizing: border-box; border: 1px solid #999; }
figure { margin: 8pt auto 12pt; break-inside: avoid; text-align: left; }
figure > img { display: block; width: auto; max-width: 100%; max-height: 104mm; margin: 0 auto; }
figure .imgs { text-align: center; }
p > img:only-child { display: block; margin: 0 auto; }
.board { margin: 8pt 0 14pt; }
.board .desk, .board .mob { break-inside: avoid; }
.board .mob { display: flex; gap: 4mm; align-items: flex-start; margin-top: 6pt; }
.board .mob img, .board .desk img { display: block; width: 100%; }
.board .desk img { width: auto; }
.board .caption { flex: 1; }
.board p.sub { margin: 0 0 2pt; font-style: italic; }
.pair { display: flex; justify-content: center; align-items: flex-start; gap: 3%; break-inside: avoid; margin: 8pt 0 12pt; }
.pair figure { width: 48%; margin: 0; }
figcaption { font-size: 10pt; margin-top: 3pt; }
.tdd table { table-layout: fixed; }
.nowrap-id td:first-child { white-space: nowrap; }
.tdd th:nth-child(1) { width: 15%; } .tdd th:nth-child(2) { width: 14%; } .tdd th:nth-child(3) { width: 15%; }
.tdd th:nth-child(4) { width: 12%; } .tdd th:nth-child(5) { width: 21%; } .tdd th:nth-child(6) { width: 23%; }
table.cap { width: auto; margin: 3pt 0 0; }
table.cap th, table.cap td { border: none; background: none; padding: 1pt 8pt 1pt 0; font-weight: normal; }
table.cap th { font-weight: bold; white-space: nowrap; }
.cover { text-align: center; padding-top: 18mm; break-after: page; }
.cover img.logo { border: none; width: 34mm; margin: 0 auto 10mm; display: block; }
.cover p { margin: 0 0 4pt; }
.cover .uni { font-size: 18pt; font-weight: bold; }
.cover .dept { font-size: 14pt; margin-bottom: 22mm; }
.cover h1.title { font-size: 24pt; margin: 0 0 6pt; }
.cover .subtitle { font-size: 15pt; }
.cover .by { font-size: 14pt; margin: 22mm 0 6pt; }
.cover table { width: auto; margin: 0 auto 22mm; font-size: 12pt; }
.cover th, .cover td { padding: 3pt 8pt; }
.cover .term { font-size: 14pt; }
.cover .student { font-size: 13pt; margin: 0 0 8pt; }
.cover .student + .term { margin-top: 18mm; }
.facts p { margin: 0 0 5pt; }
.refs ol { padding-left: 22pt; }
.refs li { margin: 0 0 4pt; }
.newpage { break-before: page; }
.part + .part { break-before: page; }
.toc a { color: inherit; text-decoration: none; }
.toc p { display: flex; align-items: baseline; margin: 0; font-size: 10.5pt; line-height: 1.32; }
.toc p.l1 { font-weight: bold; margin-top: 4pt; }
.toc p.l2 { padding-left: 14pt; }
.toc .dots { flex: 1; border-bottom: 1pt dotted #777; margin: 0 4pt 3pt; }
#navigation ~ table td:nth-child(2), #navigation ~ table th:nth-child(2) { white-space: nowrap; }
.id { white-space: nowrap; }
.keep { break-inside: avoid; }
.note { border: 1pt solid #888; padding: 6pt 8pt; margin: 0 0 12pt; }
blockquote { margin: 6pt 0; padding-left: 8pt; border-left: 2pt solid #bbb; color: #333; }
`;
const footer = '<div style="width:100%;font-family:Times New Roman,serif;font-size:12pt;text-align:center;color:#555"><span class="pageNumber"></span> / <span class="totalPages"></span></div>';

function partRange(id, pages, total) {
  const starts = headings.filter(h => h.level === 1).map(h => h.id);
  const i = starts.indexOf(id);
  const start = pages.get(id);
  const end = i + 1 < starts.length ? pages.get(starts[i + 1]) - 1 : total;
  return start === end ? String(start) : `${start}–${end}`;
}

function toc(pages) {
  // A list with a dotted line to the page number (phittayanan's choice, 2026-12-03: no table here).
  const rows = headings.map(h => {
    const n = pages ? pages.get(h.id) : '000';
    const title = marked.parseInline(h.title);
    return `<p class="l${h.level}"><a href="#${h.id}">${title}</a><span class="dots"></span><a href="#${h.id}">${n}</a></p>`;
  });
  return `<div class="toc">\n${rows.join('\n')}\n</div>`;
}

function partHtml(part, pages, total) {
  const md = part.lines.join('\n')
    // A line that is only an image becomes a figure with its alt text printed as the caption.
    .replace(/^!\[([^\]]+)\]\(([^)]+)\)$/gm, (_, cap, src) => `<figure><img src="${src}" alt="${cap.replace(/"/g, '&quot;')}"><figcaption>${marked.parseInline(cap)}</figcaption></figure>`)
    .replace('<!-- toc -->', () => toc(pages))
    .replace(/\{\{page:([\w-]+)\}\}/g, (_, id) => `<a class="page" href="#${id}">${pages ? pages.get(id) : '000'}</a>`)
    .replace(/\{\{pages:([\w-]+)\}\}/g, (_, id) => `<a class="page" href="#${id}">${pages ? partRange(id, pages, total) : '000–000'}</a>`);
  return marked.parse(md)
    // Keep IDs such as AC-01.1 or TC-47 on one line.
    .replace(/>([^<]+)</g, (_, text) => '>' + text.replace(/\b((?:AC|TC|FR|BR|NFR|OP|ADR|F|S|A|T|O)-[A-Z0-9]+(?:\.[0-9]+)*)/g, '<span class="id">$1</span>') + '<')
    // Let long codes and paths in code spans break only after "_" or "/".
    .replace(/<code>([^<]*)<\/code>/g, (_, c) => `<code>${c.replace(/([_/])/g, '$1<wbr>')}</code>`);
}

// Page of every named destination, from the PDF bytes Chromium writes.
function destinationPages(pdf) {
  const s = pdf.toString('latin1');
  const obj = n => {
    const m = new RegExp(`(?:^|\\s)${n} 0 obj\\s*([\\s\\S]*?)endobj`).exec(s);
    if (!m) throw new Error(`PDF object ${n} not found`);
    return m[1];
  };
  const order = [];
  const walk = n => {
    const d = obj(n);
    if (/\/Type\s*\/Pages\b/.test(d)) for (const k of /\/Kids\s*\[([^\]]*)\]/.exec(d)[1].matchAll(/(\d+) 0 R/g)) walk(k[1]);
    else order.push(n);
  };
  const root = /\/Root (\d+) 0 R/.exec(s)[1];
  walk(/\/Pages (\d+) 0 R/.exec(obj(root))[1]);
  const pages = new Map();
  const dests = /\/Dests (\d+) 0 R/.exec(s);
  if (dests) for (const m of obj(dests[1]).matchAll(/\/([\w#-]+)\s*\[(\d+) 0 R/g)) {
    pages.set(m[1].replace(/#([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), order.indexOf(m[2]) + 1);
  }
  return { pages, total: order.length };
}

mkdirSync(out, { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'fd-build-'));
const browser = await chromium.launch();
const page = await browser.newPage();
async function render(pages, total, path) {
  const file = join(work, 'page.html');
  const body = parts.map(p => `<div class="part">${partHtml(p, pages, total)}</div>`).join('\n');
  writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><base href="${pathToFileURL(here + '/').href}"><style>${css}</style></head><body>${body}</body></html>`);
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  await page.evaluate(() => Promise.all([...document.images].map(img => img.complete ? null : new Promise(r => { img.onload = img.onerror = r; }))));
  const broken = await page.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src')));
  if (broken.length) throw new Error(`Missing images: ${broken.join(', ')}`);
  await page.emulateMedia({ media: 'print' });
  const wide = await page.evaluate(() => [...document.querySelectorAll('table, pre, img')].filter(e => e.getBoundingClientRect().right > document.body.getBoundingClientRect().right + 1).map(e => e.textContent.slice(0, 60)));
  if (wide.length) throw new Error(`Wider than the page: ${wide.join(' | ')}`);
  return page.pdf({ path, format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: footer, margin: { top: '15mm', bottom: '17mm', left: '13mm', right: '13mm' } });
}

try {
  const pdfPath = join(out, 'FD_sec31_EN-010_P8.pdf');
  const referenced = new Set([...headings.map(h => h.id), ...[...source.matchAll(/\{\{pages?:([\w-]+)\}\}/g)].map(m => m[1])]);
  let pages = null;
  let total = 0;
  for (let round = 1; ; round++) {
    const found = destinationPages(await render(pages, total, pdfPath));
    const missing = [...referenced].filter(id => !found.pages.has(id));
    if (missing.length) throw new Error(`No page found for: ${missing.join(', ')}`);
    const same = pages && found.total === total && [...referenced].every(id => found.pages.get(id) === pages.get(id));
    pages = found.pages; total = found.total;
    if (same) break;
    if (round === 5) throw new Error('Page numbers did not settle after 5 renders.');
  }
  console.log(`${pdfPath}: ${total} pages`);
  for (const h of headings.filter(h => h.level === 1)) console.log(`  ${h.title}: pages ${partRange(h.id, pages, total)}`);
} finally {
  await browser.close();
  rmSync(work, { recursive: true, force: true });
}
