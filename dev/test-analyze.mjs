import fs from 'node:fs';

const src = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const start = src.indexOf('const RULES = [');
const end = src.indexOf('function safeAnalyze');
const code = src.slice(start, end);
const MODES = ['standard', 'ptc', 'minimal', 'creative'];
const factory = new Function('MODES', code + '\nreturn { analyze, detectPaths };');
const { analyze, detectPaths } = factory(MODES);

const samples = [
  '把 data 目录下所有 CSV 去重后汇总成一张表',
  '这个报错是什么意思：TypeError: x is not a function',
  '帮我写一个带侧栏入口的天气插件',
  '重构 src/auth.ts 里的登录逻辑',
  '抓取这 20 个网页的标题和发布时间，整理成表格',
  '给设置页加深色主题开关',
  '写一段 5 分钟的口播稿',
  '你好',
  '解释一下 /docs/readme.md 里这段代码',
  '批量处理所有 .log 文件，统计每个文件的错误数量',
];

for (const text of samples) {
  const r = analyze(text);
  const top = r.order[0];
  console.log(`${String(r.confidence).padStart(3)}%  ${top.padEnd(9)} ${text}`);
}

console.log('paths:', detectPaths('打开 c:\\users\\me\\proj\\src\\auth.ts 和 /docs/readme.md 还有 ./utils.ts').join(' | '));
