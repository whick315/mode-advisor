/**
 * mode-advisor — Client half.
 *
 * Judges which DeepSeek Harness mode (Standard / PTC / Minimal / Create) a task fits,
 * entirely in the browser: a sidebar entry plus main panel, and a live hint under the
 * composer that reads the current draft. No model call, no upload.
 */

window.__ModuleLoader__.load({
  id: 'mode-advisor',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'mode-advisor';
    const MODES = ['standard', 'ptc', 'minimal', 'creative'];

    // ---------------------------------------------------------------------
    // Copy
    // ---------------------------------------------------------------------

    const ZH = {
      'meta.title': '模式顾问',
      'meta.description': '开始对话前判断任务适合标准、PTC、极简还是创造模式。',
      'sidebar.label': '模式顾问',
      'panel.eyebrow': '模式顾问 · 本地判断',
      'panel.title': '先判断，再开始',
      'panel.subtitle': '输入你准备交给 DSH 的任务，这里会即时给出四类模式的匹配度和理由。判断只在浏览器里完成，不会把任务内容发送出去。',
      'input.label': '任务描述',
      'input.placeholder': '例如：把 data 目录下所有 CSV 去重后汇总成一张表，导出到 reports/summary.xlsx',
      'input.hint': '⌘ / Ctrl + Enter 复制判断结论',
      'input.count': '{n} 字',
      'action.clear': '清空',
      'action.adopt': '带入最近草稿',
      'action.copy': '复制结论',
      'action.copied': '已复制',
      'action.copyFailed': '复制失败，请手动选择文字',
      'action.openChat': '前往对话',
      'empty.title': '试试这几类任务',
      'empty.subtitle': '点一个例子，立刻看到判断结果',
      'example.1': '把 data 目录下所有 CSV 去重后汇总成一张表',
      'example.2': '解释一下这个报错：TypeError: x is undefined',
      'example.3': '给 DSH 写一个带侧栏入口的天气插件',
      'example.4': '把 src/utils.ts 里重复的函数合并，并补测试',
      'result.recommended': '推荐模式',
      'result.confidence': '置信度',
      'result.reasonTitle': '判断依据',
      'result.rankTitle': '四种模式匹配度',
      'result.switchTitle': '怎么切换',
      'result.switchBody': '点击输入框上方的模式按钮，选择「{name}」，再发送任务。',
      'copy.heading': '模式顾问建议使用「{name}」（置信度 {pct}%）。',
      'copy.reason': '理由：',
      'copy.switch': '切换：点击输入框上方的模式按钮，选择「{name}」。',
      'copy.task': '任务：',
      'note.standard': '这个判断比较接近。如果任务里出现“所有文件、汇总、去重”这类批量线索，改用 PTC 模式会更省事。',
      'note.ptc': '如果最后只是单点修改，用标准模式就够了，不必批量整理。',
      'note.minimal': '如果还要读写文件或改代码，标准模式更稳妥。',
      'note.creative': '如果只是想改普通代码而不是改造 DSH 本身，标准模式更直接。',
      'note.title': '补充',
      'dock.hint': '建议 {name} · {pct}%',
      'dock.title': '模式顾问：{reason}',
      'dock.aria': '模式顾问建议 {name}，置信度 {pct}%。点击查看判断理由。',
      'cheat.title': '四种模式速查',
      'cheat.signals': '典型信号',
      'footer.note': '判断依据是模式定义和常见任务特征，只是建议；最终以你的选择和实际效果为准。',
      'mode.standard.name': '标准模式',
      'mode.standard.tagline': '处理代码、文件和资料',
      'mode.standard.guide': '按需使用检索、编辑和终端工具，一步一步把任务做完。',
      'mode.standard.signals': '写代码、改文件、查资料、跑命令',
      'mode.ptc.name': 'PTC 模式',
      'mode.ptc.tagline': '批量调用工具，整理结果',
      'mode.ptc.guide': '包含标准模式的能力，更适合批量调用工具，并对结果筛选、整理、去重、统计或汇总。',
      'mode.ptc.signals': '所有文件、批量、逐项、汇总、去重、对比',
      'mode.minimal.name': '极简模式',
      'mode.minimal.tagline': '终端 + 图片读取，轻量对比',
      'mode.minimal.guide': '只用终端和图片读取工具，支持上下文压缩，适合测试和对比基础表现。',
      'mode.minimal.signals': '一句话问答、解释、翻译、小段文字',
      'mode.creative.name': '创造模式',
      'mode.creative.tagline': '用对话改造 DSH 本身',
      'mode.creative.guide': '编写插件、添加功能或界面，也能组合工具和提示词创建自己的模式。',
      'mode.creative.signals': '插件、界面、主题、技能、自定义模式',
      'reason.bulk': '出现批量线索：{hits} 处',
      'reason.aggregate': '涉及汇总、整理或对比：{hits} 处',
      'reason.perItem': '需要逐项处理：{hits} 处',
      'reason.manyTools': '需要多轮调用工具：{hits} 处',
      'reason.creative': '要写插件或扩展：{hits} 处',
      'reason.ui': '涉及界面或主题：{hits} 处',
      'reason.custom': '要定制流程或模式：{hits} 处',
      'reason.build': '是“做一个新东西”的请求：{hits} 处',
      'reason.code': '涉及改代码、调试或部署：{hits} 处',
      'reason.tech': '提到代码或技术名词：{hits} 处',
      'reason.question': '是问答、解释或翻译类请求',
      'reason.chat': '偏想法、建议或头脑风暴',
      'reason.writeShort': '只是小段文字产出',
    'reason.writing': '需要成稿的文字产出',
      'reason.files': '提到 {n} 个文件或路径',
      'reason.lists': '任务列了 {n} 条清单',
      'reason.long': '描述较长（{n} 字），步骤可能多',
      'reason.short': '描述很短（{n} 字）',
      'reason.codefence': '贴了代码块',
      'reason.urls': '有 {n} 个链接要读',
      'reason.default': '没有明显特征，按通用流程处理',
    };

    const EN = {
      'meta.title': 'Mode advisor',
      'meta.description': 'Judge whether a task fits Standard, PTC, Minimal, or Create mode before you send it.',
      'sidebar.label': 'Mode advisor',
      'panel.eyebrow': 'MODE ADVISOR · LOCAL JUDGEMENT',
      'panel.title': 'Judge first, then start',
      'panel.subtitle': 'Paste the task you are about to hand to DSH and get an instant fit score for all four modes, with reasons. The judgement runs in the browser only; nothing is uploaded.',
      'input.label': 'Task',
      'input.placeholder': 'e.g. Dedupe every CSV under data/ and summarize them into reports/summary.xlsx',
      'input.hint': 'Cmd / Ctrl + Enter copies the conclusion',
      'input.count': '{n} chars',
      'action.clear': 'Clear',
      'action.adopt': 'Use latest draft',
      'action.copy': 'Copy conclusion',
      'action.copied': 'Copied',
      'action.copyFailed': 'Copy failed; select the text manually',
      'action.openChat': 'Go to conversation',
      'empty.title': 'Try one of these',
      'empty.subtitle': 'Pick an example to see a judgement',
      'example.1': 'Dedupe every CSV under data/ and roll them into one table',
      'example.2': 'Explain this error: TypeError: x is undefined',
      'example.3': 'Write a DSH plugin with a sidebar entry for weather',
      'example.4': 'Merge the duplicate helpers in src/utils.ts and add tests',
      'result.recommended': 'RECOMMENDED',
      'result.confidence': 'confidence',
      'result.reasonTitle': 'Why',
      'result.rankTitle': 'Fit across the four modes',
      'result.switchTitle': 'How to switch',
      'result.switchBody': 'Click the mode button above the composer, pick “{name}”, then send the task.',
      'copy.heading': 'Mode advisor suggests “{name}” (confidence {pct}%).',
      'copy.reason': 'Why:',
      'copy.switch': 'Switch: click the mode button above the composer and pick “{name}”.',
      'copy.task': 'Task:',
      'note.standard': 'This one is close. If the task actually involves all files, aggregation, or deduplication, PTC mode will be less work.',
      'note.ptc': 'If it turns out to be a single edit, Standard mode is enough; no need to batch.',
      'note.minimal': 'If files must be read or code changed, Standard mode is safer.',
      'note.creative': 'If you only need ordinary code changes rather than modifying DSH itself, Standard mode is more direct.',
      'note.title': 'Note',
      'dock.hint': 'Suggests {name} · {pct}%',
      'dock.title': 'Mode advisor: {reason}',
      'dock.aria': 'Mode advisor suggests {name} with {pct}% confidence. Click for reasons.',
      'cheat.title': 'Mode cheat sheet',
      'cheat.signals': 'Typical signals',
      'footer.note': 'Rules are derived from the mode definitions and common task shapes. This is only a suggestion; your choice and the actual run decide.',
      'mode.standard.name': 'Standard',
      'mode.standard.tagline': 'Code, files, and research',
      'mode.standard.guide': 'Uses search, editing, and terminal tools as needed, step by step.',
      'mode.standard.signals': 'write code, edit files, research, run commands',
      'mode.ptc.name': 'PTC',
      'mode.ptc.tagline': 'Batched tool calls, curated results',
      'mode.ptc.guide': 'Adds batched tool use to Standard, plus filtering, tidying, deduplication, statistics, and summaries.',
      'mode.ptc.signals': 'all files, batch, per item, aggregate, dedupe, compare',
      'mode.minimal.name': 'Minimal',
      'mode.minimal.tagline': 'Terminal plus image reading, lean',
      'mode.minimal.guide': 'Only terminal and image-reading tools, with context compression; for testing and comparing baseline behavior.',
      'mode.minimal.signals': 'one-line Q&A, explain, translate, short text',
      'mode.creative.name': 'Create',
      'mode.creative.tagline': 'Customize DSH itself',
      'mode.creative.guide': 'Write plugins, add features or UI, and compose tools and prompts into your own mode.',
      'mode.creative.signals': 'plugin, UI, theme, skill, custom mode',
      'reason.bulk': 'Bulk signals: {hits}',
      'reason.aggregate': 'Aggregation or comparison: {hits}',
      'reason.perItem': 'Per-item processing: {hits}',
      'reason.manyTools': 'Several tool rounds: {hits}',
      'reason.creative': 'Plugin or extension work: {hits}',
      'reason.ui': 'UI or theme work: {hits}',
      'reason.custom': 'Custom flow or mode: {hits}',
      'reason.build': 'Looks like building something new: {hits}',
      'reason.code': 'Code edits, debugging, or deploy: {hits}',
      'reason.tech': 'Technical terms: {hits}',
      'reason.question': 'A question, explanation, or translation request',
      'reason.chat': 'Loose ideas, advice, or brainstorming',
      'reason.writeShort': 'A small piece of writing',
    'reason.writing': 'Needs a drafted piece of writing',
      'reason.files': '{n} file or path reference(s)',
      'reason.lists': 'A {n}-item checklist',
      'reason.long': 'Long description ({n} chars); likely several steps',
      'reason.short': 'Very short description ({n} chars)',
      'reason.codefence': 'Contains a code block',
      'reason.urls': '{n} links to read',
      'reason.default': 'No clear signal; follow the general flow',
    };

    // ---------------------------------------------------------------------
    // Judgement: local heuristics over task text
    // ---------------------------------------------------------------------

    const RULES = [
      {
        key: 'reason.bulk',
        modes: { ptc: 0.24 },
        cap: 3,
        re: /批量|整批|全量|所有(?:文件|目录|页面|记录|链接|行|表|邮件)|全部(?:文件|目录|记录|页面)|所有\s*(?:CSV|JSON|Excel|XML|PDF|图片|照片|截图|视频|音频|邮件|链接|网页|页面|文件|目录|记录|表格|日志|Markdown)|所有\s*\.\w+|多个文件|多个目录|逐个处理|逐一处理|遍历|batch|bulk|all files|every file/gi,
      },
      {
        key: 'reason.aggregate',
        modes: { ptc: 0.24, standard: 0.04 },
        cap: 3,
        re: /汇总|统计|合计|总数|报表|去重|去除重复|清洗|整理|归档|合并|归类|分类|对比|比较|筛选|抽取|归纳|总结成|导出|summarize|aggregate|dedupe|deduplicate|statistics|report|export/gi,
      },
      {
        key: 'reason.perItem',
        modes: { ptc: 0.18 },
        cap: 3,
        re: /每个|逐条|逐行|逐页|逐项|每一项|爬取|爬虫|采集|抓取|抓出来|提取出来|批量下载|crawl|scrape|for each|each item/gi,
      },
      {
        key: 'reason.manyTools',
        modes: { ptc: 0.16 },
        cap: 2,
        re: /调用工具|多个工具|批量读取|批量修改|批量处理|工具链|流水线|pipeline|tool calls/gi,
      },
      {
        key: 'reason.creative',
        modes: { creative: 0.3, standard: 0.03 },
        cap: 2,
        re: /插件|扩展|plugin|extension/gi,
      },
      {
        key: 'reason.ui',
        modes: { creative: 0.2, standard: 0.03 },
        cap: 3,
        re: /界面|页面|面板|侧栏|侧边栏|侧栏入口|按钮|组件|图标|主题|皮肤|动画|可视化|仪表盘|弹窗|图表|开关|设置页|样式|布局|widget|dashboard|\bui\b|\btheme\b|\bpanel\b|sidebar|\bicon\b/gi,
      },
      {
        key: 'reason.custom',
        modes: { creative: 0.16 },
        cap: 2,
        re: /自定义|定制|新功能|技能|工作流|提示词|自己的模式|\bskill\b|workflow|preset|custom mode/gi,
      },
      {
        key: 'reason.build',
        modes: { creative: 0.16 },
        cap: 2,
        re: /(?:写|做|开发|创建|搭建|实现|添加|加)一个|build (?:a|an)|create (?:a|an)|make (?:a|an)/gi,
      },
      {
        key: 'reason.code',
        modes: { standard: 0.18 },
        cap: 3,
        re: /重构|修复|修改|改成|调整|优化|性能|测试|单测|用例|部署|发布|调试|排查|执行|运行|写个脚本|写脚本|refactor|fix|debug|deploy|migrate/gi,
      },
      {
        key: 'reason.tech',
        modes: { standard: 0.08 },
        cap: 3,
        re: /代码|源码|函数|模块|接口|文件|目录|脚本|命令行|终端|\bgit\b|commit|merge|\bcode\b|function|script|terminal|\bapi\b|\bbuild\b/gi,
      },
      {
        key: 'reason.question',
        modes: { minimal: 0.26 },
        cap: 1,
        re: /是什么|为什么|怎么办|怎么|如何|能否|可以吗|什么意思|解释一下|解释|翻译|总结一下|简单说|区别|推荐一下|\bwhat is\b|\bhow do\b|\bwhy\b|explain|translate|difference/gi,
      },
      {
        key: 'reason.chat',
        modes: { minimal: 0.16 },
        cap: 2,
        re: /聊聊|随便聊|想法|建议|灵感|头脑风暴|brainstorm|\bidea\b/gi,
      },
      {
        key: 'reason.writeShort',
        modes: { minimal: 0.12 },
        cap: 2,
        re: /写一段|写一句|起个名字|取个名字|写个文案|润色|改写|shorten|rewrite/gi,
      },
      {
        key: 'reason.writing',
        modes: { standard: 0.22, minimal: 0.05 },
        cap: 2,
        re: /口播|讲稿|发言稿|演讲稿|逐字稿|宣传稿|稿件|提纲|撰写|写作|改写稿|draft|wording|speech|manuscript/gi,
      },
    ];

    const PATH_RE = /(?:[A-Za-z]:\\[^\s"'<>|]+|\/[\w.\-]{2,}(?:\/[\w.\-]+)*|[\w\-]+\.(?:ts|tsx|js|jsx|mjs|cjs|json|md|txt|py|go|rs|java|kt|c|h|cpp|cs|rb|php|sh|ps1|bat|sql|yml|yaml|toml|ini|cfg|css|scss|html|xml|csv|tsv|xlsx|xls|docx|pdf|png|jpe?g|svg|zip|mp4|log))/g;

    function clamp01(value) {
      return value < 0 ? 0 : value > 1 ? 1 : value;
    }

    function detectPaths(text) {
      const found = new Set();
      const matched = text.match(PATH_RE) || [];
      matched.forEach((value) => {
        const clean = value.replace(/[.,;:!?。，；：！？]+$/, '');
        if (clean.length >= 4) found.add(clean.toLowerCase());
      });
      return Array.from(found);
    }

    function analyze(raw) {
      const text = String(raw || '').replace(/\r\n?/g, '\n').slice(0, 4000);
      const trimmed = text.trim();
      if (!trimmed) return null;
      const len = trimmed.length;

      const scores = { standard: 0.22, ptc: 0.04, minimal: 0.04, creative: 0.02 };
      const evidence = { standard: [], ptc: [], minimal: [], creative: [] };
      const hitKeys = new Set();
      const hitCounts = {};

      const bump = (mode, amount, reason) => {
        scores[mode] = clamp01(scores[mode] + amount);
        if (reason) evidence[mode].push({ key: reason.key, params: reason.params || {}, w: amount });
      };

      for (const rule of RULES) {
        const matched = trimmed.match(rule.re);
        if (!matched || matched.length === 0) continue;
        const hits = Math.min(matched.length, rule.cap || 2);
        hitKeys.add(rule.key);
        hitCounts[rule.key] = hits;
        const factor = 1 + (hits - 1) * 0.35;
        const reason = { key: rule.key, params: { hits } };
        Object.keys(rule.modes).forEach((mode) => bump(mode, rule.modes[mode] * factor, reason));
      }

      const hasWorkSignal =
        hitKeys.has('reason.code') ||
        hitKeys.has('reason.bulk') ||
        hitKeys.has('reason.aggregate') ||
        hitKeys.has('reason.perItem') ||
        hitKeys.has('reason.build');

      if (len < 14 && !hitKeys.has('reason.creative')) {
        bump('minimal', hasWorkSignal ? 0.04 : 0.2, { key: 'reason.short', params: { n: len } });
      }
      if (len < 6 && !hasWorkSignal) bump('minimal', 0.24, { key: 'reason.short', params: { n: len } });
      if (len > 200) bump('ptc', 0.08, { key: 'reason.long', params: { n: len } });

      if ((trimmed.match(/```/g) || []).length >= 1) {
        bump('standard', 0.1, { key: 'reason.codefence', params: {} });
      }

      const listLines = (trimmed.match(/^\s*(?:[-*+]|\d+[.)])\s+\S/gm) || []).length;
      if (listLines >= 2) {
        bump('ptc', 0.05 * Math.min(listLines, 3), { key: 'reason.lists', params: { n: listLines } });
      }

      const paths = detectPaths(trimmed);
      if (paths.length >= 1) {
        bump('standard', 0.05 * Math.min(paths.length, 3), { key: 'reason.files', params: { n: paths.length } });
        if (paths.length >= 2) bump('ptc', 0.04, { key: 'reason.files', params: { n: paths.length } });
      }

      const urls = (trimmed.match(/https?:\/\/\S+/g) || []).length;
      if (urls >= 2) bump('ptc', 0.08, { key: 'reason.urls', params: { n: urls } });

      const hasBulk = hitKeys.has('reason.bulk');
      const hasAgg = hitKeys.has('reason.aggregate');
      const hasEach = hitKeys.has('reason.perItem');
      const aggHits = hitCounts['reason.aggregate'] || 0;
      if (hasAgg && hasEach) bump('ptc', 0.12, { key: 'reason.aggregate', params: { hits: 2 } });
      if (hasBulk && hasAgg) bump('ptc', 0.08, { key: 'reason.bulk', params: { hits: 2 } });
      if (aggHits >= 2) bump('ptc', 0.08, { key: 'reason.aggregate', params: { hits: aggHits } });
      if (hitKeys.has('reason.question') && !hitKeys.has('reason.code')) {
        bump('minimal', 0.1, { key: 'reason.question', params: {} });
      }

      MODES.forEach((mode) => {
        scores[mode] = clamp01(scores[mode]);
      });

      const order = MODES.slice().sort((a, b) => scores[b] - scores[a] || MODES.indexOf(a) - MODES.indexOf(b));
      const top = order[0];
      const second = order[1];
      const margin = Math.max(0, scores[top] - scores[second]);

      let confidence = 0.5 + Math.min(0.4, margin * 1.9) + (scores[top] > 0.62 ? 0.04 : 0);
      if (len < 12) confidence = Math.min(confidence, 0.55);
      if (len < 6) confidence = Math.min(confidence, 0.5);
      confidence = Math.max(40, Math.round(clamp01(confidence) * 100));

      const total = MODES.reduce((sum, mode) => sum + scores[mode], 0) || 1;
      const share = {};
      MODES.forEach((mode) => {
        share[mode] = Math.max(1, Math.round((scores[mode] / total) * 100));
      });

      const seen = new Set();
      const reasons = [];
      evidence[top]
        .slice()
        .sort((a, b) => b.w - a.w)
        .forEach((item) => {
          if (seen.has(item.key)) return;
          seen.add(item.key);
          reasons.push({ key: item.key, params: item.params });
        });
      if (reasons.length === 0) reasons.push({ key: 'reason.default', params: {} });

      const note = margin < 0.18 || (top === 'minimal' && len > 120) ? { key: 'note.' + top } : null;

      return {
        mode: top,
        order,
        share,
        scores,
        margin,
        confidence,
        reasons: reasons.slice(0, 3),
        note,
        task: trimmed,
        chars: len,
      };
    }

    function safeAnalyze(raw) {
      try {
        return analyze(raw);
      } catch (error) {
        try {
          console.error('[mode-advisor] judgement failed', error);
        } catch (ignored) {}
        return null;
      }
    }

    // ---------------------------------------------------------------------
    // Shared "latest composer draft" channel between the dock and the panel
    // ---------------------------------------------------------------------

    const draftBus = {
      text: '',
      listeners: new Set(),
      publish(next) {
        const value = typeof next === 'string' ? next : '';
        if (value === this.text) return;
        this.text = value;
        this.listeners.forEach((listener) => {
          try {
            listener();
          } catch (ignored) {}
        });
      },
      subscribe(listener) {
        this.listeners.add(listener);
        return () => {
          this.listeners.delete(listener);
        };
      },
    };

    function readDraft(state) {
      return state && typeof state.draft === 'string' ? state.draft : '';
    }

    function useNoDraft() {
      return '';
    }

    // ---------------------------------------------------------------------
    // Primitives
    // ---------------------------------------------------------------------

    function CompassIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 20;
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          'aria-hidden': true,
          style: { display: 'block' },
        },
        h('circle', { cx: 12, cy: 12, r: 8.4, stroke: 'currentColor', strokeWidth: 1.6, opacity: 0.55 }),
        h('path', { d: 'M15.4 8.6 13.4 13.4 8.6 15.4 10.6 10.6z', fill: 'currentColor' }),
      );
    }

    function ModeGlyph(props) {
      const size = props.size || 16;
      const mode = props.mode;
      let body;
      if (mode === 'ptc') {
        body = h(
          'g',
          { fill: 'currentColor' },
          h('rect', { x: 4, y: 4, width: 6.4, height: 6.4, rx: 1.4 }),
          h('rect', { x: 13.6, y: 4, width: 6.4, height: 6.4, rx: 1.4 }),
          h('rect', { x: 4, y: 13.6, width: 6.4, height: 6.4, rx: 1.4 }),
          h('rect', { x: 13.6, y: 13.6, width: 6.4, height: 6.4, rx: 1.4, opacity: 0.55 }),
        );
      } else if (mode === 'minimal') {
        body = h('circle', { cx: 12, cy: 12, r: 3.6, fill: 'currentColor', opacity: 0.9 });
      } else if (mode === 'creative') {
        body = h('path', {
          d: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
          fill: 'currentColor',
        });
      } else {
        body = h('path', {
          d: 'M4 8h16M4 12h16M4 16h10',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
        });
      }
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, style: { display: 'block' } }, body);
    }

    function Btn(props) {
      const [hover, setHover] = React.useState(false);
      const [focus, setFocus] = React.useState(false);
      const disabled = !!props.disabled;
      const variant = props.variant || 'secondary';
      let style = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontFamily: 'inherit',
        fontSize: '0.8125rem',
        lineHeight: 1.2,
        padding: '7px 12px',
        borderRadius: 9,
        border: '1px solid var(--dsw-alias-border-l1)',
        background: 'var(--dsw-alias-bg-layer-2)',
        color: 'var(--dsw-alias-label-primary)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'background .12s ease, border-color .12s ease, color .12s ease',
      };
      if (variant === 'primary') {
        style = {
          ...style,
          background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent)',
          borderColor: 'var(--dsw-alias-brand-primary)',
          color: 'var(--dsw-alias-brand-primary)',
          fontWeight: 600,
        };
      }
      if (variant === 'ghost') {
        style = { ...style, background: 'transparent', borderColor: 'transparent', color: 'var(--dsw-alias-label-secondary)' };
      }
      if (hover && !disabled) {
        style =
          variant === 'ghost'
            ? {
                ...style,
                color: 'var(--dsw-alias-label-primary)',
                background: 'color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent)',
              }
            : { ...style, borderColor: 'var(--dsw-alias-border-l2)' };
      }
      if (focus) style = { ...style, outline: '2px solid var(--dsw-alias-brand-primary)', outlineOffset: 2 };
      return h(
        'button',
        {
          type: 'button',
          disabled,
          onClick: props.onClick,
          title: props.title,
          'aria-label': props.ariaLabel,
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
          onFocus: () => setFocus(true),
          onBlur: () => setFocus(false),
          style,
        },
        props.children,
      );
    }

    function Chip(props) {
      const [hover, setHover] = React.useState(false);
      const [focus, setFocus] = React.useState(false);
      let style = {
        fontFamily: 'inherit',
        fontSize: '0.79rem',
        lineHeight: 1.45,
        padding: '7px 12px',
        borderRadius: 999,
        border: '1px solid var(--dsw-alias-border-l1)',
        background: 'transparent',
        color: 'var(--dsw-alias-label-secondary)',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'border-color .12s ease, color .12s ease, background .12s ease',
      };
      if (hover) {
        style = {
          ...style,
          borderColor: 'var(--dsw-alias-border-l2)',
          color: 'var(--dsw-alias-label-primary)',
          background: 'color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)',
        };
      }
      if (focus) style = { ...style, outline: '2px solid var(--dsw-alias-brand-primary)', outlineOffset: 2 };
      return h(
        'button',
        {
          type: 'button',
          onClick: props.onClick,
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
          onFocus: () => setFocus(true),
          onBlur: () => setFocus(false),
          style,
        },
        props.children,
      );
    }

    function ConfidenceRing(props) {
      const pct = props.pct;
      const degrees = Math.max(0, Math.min(100, pct)) * 3.6;
      return h(
        'div',
        { style: { position: 'relative', width: 76, height: 76, flex: '0 0 auto' } },
        h('div', {
          'aria-hidden': true,
          style: {
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background:
              'conic-gradient(var(--dsw-alias-brand-primary) ' +
              degrees +
              'deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent) 0deg)',
          },
        }),
        h(
          'div',
          {
            style: {
              position: 'absolute',
              inset: 6,
              borderRadius: '50%',
              background: 'var(--dsw-alias-bg-layer-1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            },
          },
          h('span', { style: { fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.05 } }, pct + '%'),
          h('span', { style: { fontSize: '0.62rem', color: 'var(--dsw-alias-label-secondary)' } }, props.label),
        ),
      );
    }

    function useLatestDraft() {
      const [value, setValue] = React.useState(draftBus.text);
      React.useEffect(() => {
        setValue(draftBus.text);
        return draftBus.subscribe(() => setValue(draftBus.text));
      }, []);
      return value;
    }

    function buildConclusion(result, tr) {
      const name = tr('mode.' + result.mode + '.name');
      const lines = [tr('copy.heading', { name, pct: result.confidence }), ''];
      lines.push(tr('copy.reason'));
      result.reasons.forEach((reason) => lines.push('· ' + tr(reason.key, reason.params)));
      lines.push('');
      lines.push(tr('copy.switch', { name }));
      lines.push('');
      lines.push(tr('copy.task'));
      lines.push(result.task);
      return lines.join('\n');
    }

    // ---------------------------------------------------------------------
    // Main panel
    // ---------------------------------------------------------------------

    const eyebrowStyle = {
      fontSize: '0.68rem',
      fontWeight: 600,
      letterSpacing: '0.09em',
      color: 'var(--dsw-alias-label-secondary)',
    };
    const sectionTitleStyle = {
      margin: '22px 0 0',
      fontSize: '0.78rem',
      fontWeight: 600,
      letterSpacing: '0.02em',
      color: 'var(--dsw-alias-label-secondary)',
      textTransform: 'uppercase',
    };

    function AdvisorPanel(props) {
      const tr = props.tr;
      const [text, setText] = React.useState(draftBus.text || '');
      const [focused, setFocused] = React.useState(false);
      const [copyState, setCopyState] = React.useState('idle');
      const dirty = React.useRef(false);
      const timer = React.useRef(null);
      const latestDraft = useLatestDraft();

      React.useEffect(() => {
        if (!dirty.current) setText(latestDraft);
      }, [latestDraft]);

      React.useEffect(
        () => () => {
          if (timer.current) clearTimeout(timer.current);
        },
        [],
      );

      const result = React.useMemo(() => safeAnalyze(text), [text]);

      const setTask = (next, isDirty) => {
        dirty.current = !!isDirty;
        setText(next);
      };

      const copyConclusion = () => {
        if (!result) return;
        const body = buildConclusion(result, tr);
        const settle = (ok) => {
          setCopyState(ok ? 'ok' : 'fail');
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopyState('idle'), 2400);
        };
        const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
        if (clipboard && typeof clipboard.writeText === 'function') {
          clipboard.writeText(body).then(
            () => settle(true),
            () => settle(false),
          );
        } else {
          settle(false);
        }
      };

      const onKeyDown = (event) => {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          copyConclusion();
        }
      };

      const copyFeedback =
        copyState === 'idle'
          ? null
          : h(
              'span',
              {
                role: 'status',
                style: {
                  fontSize: '0.75rem',
                  color:
                    copyState === 'ok'
                      ? 'var(--dsw-alias-state-success-primary)'
                      : 'var(--dsw-alias-state-error-primary)',
                },
              },
              tr(copyState === 'ok' ? 'action.copied' : 'action.copyFailed'),
            );

      const header = h(
        'header',
        { style: { display: 'flex', alignItems: 'flex-start', gap: 14 } },
        h(
          'span',
          {
            'aria-hidden': true,
            style: {
              flex: '0 0 auto',
              width: 40,
              height: 40,
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent)',
              color: 'var(--dsw-alias-brand-primary)',
            },
          },
          h(CompassIcon, { size: 22 }),
        ),
        h(
          'div',
          { style: { minWidth: 0 } },
          h('div', { style: eyebrowStyle }, tr('panel.eyebrow')),
          h('h1', { style: { margin: '3px 0 0', fontSize: '1.375rem', fontWeight: 650, lineHeight: 1.25, letterSpacing: '-0.01em' } }, tr('panel.title')),
          h(
            'p',
            {
              style: {
                margin: '8px 0 0',
                fontSize: '0.875rem',
                lineHeight: 1.65,
                color: 'var(--dsw-alias-label-secondary)',
                maxWidth: '62ch',
              },
            },
            tr('panel.subtitle'),
          ),
        ),
      );

      const composer = h(
        'section',
        {
          style: {
            marginTop: 22,
            background: 'var(--dsw-alias-bg-layer-1)',
            border: '1px solid ' + (focused ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-border-l1)'),
            borderRadius: 16,
            padding: '14px 16px 12px',
            transition: 'border-color .15s ease',
          },
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 } },
          h('span', { style: { fontSize: '0.75rem', fontWeight: 600, color: 'var(--dsw-alias-label-secondary)' } }, tr('input.label')),
          h(
            'span',
            { style: { fontSize: '0.72rem', color: 'var(--dsw-alias-label-secondary)', fontVariantNumeric: 'tabular-nums' } },
            tr('input.count', { n: Array.from(text).length }),
          ),
        ),
        h('textarea', {
          value: text,
          rows: 4,
          spellCheck: false,
          placeholder: tr('input.placeholder'),
          'aria-label': tr('input.label'),
          onChange: (event) => setTask(event.target.value, true),
          onKeyDown,
          onFocus: () => setFocused(true),
          onBlur: () => setFocused(false),
          style: {
            display: 'block',
            width: '100%',
            boxSizing: 'border-box',
            minHeight: 92,
            marginTop: 8,
            padding: 0,
            border: 'none',
            outline: 'none',
            resize: 'vertical',
            background: 'transparent',
            color: 'var(--dsw-alias-label-primary)',
            fontFamily: 'inherit',
            fontSize: '0.9375rem',
            lineHeight: 1.65,
          },
        }),
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginTop: 8,
              paddingTop: 10,
              borderTop: '1px solid var(--dsw-alias-border-l1)',
            },
          },
          h('span', { style: { fontSize: '0.72rem', color: 'var(--dsw-alias-label-secondary)' } }, tr('input.hint')),
          h(
            'div',
            { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
            h(Btn, { variant: 'ghost', onClick: () => setTask('', false), disabled: text.length === 0 }, tr('action.clear')),
            h(Btn, { variant: 'ghost', onClick: () => setTask(latestDraft, false), disabled: latestDraft.length === 0 }, tr('action.adopt')),
          ),
        ),
      );

      const examples = [1, 2, 3, 4];
      const emptyBlock = h(
        'section',
        {
          style: {
            marginTop: 18,
            border: '1px dashed var(--dsw-alias-border-l1)',
            borderRadius: 16,
            padding: '16px 16px 14px',
          },
        },
        h('div', { style: { fontSize: '0.9375rem', fontWeight: 600 } }, tr('empty.title')),
        h('div', { style: { marginTop: 2, fontSize: '0.8125rem', color: 'var(--dsw-alias-label-secondary)' } }, tr('empty.subtitle')),
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 } },
          examples.map((index) =>
            h(Chip, { key: index, onClick: () => setTask(tr('example.' + index), true) }, tr('example.' + index)),
          ),
        ),
      );

      const resultBlock = result
        ? h(
            'section',
            {
              style: {
                marginTop: 18,
                background: 'var(--dsw-alias-bg-layer-1)',
                border: '1px solid var(--dsw-alias-border-l1)',
                borderRadius: 16,
                padding: '18px 18px 16px',
              },
            },
            h(
              'div',
              { style: { display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' } },
              h(
                'div',
                { style: { flex: '1 1 320px', minWidth: 200 } },
                h('div', { style: eyebrowStyle }, tr('result.recommended')),
                h(
                  'div',
                  { style: { display: 'flex', alignItems: 'center', gap: 9, marginTop: 5, flexWrap: 'wrap' } },
                  h(
                    'span',
                    {
                      'aria-hidden': true,
                      style: { color: 'var(--dsw-alias-brand-primary)', display: 'inline-flex' },
                    },
                    h(ModeGlyph, { mode: result.mode, size: 20 }),
                  ),
                  h(
                    'span',
                    { role: 'status', 'aria-live': 'polite', style: { fontSize: '1.3rem', fontWeight: 650, lineHeight: 1.2 } },
                    tr('mode.' + result.mode + '.name'),
                  ),
                ),
                h(
                  'p',
                  {
                    style: {
                      margin: '8px 0 0',
                      fontSize: '0.875rem',
                      lineHeight: 1.65,
                      color: 'var(--dsw-alias-label-secondary)',
                    },
                  },
                  tr('mode.' + result.mode + '.tagline') + '。' + tr('mode.' + result.mode + '.guide'),
                ),
                h('div', { style: { ...sectionTitleStyle, marginTop: 16 } }, tr('result.reasonTitle')),
                h(
                  'ul',
                  { style: { listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'grid', gap: 6 } },
                  result.reasons.map((reason) =>
                    h(
                      'li',
                      {
                        key: reason.key,
                        style: {
                          display: 'flex',
                          gap: 8,
                          fontSize: '0.8125rem',
                          lineHeight: 1.55,
                          color: 'var(--dsw-alias-label-secondary)',
                        },
                      },
                      h('span', { 'aria-hidden': true, style: { color: 'var(--dsw-alias-brand-primary)' } }, '•'),
                      h('span', null, tr(reason.key, reason.params)),
                    ),
                  ),
                ),
                result.note
                  ? h(
                      'p',
                      {
                        style: {
                          margin: '12px 0 0',
                          padding: '8px 10px',
                          borderRadius: 9,
                          background: 'color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent)',
                          fontSize: '0.79rem',
                          lineHeight: 1.55,
                          color: 'var(--dsw-alias-label-secondary)',
                        },
                      },
                      h('span', { style: { fontWeight: 600, marginRight: 6 } }, tr('note.title')),
                      tr(result.note.key),
                    )
                  : null,
              ),
              h(ConfidenceRing, { pct: result.confidence, label: tr('result.confidence') }),
            ),
            h('h2', { style: sectionTitleStyle }, tr('result.rankTitle')),
            h(
              'div',
              { style: { display: 'grid', gap: 8, marginTop: 10 } },
              result.order.map((mode) =>
                h(
                  'div',
                  { key: mode, style: { display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8125rem' } },
                  h(
                    'span',
                    {
                      style: {
                        width: 86,
                        flex: '0 0 86px',
                        color: mode === result.mode ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
                        fontWeight: mode === result.mode ? 600 : 400,
                      },
                    },
                    tr('mode.' + mode + '.name'),
                  ),
                  h(
                    'span',
                    {
                      'aria-hidden': true,
                      style: {
                        position: 'relative',
                        flex: 1,
                        height: 6,
                        borderRadius: 999,
                        overflow: 'hidden',
                        background: 'var(--dsw-alias-bg-layer-2)',
                      },
                    },
                    h('span', {
                      style: {
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: Math.max(2, result.share[mode]) + '%',
                        borderRadius: 999,
                        background:
                          mode === result.mode
                            ? 'var(--dsw-alias-brand-primary)'
                            : 'color-mix(in srgb, var(--dsw-alias-label-secondary) 40%, transparent)',
                      },
                    }),
                  ),
                  h(
                    'span',
                    {
                      style: {
                        width: 38,
                        textAlign: 'right',
                        color: 'var(--dsw-alias-label-secondary)',
                        fontVariantNumeric: 'tabular-nums',
                      },
                    },
                    result.share[mode] + '%',
                  ),
                ),
              ),
            ),
            h(
              'div',
              { style: { marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--dsw-alias-border-l1)' } },
              h('h2', { style: { ...sectionTitleStyle, marginTop: 0 } }, tr('result.switchTitle')),
              h(
                'p',
                { style: { margin: '6px 0 0', fontSize: '0.8125rem', lineHeight: 1.65, color: 'var(--dsw-alias-label-secondary)' } },
                tr('result.switchBody', { name: tr('mode.' + result.mode + '.name') }),
              ),
              h(
                'div',
                { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 12 } },
                h(Btn, { variant: 'primary', onClick: copyConclusion }, tr('action.copy')),
                h(Btn, { variant: 'secondary', onClick: props.onOpenChat }, tr('action.openChat')),
                copyFeedback,
              ),
            ),
          )
        : emptyBlock;

      const cheat = h(
        'section',
        null,
        h('h2', { style: sectionTitleStyle }, tr('cheat.title')),
        h(
          'div',
          {
            style: {
              display: 'grid',
              gap: 10,
              gridTemplateColumns: 'repeat(auto-fit, minmax(212px, 1fr))',
              marginTop: 10,
            },
          },
          MODES.map((mode) =>
            h(
              'div',
              {
                key: mode,
                style: {
                  border: '1px solid var(--dsw-alias-border-l1)',
                  borderRadius: 12,
                  padding: '12px 13px',
                  background: 'var(--dsw-alias-bg-layer-1)',
                },
              },
              h(
                'div',
                { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                h(
                  'span',
                  {
                    'aria-hidden': true,
                    style: {
                      width: 22,
                      height: 22,
                      borderRadius: 7,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent)',
                      color: 'var(--dsw-alias-brand-primary)',
                    },
                  },
                  h(ModeGlyph, { mode, size: 13 }),
                ),
                h('span', { style: { fontSize: '0.85rem', fontWeight: 600 } }, tr('mode.' + mode + '.name')),
              ),
              h(
                'p',
                { style: { margin: '6px 0 0', fontSize: '0.78rem', lineHeight: 1.5, color: 'var(--dsw-alias-label-secondary)' } },
                tr('mode.' + mode + '.tagline'),
              ),
              h(
                'p',
                { style: { margin: '7px 0 0', fontSize: '0.72rem', lineHeight: 1.5, color: 'var(--dsw-alias-label-secondary)', opacity: 0.92 } },
                tr('cheat.signals') + '：' + tr('mode.' + mode + '.signals'),
              ),
            ),
          ),
        ),
      );

      const footer = h(
        'p',
        {
          style: {
            margin: '24px 0 0',
            fontSize: '0.73rem',
            lineHeight: 1.6,
            color: 'var(--dsw-alias-label-secondary)',
            maxWidth: '78ch',
          },
        },
        tr('footer.note'),
      );

      return h(
        'div',
        {
          style: {
            height: '100%',
            overflowY: 'auto',
            color: 'var(--dsw-alias-label-primary)',
            fontFamily: 'inherit',
          },
        },
        h(
          'div',
          {
            style: {
              maxWidth: 900,
              margin: '0 auto',
              boxSizing: 'border-box',
              padding: 'clamp(18px, 3.4vw, 32px) clamp(16px, 3.4vw, 32px) 44px',
            },
          },
          header,
          composer,
          resultBlock,
          cheat,
          footer,
        ),
      );
    }

    // ---------------------------------------------------------------------
    // Composer dock hint
    // ---------------------------------------------------------------------

    function AdvisorDock(props) {
      const tr = props.tr;
      const useDraft = typeof props.useInput === 'function' ? props.useInput : useNoDraft;
      const draft = useDraft(readDraft);
      React.useEffect(() => {
        draftBus.publish(draft);
      }, [draft]);

      const trimmed = (draft || '').trim();
      const result = React.useMemo(() => (trimmed.length >= 4 ? safeAnalyze(trimmed) : null), [trimmed]);
      const [hover, setHover] = React.useState(false);

      if (!result) return null;

      const name = tr('mode.' + result.mode + '.name');
      const reason = result.reasons.length > 0 ? tr(result.reasons[0].key, result.reasons[0].params) : '';
      const active = hover;

      return h(
        'div',
        { style: { display: 'flex', justifyContent: 'flex-start', paddingTop: 2 } },
        h(
          'button',
          {
            type: 'button',
            onClick: props.onOpen,
            title: tr('dock.title', { reason }),
            'aria-label': tr('dock.aria', { name, pct: result.confidence }),
            onMouseEnter: () => setHover(true),
            onMouseLeave: () => setHover(false),
            onFocus: () => setHover(true),
            onBlur: () => setHover(false),
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'inherit',
              fontSize: '0.75rem',
              lineHeight: 1.35,
              padding: '3px 10px',
              borderRadius: 999,
              cursor: 'pointer',
              border: '1px solid ' + (active ? 'var(--dsw-alias-border-l2)' : 'var(--dsw-alias-border-l1)'),
              background: active ? 'color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)' : 'transparent',
              color: active ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
              transition: 'border-color .12s ease, background .12s ease, color .12s ease',
            },
          },
          h(CompassIcon, { size: 13 }),
          h('span', null, tr('dock.hint', { name, pct: result.confidence })),
          h('span', { 'aria-hidden': true, style: { opacity: 0.55, fontSize: '0.7rem' } }, '›'),
        ),
      );
    }

    function PanelIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 20;
      return h(CompassIcon, { size });
    }

    // ---------------------------------------------------------------------
    // Plugin
    // ---------------------------------------------------------------------

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        const registerDictionaries = () => {
          try {
            return ctx.locale.register(NS, { zh: ZH, en: EN });
          } catch (error) {
            try {
              console.error('[mode-advisor] dictionary registration failed', error);
            } catch (ignored) {}
            return () => {};
          }
        };

        const keepDisposable = (factory, label) => {
          try {
            if (typeof ctx.effect === 'function') {
              ctx.effect(factory, label);
              return;
            }
          } catch (error) {
            try {
              console.error('[mode-advisor] effect registration failed', error);
            } catch (ignored) {}
          }
          factory();
        };

        keepDisposable(registerDictionaries, 'mode-advisor: dictionaries');

        const tr = ctx.locale.bind(NS);

        const openPanel = (panelId) => {
          let layout;
          try {
            if (typeof ctx.get === 'function') layout = ctx.get('layout');
          } catch (ignored) {}
          if (!layout) layout = ctx.layout;
          if (!layout && ctx.root && typeof ctx.root.get === 'function') {
            try {
              layout = ctx.root.get('layout');
            } catch (ignored) {}
          }
          if (!layout || typeof layout.selectPanel !== 'function') {
            try {
              console.error('[mode-advisor] layout service unavailable; cannot select panel', panelId);
            } catch (ignored) {}
            return;
          }
          if (panelId === 'conversation') {
            try {
              layout.selectPanel(null);
              return;
            } catch (ignored) {}
          }
          try {
            layout.selectPanel(panelId);
          } catch (error) {
            try {
              console.error('[mode-advisor] navigation failed', error);
            } catch (ignored) {}
          }
        };

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: 'mode-advisor',
              order: 8,
              locale: NS,
              label: () => tr('sidebar.label'),
            },
            PanelIcon,
          ),
        );

        ctx.slots.inject('main', () =>
          ctx.slots.register(
            { name: 'main', key: 'mode-advisor', locale: NS },
            () => h(AdvisorPanel, { tr, onOpenChat: () => openPanel('conversation') }),
          ),
        );

        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            { name: 'conversation.composer.dock', id: 'mode-advisor-hint', order: 4, locale: NS },
            (slotProps) => h(AdvisorDock, { ...slotProps, tr, onOpen: () => openPanel('mode-advisor') }),
          ),
        );
      },
    };
  },
});
