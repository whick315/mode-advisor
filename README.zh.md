# mode-advisor

**别再凭手感挑模式了：按下回车前，先听一句实话。**

左侧栏一个面板、输入框下方一行提示，把你的草稿对着四种模式——标准、PTC、
极简、创造——各打一遍分，然后直接说该切到哪个。纯本地启发式，不调模型、
不联网、不用配置。

[English](README.md) · [更新日志](CHANGELOG.md)

![mode-advisor 左侧栏入口](assets/screenshot-sidebar.png)

---

## 要解决的问题

DeepSeek Harness 有四种 Agent 模式，入口在输入框上方：

| 模式 | 适合做什么 |
| --- | --- |
| **标准模式** | 代码、文件、资料等大多数任务，按需调用检索、编辑、终端工具。 |
| **PTC 模式** | 包含标准模式的全部能力，更适合批量调用工具，并对结果筛选、整理、去重、统计、汇总。 |
| **极简模式** | 只用终端与图片读取工具，支持上下文压缩，是最轻、最可预期的基础档。 |
| **创造模式** | 扩展 DSH 本身：写插件、加面板与工具、组合出自定义模式。 |

选错的代价往往要等跑起来才显现：标准模式会把「把这个目录下所有 CSV 合并」一个文件一个文件地磨；「这段报错什么意思」用 PTC 又太重；想改造 DSH 时却一直待在标准模式。

mode-advisor 把这个判断提前到输入阶段。

## 你会得到什么

### 一、左侧栏面板「模式顾问」

入口在左侧栏「记忆库」旁边。输入或粘贴任务后，面板给出：

- **四种模式的匹配度**——每种模式一条进度条，能看到第二名。
- **推荐模式**——当前最优、置信度，以及该模式适合什么的一句话说明。
- **判断依据**——最多三条具体理由（例如「涉及汇总、整理或对比：2 处」）。
- **怎么切换**——指出该点哪个按钮。
- **复制结论**——把整段判断导出为 markdown，可直接粘到笔记或提示词里。
- **前往对话**——切回对话面板。

### 二、输入框下方的提示

当前对话的草稿达到 4 个字符后，输入框下方会出现一个提示条：

```
◔ 建议 PTC 模式 · 94%
```

点它即可打开面板，草稿已被直接分析。提示只读取草稿，不会发送、改写或保存任何内容。

## 判断是怎么做的

全部在浏览器本地、用纯 JavaScript 完成：

| 信号类型 | 例子 | 倾向 |
| --- | --- | --- |
| **批量 / 汇总** | 批量、遍历、所有、逐个、汇总、去重、统计、对比、所有文件 | PTC |
| **构建 / 扩展** | 插件、模式、界面、侧边栏、主题、技能、sidebar、theme、widget | 创造模式 |
| **提问 / 解释** | 是什么、为什么、解释、翻译、报错、what、why、explain、translate | 极简模式 |
| **改动 / 操作** | 修复、调试、重构、部署、提交、fix、debug、refactor、deploy | 标准模式 |
| **文本形态** | 长短、路径个数、列表行数、代码块、链接 | 四种都算 |

信号先加权、再交叉放大（「汇总」叠加「每个」会明显推高 PTC；只有提问没有动作词则推高极简模式），最后折算成四种模式的分数。置信度来自领先幅度，所以势均力敌时会直接告诉你「两者接近」，而不是硬给一个答案。

这些只是给早期提示的启发式规则，不替代你自己的选择——面板底部也这么写着，随时可以不听它的。

## 安装

从已发布的仓库安装：

```sh
dsh plugin --profile <你的 profile> add github:whick315/mode-advisor
```

或在本地目录上安装：

```sh
dsh plugin --profile <你的 profile> add link:<本目录绝对路径>
```

装好后重启一次宿主，插件才会被载入 profile。下次启动就能看到左侧栏入口与输入框提示。

卸载：

```sh
dsh plugin --profile <你的 profile> remove mode-advisor
```

## 隐私

- 任务文本不出页面：不调模型、不发请求、不埋点、不落盘。
- 提示条通过宿主的输入状态读取草稿；草稿为空或不足 4 个字符时不渲染。
- 面板文本只存在组件状态里，关掉面板即丢弃。

## 兼容性

- 需要提供 `sidebar.panellist`、`main`、`conversation.composer.dock` 三个客户端插槽，以及 `layout`、`locale` 两个服务的 DSH 版本（当前桌面版都具备）。
- 不写 `engines.dsh`：插件只用到稳定的客户端服务，猜一个版本范围反而会在本来能跑的版本上被拒绝。

## 实现结构

```
client.js            判断规则 + 三个插槽注册（纯 createElement，无构建步骤）
index.js             空的宿主侧
cordis.patch.yml     打包补丁
locale/              中英文字典
docs/market-entry.yml 精选列表条目草稿
dev/                 不依赖 DSH 的规则与插槽测试脚本
assets/              图标与截图
```

- `package.json` 声明 `dsh.bundle`（cordis 补丁）与 Web 客户端半侧，并注入
  `dsh-client-locale`、`dsh-client-ui-conversation`、`dsh-client-ui-layout`、
  `dsh-client-ui-slots`。
- 客户端半侧注册 `sidebar.panellist`（图标与名称）、`main` 的 `mode-advisor`
  键（面板）、`conversation.composer.dock`（提示条）。
- 面板跳转走 `layout` 服务：进面板用 `selectPanel('mode-advisor')`，回对话用
  `selectPanel(null)`。
- 全部文案走客户端 `locale` 服务的 `mode-advisor` 命名空间，内置 `zh` 与 `en`。

## 开发

```sh
node dev/test-analyze.mjs          # 打印样例任务的判断结果
node dev/test-plugin.mjs           # 桩掉客户端运行时，渲染插槽组件
node dev/test-navigation.mjs       # 面板 / 提示条跳转的回归测试
node dev/list-client-packages.mjs  # 列出 app.asar 里的 dsh-client-* 包
```

测试用与宿主相同的加载方式（模块记录包装、`require('react')`、无打包器）载入
`client.js`，再断言渲染树与面板处理函数。真实渲染的验收方式是装上 bundle 实看。

## 许可证

MIT
