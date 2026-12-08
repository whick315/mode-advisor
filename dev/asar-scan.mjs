import fs from 'node:fs';
import path from 'node:path';

const archive = process.argv[2];
const mode = process.argv[3] || 'list';
const needle = Buffer.from(process.argv[4] || '\u524d\u5f80\u5bf9\u8bdd', 'utf8');

const fd = fs.openSync(archive, 'r');
const head = Buffer.alloc(64);
fs.readSync(fd, head, 0, 64, null);
const jsonStart = head.indexOf('{"files"');
const jsonSize = head.readUInt32LE(4);
const headerBuf = Buffer.alloc(jsonSize);
fs.readSync(fd, headerBuf, 0, jsonSize, jsonStart);
const headerText = headerBuf.toString('utf8');
const header = JSON.parse(headerText.slice(0, headerText.lastIndexOf('}') + 1));
const base = jsonStart + jsonSize;

function walk(node, prefix, out) {
  for (const [name, value] of Object.entries(node.files || {})) {
    const p = prefix ? prefix + '/' + name : name;
    if (value.files) walk(value, p, out);
    else out.push({ path: p, size: value.size || 0, offset: value.offset, unpacked: !!value.unpacked });
  }
}

const all = [];
walk(header, '', all);

const textExt = new Set(['.js', '.mjs', '.cjs', '.html', '.css', '.json', '.ts', '.txt', '.yml', '.yaml', '.md']);

if (mode === 'list') {
  const depth = Number(process.argv[4] || 2);
  const seen = new Set();
  for (const f of all) {
    const parts = f.path.split('/');
    if (parts.length > depth) continue;
    seen.add(parts.slice(0, depth).join('/'));
  }
  console.log([...seen].sort().join('\n'));
  console.log('total files: ' + all.length);
} else {
  let hits = 0;
  const limit = Number(process.argv[5] || 30);
  for (const f of all) {
    if (hits >= limit) break;
    if (!textExt.has(path.extname(f.path).toLowerCase())) continue;
    if (f.offset == null) continue;
    if (f.size > 60 * 1024 * 1024 || f.size < 8) continue;
    const buf = Buffer.alloc(f.size);
    fs.readSync(fd, buf, 0, f.size, base + Number(f.offset));
    let i = buf.indexOf(needle);
    while (i !== -1 && hits < limit) {
      hits++;
      const from = Math.max(0, i - 240);
      const to = Math.min(buf.length, i + 280);
      console.log('--- ' + f.path + ' @' + i + ' size=' + f.size);
      console.log(buf.subarray(from, to).toString('utf8').replace(/\s+/g, ' '));
      i = buf.indexOf(needle, i + 1);
    }
  }
  console.log('hits=' + hits);
}
fs.closeSync(fd);
