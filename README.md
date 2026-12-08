# mode-advisor

**Stop picking an agent mode by vibe. Get a second opinion in the two seconds
before you press Enter.**

A sidebar panel and a one-line hint under the composer score your draft against
the four modes — Standard, PTC, Minimal, Create — and name the one to switch to.
Local heuristics: no model calls, no network, no configuration.

[中文说明](README.zh.md) · [更新日志](CHANGELOG.md)

![mode-advisor sidebar entry](assets/screenshot-sidebar.png)

---

## The problem

DeepSeek Harness ships four agent modes, chosen from the picker above the
composer:

| Mode | What it is for |
| --- | --- |
| **Standard** (标准模式) | Code, files, and research — the everyday mode. Uses search, edit, and terminal tools as needed. |
| **PTC** (PTC 模式) | Everything Standard can do, plus batch tool calls: filtering, tidying, de-duplicating, counting, and summarising results. |
| **Minimal** (极简模式) | Terminal and image reading only, with context compression — the leanest, most predictable baseline. |
| **Create** (创造模式) | Extending DSH itself: writing plugins, adding panels and tools, composing custom modes. |

Picking wrong is only obvious after the run has started: Standard grinds through
“merge every CSV in this folder” one file at a time, PTC is heavyweight for
“what does this error mean”, and people stay in Standard while trying to extend
DSH itself.

mode-advisor moves that judgement to the typing stage.

## What you get

### 1. A sidebar panel

`模式顾问` sits in the sidebar next to Memory and Schedules. Type or paste the
task, and it returns:

- **Four match scores** — one bar per mode, so you can see the runner-up.
- **A recommendation** — the leading mode, a confidence figure, and a one-line
  explanation of what that mode is for.
- **Judgement basis** — up to three concrete reasons (e.g. “涉及汇总、整理或对比：2 处”).
- **How to switch** — the exact button to press for that mode.
- **复制结论 / Copy conclusion** — the whole judgement as markdown, ready to paste
  into a note or a prompt.
- **前往对话 / Go to conversation** — jumps back to the conversation panel.

### 2. A hint under the composer

Once the draft in the current conversation reaches four characters, a chip
appears below the input:

```
◔ 建议 PTC 模式 · 94%
```

Click it to open the panel with the draft already analysed. The hint only reads
the draft — it never sends, rewrites, or stores anything.

## How the judgement works

Everything runs locally in the browser, in plain JavaScript:

| Signal | Examples | Leans toward |
| --- | --- | --- |
| **Batch / aggregation** | 批量, 遍历, 所有, 逐个, 汇总, 去重, 统计, 对比, every, each, all files | PTC |
| **Build / extend** | 插件, 模式, 界面, 侧边栏, 主题, 技能, plugin, sidebar, theme, widget | Create |
| **Question / explanation** | 是什么, 为什么, 解释, 翻译, 报错, what, why, explain, translate | Minimal |
| **Change / operate** | 修复, 调试, 重构, 部署, 提交, fix, debug, refactor, deploy | Standard |
| **Shape** | short text, long text, file-path count, list lines, code fences, links | all four |

Signals are weighted and cross-multiplied (a “summarise” plus a “for each”
pushes PTC up; a question with no action verbs pushes Minimal up), then turned
into scores for all four modes. Confidence comes from the lead margin, so a
close call is reported as a close call rather than a confident guess.

These are heuristics for an early hint, not a replacement for your own choice —
the panel says so at the bottom, and you can always override it.

## Install

From the published repository:

```sh
dsh plugin --profile <your-profile> add github:whick315/mode-advisor
```

Or from a local checkout:

```sh
dsh plugin --profile <your-profile> add link:<absolute-path-to-this-directory>
```

Then restart the host once so the bundle loads into the profile. The sidebar
entry and the composer hint appear on the next start.

Uninstall:

```sh
dsh plugin --profile <your-profile> remove mode-advisor
```

## Privacy

- The task text never leaves the page: no model call, no HTTP request, no
  telemetry, no storage.
- The hint reads the composer draft through the host’s input state and renders
  nothing when the draft is empty or shorter than four characters.
- The panel keeps its text in component state only; closing the panel discards it.

## Compatibility

- Requires a DSH build that exposes the `sidebar.panellist`, `main`, and
  `conversation.composer.dock` client slots plus the `layout` and `locale`
  services (current desktop releases have all of them).
- No `engines.dsh` pin: the plugin uses only stable client services, and a
  guessed version range would fail closed on builds it would actually work on.

## How it is built

```
client.js            judgement rules + three slot registrations (plain createElement, no build step)
index.js             empty host half
cordis.patch.yml     bundle patch
locale/              zh + en dictionaries
docs/market-entry.yml curated-list entry draft
dev/                 node scripts that run rules and slots without DSH
assets/              icon + screenshot
```

- `package.json` declares `dsh.bundle` (the cordis patch) and a web client half,
  and injects `dsh-client-locale`, `dsh-client-ui-conversation`,
  `dsh-client-ui-layout`, and `dsh-client-ui-slots`.
- The client half registers `sidebar.panellist` (icon + label), `main` keyed
  `mode-advisor` (the panel), and `conversation.composer.dock` (the hint).
- Panel navigation goes through the `layout` service: `selectPanel('mode-advisor')`
  for the panel, `selectPanel(null)` to return to the conversation.
- All copy goes through the client `locale` service under the `mode-advisor`
  namespace, with `zh` and `en` dictionaries.

## Development

```sh
node dev/test-analyze.mjs          # print the recommendation for sample tasks
node dev/test-plugin.mjs           # stub the client runtime, render the slot components
node dev/test-navigation.mjs       # panel/dock navigation regression tests
node dev/list-client-packages.mjs  # list dsh-client-* packages inside app.asar
```

The stubs load `client.js` exactly as the host does (module-record wrapper,
`require('react')`, no bundler), then assert the rendered trees and the panel
handlers. Real rendering is verified by installing the bundle and looking at it.

## License

MIT
