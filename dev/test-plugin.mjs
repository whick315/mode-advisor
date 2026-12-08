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

const moduleRecords = [];
globalThis.window = {
  __ModuleLoader__: {
    load(record) {
      moduleRecords.push(record);
    },
  },
};

const requireStub = (id) => {
  if (id === 'react') return reactStub;
  throw new Error('unexpected require: ' + id);
};

const source = src.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');
new Function('window', 'require', source)(globalThis.window, requireStub);

if (moduleRecords.length !== 1) throw new Error('expected one module load, got ' + moduleRecords.length);
const record = moduleRecords[0];
if (record.id !== 'mode-advisor') throw new Error('unexpected module id: ' + record.id);

const react = requireStub('react');
const plugin = record.factory(requireStub);
if (!Array.isArray(plugin.inject) || plugin.inject.join(',') !== 'slots,locale,layout') throw new Error('unexpected inject list');
if (typeof plugin.apply !== 'function') throw new Error('missing apply');

const dictionaries = {};
const registrations = [];
const effects = [];
const selected = [];

const fakeCtx = {
  effect(fn, label) {
    effects.push(label);
    return fn();
  },
  locale: {
    register(namespace, dicts) {
      if (dictionaries[namespace]) throw new Error('duplicate dictionary registration');
      dictionaries[namespace] = dicts;
      return () => {
        delete dictionaries[namespace];
      };
    },
    bind(namespace) {
      return (key, params) => {
        const dict = dictionaries[namespace] && dictionaries[namespace].zh;
        const text = (dict && dict[key]) || key;
        return String(text).replace(/\{(\w+)\}/g, (_, name) => (params && name in params ? String(params[name]) : '{' + name + '}'));
      };
    },
  },
  slots: {
    inject(ownerKey, callback) {
      registrations.push({ owner: ownerKey, dispose: callback() });
      return () => {};
    },
    register(options, component) {
      registrations.push({ slot: options.name, options, component });
      return () => {};
    },
  },
  layout: {
    selectPanel(id) {
      selected.push(id);
    },
  },
};

plugin.apply(fakeCtx);

console.log('effects:', effects);
console.log('dictionary namespaces:', Object.keys(dictionaries));
const zhKeys = Object.keys(dictionaries['mode-advisor'].zh);
const enKeys = Object.keys(dictionaries['mode-advisor'].en);
const missing = zhKeys.filter((key) => !(key in dictionaries['mode-advisor'].en));
const extra = enKeys.filter((key) => !(key in dictionaries['mode-advisor'].zh));
console.log('zh keys:', zhKeys.length, 'en keys:', enKeys.length, 'missing in en:', missing, 'extra in en:', extra);
console.log('registrations:', registrations.map((item) => item.owner || item.slot));

const t = fakeCtx.locale.bind('mode-advisor');
console.log('interpolation:', t('dock.hint', { name: '鏍囧噯妯″紡', pct: 80 }));
console.log('fallback:', t('does.not.exist'));

const sidebarEntry = registrations.find((item) => item.slot === 'sidebar.panellist');
console.log('sidebar label:', sidebarEntry.options.label(), 'order:', sidebarEntry.options.order, 'id:', sidebarEntry.options.id);

const dockEntry = registrations.find((item) => item.slot === 'conversation.composer.dock');
const mainEntry = registrations.find((item) => item.slot === 'main');
console.log('main key:', mainEntry.options.key, '| dock id:', dockEntry.options.id);

// Panel and dock must be React components (functions) that return elements.
const panelHost = mainEntry.component();
const panelTree = panelHost.type(panelHost.props);
console.log('panel renders a div:', panelTree && panelTree.type === 'div');

const dockHost = dockEntry.component({
  useInput: (selector) => selector({ draft: '鎶?data 鐩綍涓嬫墍鏈?CSV 鍘婚噸鍚庢眹鎬绘垚涓€寮犺〃' }),
});
const dockTree = dockHost.type(dockHost.props);
console.log('dock renders a div:', dockTree && dockTree.type === 'div');
const dockButton = dockTree && dockTree.children && dockTree.children[0];
const dockLabel = dockButton && dockButton.children && dockButton.children[1];
console.log('dock label:', dockLabel && dockLabel.children && dockLabel.children[0]);

const emptyDock = dockEntry.component({ useInput: (selector) => selector({ draft: '' }) });
console.log('dock hidden on empty draft:', emptyDock.type(emptyDock.props) === null);
