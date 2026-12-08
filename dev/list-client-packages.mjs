/**
 * List the DSH client packages bundled inside the installed app.asar, so a
 * plugin can declare dsh.client.inject with real package ids instead of
 * guessing. Client packages live under dsh/node_modules/@deepseek-ai/.
 */
import fs from 'node:fs';

const asarPath = process.argv[2]
  ?? 'C:\\Users\\39663\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\app.asar';

const fd = fs.openSync(asarPath, 'r');
const head = Buffer.alloc(16);
fs.readSync(fd, head, 0, 16, 0);
const jsonSize = head.readUInt32LE(4);
const jsonBuffer = Buffer.alloc(jsonSize);
fs.readSync(fd, jsonBuffer, 0, jsonSize, 16);
fs.closeSync(fd);
const text = jsonBuffer.toString('utf8');
const header = JSON.parse(text.slice(0, text.lastIndexOf('}') + 1));

const ds = header.files?.dsh?.files?.node_modules?.files?.['@deepseek-ai']?.files;
if (!ds) {
  console.error('no @deepseek-ai packages found in ' + asarPath);
  process.exitCode = 1;
} else {
  const names = Object.keys(ds).filter((name) => name.startsWith('dsh-client')).sort();
  console.log(names.join('\n'));
}
