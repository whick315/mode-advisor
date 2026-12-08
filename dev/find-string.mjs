import fs from 'node:fs';
import path from 'node:path';

const roots = process.argv.slice(2);
const needle = '\u524d\u5f80\u5bf9\u8bdd'; // 前往对话
const exts = new Set(['.js', '.mjs', '.cjs', '.ts', '.json', '.html', '.css', '.map']);
let hits = 0;

function walk(dir, depth) {
  if (hits >= 25 || depth > 12) return;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full, depth + 1); continue; }
    if (!exts.has(path.extname(e.name).toLowerCase())) continue;
    let st; try { st = fs.statSync(full); } catch { continue; }
    if (st.size > 30 * 1024 * 1024) continue;
    let text; try { text = fs.readFileSync(full, 'utf8'); } catch { continue; }
    let i = text.indexOf(needle);
    if (i === -1) continue;
    while (i !== -1 && hits < 25) {
      hits++;
      const from = Math.max(0, i - 120);
      const snippet = text.slice(from, i + 160).replace(/\s+/g, ' ');
      console.log('--- ' + full + ' @' + i);
      console.log(snippet);
      i = text.indexOf(needle, i + 1);
    }
    if (hits >= 25) return;
  }
}

for (const r of roots) walk(r, 0);
console.log('hits=' + hits);
