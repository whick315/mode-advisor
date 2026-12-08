/**
 * Regression test for the panel's "Go to conversation" action.
 *
 * The bug: the plugin never injected the `layout` client service, so
 * `ctx.layout.selectPanel(...)` threw a TypeError inside the click handler and
 * the catch swallowed it — the button looked dead.
 *
 * This test loads client.js through the same stub runtime as test-plugin.mjs,
 * then exercises the real click handler with (a) a layout service reachable
 * only through ctx.get('layout'), (b) a layout service reachable only through
 * ctx.layout, and (c) no layout service at all.
 */
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');

const reactStub = {
  createElement: (type, props, ...children) => ({ type, props, children }),
  useState: (initial) => [typeof initial === 'function' ? initial() : initial, () => {}],
  useEffect: (fn) => {
    fn();
    return undefined;
  },
  useMemo: (fn) => fn(),
  useRef: (initial) => ({ current: initial }),
};

globalThis.window = { __ModuleLoader__: { load() {} } };
const requireStub = (id) => {
  if (id === 'react') return reactStub;
  throw new Error('unexpected require: ' + id);
};
const source = src.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');

function buildPlugin() {
  const records = [];
  globalThis.window.__ModuleLoader__.load = (record) => records.push(record);
  new Function('window', 'require', source)(globalThis.window, requireStub);
  return records[0].factory(requireStub);
}

function makeCtx({ withGet = true, withLayout = true, layoutOnGet = true } = {}) {
  const calls = [];
  const layout = { selectPanel(id) { calls.push(id); } };
  const dictionaries = {};
  const registrations = [];
  const ctx = {
    effect(fn) { return fn(); },
    locale: {
      register(namespace, dicts) { dictionaries[namespace] = dicts; return () => {}; },
      bind(namespace) {
        return (key, params) => {
          const dict = dictionaries[namespace] && dictionaries[namespace].zh;
          const text = (dict && dict[key]) || key;
          return String(text).replace(/\{(\w+)\}/g, (_, name) => (params && name in params ? String(params[name]) : '{' + name + '}'));
        };
      },
    },
    slots: {
      inject(ownerKey, callback) { registrations.push({ owner: ownerKey, dispose: callback() }); return () => {}; },
      register(options, component) { registrations.push({ slot: options.name, options, component }); return () => {}; },
    },
  };
  if (withLayout) {
    if (layoutOnGet && withGet) {
      ctx.get = (name) => (name === 'layout' ? layout : undefined);
    } else {
      ctx.layout = layout;
    }
  }
  return { ctx, calls, registrations };
}

function findElement(node, predicate, seen = new Set()) {
  if (!node || typeof node !== 'object' || seen.has(node)) return null;
  seen.add(node);
  if (predicate(node)) return node;
  const children = Array.isArray(node.children) ? node.children : [];
  for (const child of children) {
    const hit = findElement(child, predicate, seen);
    if (hit) return hit;
  }
  return null;
}

const results = [];
const check = (name, fn) => {
  try {
    fn();
    results.push('PASS ' + name);
  } catch (error) {
    results.push('FAIL ' + name + ' :: ' + error.message);
  }
};

// (a) layout reachable only via ctx.get — the production wiring.
check('ctx.get("layout") -> selectPanel(null) on go-to-conversation', () => {
  const plugin = buildPlugin();
  const { ctx, calls, registrations } = makeCtx({ layoutOnGet: true });
  plugin.apply(ctx);
  const main = registrations.find((item) => item.slot === 'main');
  const host = main.component();
  if (typeof host.props.onOpenChat !== 'function') throw new Error('panel has no onOpenChat prop');
  host.props.onOpenChat();
  if (calls.length !== 1 || calls[0] !== null) throw new Error('expected selectPanel(null), got ' + JSON.stringify(calls));
});

// (b) layout reachable only via ctx.layout (older/direct wiring).
check('ctx.layout -> selectPanel(null)', () => {
  const plugin = buildPlugin();
  const { ctx, calls, registrations } = makeCtx({ withGet: false, layoutOnGet: false });
  plugin.apply(ctx);
  const host = registrations.find((item) => item.slot === 'main').component();
  host.props.onOpenChat();
  if (calls.length !== 1 || calls[0] !== null) throw new Error('expected selectPanel(null), got ' + JSON.stringify(calls));
});

// (c) no layout service: must not throw.
check('missing layout service does not throw', () => {
  const plugin = buildPlugin();
  const { ctx, registrations } = makeCtx({ withLayout: false });
  plugin.apply(ctx);
  const host = registrations.find((item) => item.slot === 'main').component();
  host.props.onOpenChat();
});

// (d) the rendered actions row binds that same handler onto the 前往对话 button.
// The stub runtime has no renderer, so the empty-draft panel cannot reach the
// result block; assert the JSX wiring in source instead.
check('go-to-conversation button is wired to props.onOpenChat', () => {
  const pattern = /h\(Btn,\s*\{\s*variant:\s*'secondary',\s*onClick:\s*props\.onOpenChat\s*\},\s*tr\('action\.openChat'\)\)/;
  if (!pattern.test(src)) throw new Error('actions row no longer binds props.onOpenChat to action.openChat');
  const panelCall = /h\(AdvisorPanel,\s*\{\s*tr,\s*onOpenChat:\s*\(\)\s*=>\s*openPanel\('conversation'\)\s*\}\)/;
  if (!panelCall.test(src)) throw new Error('main panel registration no longer passes an openChat handler');
});

// (e) dock panel switch still targets the plugin panel key.
check('dock onOpen selects the mode-advisor panel', () => {
  const plugin = buildPlugin();
  const { ctx, calls, registrations } = makeCtx();
  plugin.apply(ctx);
  const dock = registrations.find((item) => item.slot === 'conversation.composer.dock');
  const host = dock.component({
    useInput: (selector) => selector({ draft: '把 data 目录下所有 CSV 去重后汇总成一张表' }),
  });
  const tree = host.type(host.props);
  if (!tree) throw new Error('dock hidden unexpectedly');
  // The dock's click handler lives on the rendered button; find it and click.
  const button = findElement(tree, (node) => node.props && typeof node.props.onClick === 'function');
  if (!button) throw new Error('dock rendered no clickable element');
  button.props.onClick();
  if (calls.length !== 1 || calls[0] !== 'mode-advisor') throw new Error('expected selectPanel("mode-advisor"), got ' + JSON.stringify(calls));
});

console.log(results.join('\n'));
const failed = results.filter((line) => line.startsWith('FAIL'));
if (failed.length > 0) process.exitCode = 1;
