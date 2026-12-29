# 侧边栏余额 · Sidebar Balance

一个为 **DeepSeek Harness（DSH）** 桌面端增加账户余额与今日用量展示的插件。

它会在左侧栏的账号栏（头像与名称）正上方显示一张余额卡片：当前余额、今日已用金额、余额使用进度条，以及今日期初余额。卡片会跟随 DSH 的明暗主题与语言（简体中文 / English）。

![深色主题下的侧边栏余额卡片](docs/screenshot-dark.png)

| 浅色主题 | English |
| --- | --- |
| ![浅色主题](docs/screenshot-light.png) | ![English UI](docs/screenshot-english.png) |

## 功能

- **当前余额**：DeepSeek 账户的充值余额与赠金余额之和。悬停金额可查看充值 / 赠金明细。
- **今日已用**：当前登录的 DeepSeek 账号今天的消费，按浏览器本地时区划分自然日，包含该账号下所有 API Key 的用量。
- **进度条**：今日已用 ÷（当前余额 + 今日已用）。卡片同时显示「占今日期初余额 xx%」和「期初 ¥xx.xx」，悬停进度条可查看完整计算说明。
- **刷新**：每 60 秒自动刷新；点击刷新按钮、切回窗口或登录状态变化时也会刷新。
- **充值入口**：卡片右上角刷新按钮下方有「充值」按钮。DSH Desktop 会在原生内嵌页面中打开 DeepSeek 平台充值页，返回卡片后自动刷新余额；Web 端或按住 Ctrl / Cmd 点击时在新标签页打开官方充值页。
- **异常状态**：刷新失败时保留上次结果并显示「更新失败 · 数据截至 HH:mm」；用量读取失败时保留余额并提示「今日用量暂不可用」，不会用 0 代替。
- **侧边栏适配**：未登录时自动隐藏。非 Windows / 网页窄轨下折叠为 36px 的圆形余额环；Windows 桌面收起侧边栏时 DSH 会隐藏整个底部栏，展开后卡片自动恢复。

## 下载与安装

### 从 Release 安装（推荐）

1. 打开本仓库的 [Releases](https://github.com/xiaomouren666/dsh-balance-widget/releases/latest) 页面，下载最新的 `dsh-balance-widget-<版本>.zip`（或 `Source code (zip)`）。
2. 解压到一个本地目录，确认文件夹内直接包含 `package.json`。
3. 在 DSH Desktop 左侧打开 **插件** 页面，点击 **添加插件**，选择本地插件目录并选中解压后的 `dsh-balance-widget` 文件夹。
4. 启用该插件。无需额外配置。

> 请先解压再选择文件夹，不要直接选择 `.zip` 压缩包。

### 从 Git 仓库安装

```sh
git clone https://github.com/xiaomouren666/dsh-balance-widget.git
```

然后在 DSH 的 **插件 → 添加插件** 中选择克隆下来的 `dsh-balance-widget` 文件夹。

### 兼容性

- 当前版本 `1.2.0` 要求 DSH `^0.4.0-rc.1`，已在 **DeepSeek Harness Desktop 0.4.0-rc.1** 上验证。
- 仍在使用 DSH `0.3.0-rc.4` 的用户请下载 [v1.0.0](https://github.com/xiaomouren666/dsh-balance-widget/releases/tag/v1.0.0)。
- 需要登录 DeepSeek 账号；API Key 模式下没有可读取的账户余额。

## 数据与权限

- Host 端通过 DSH 当前的 DeepSeek 账号会话读取钱包和当日用量。凭证只留在 Host 进程，不下发给浏览器；浏览器只请求本插件的同源、需登录的汇总路由。
- 今日已用读取 DeepSeek Platform 的账户费用汇总接口，数据与开放平台用量页面同源；该接口属于平台内部接口，可能随平台调整而变化。
- 统计口径是**当前登录账号的全部 API Key**，不只是 DSH 自身产生的消费。

## 文件结构

```text
ds-balance-widget/
├── index.js             # Host 端：汇总钱包并读取平台当日费用
├── client.js            # 浏览器端：向 sidebar.footer.action 注册卡片
├── cordis.patch.yml     # DSH Bundle 的 Loader 插入项
├── package.json
├── CHANGELOG.md
├── icon.svg
├── locale/
│   ├── en.json
│   └── zh.json          # 插件管理器展示信息
└── docs/                # 界面截图
```

## English

A DeepSeek Harness plugin that shows your account balance, today's spend, and a usage progress bar directly above the sidebar account row. It uses the signed-in DeepSeek account and covers every API key on that account. The UI supports dark/light themes and both Chinese and English.

Download the latest `dsh-balance-widget-<version>.zip` from [Releases](https://github.com/xiaomouren666/dsh-balance-widget/releases/latest), extract it, then in DSH Desktop open **Plugins → Add plugin** and select the extracted `dsh-balance-widget` folder. Version 1.2.0 requires DSH `^0.4.0-rc.1` and was verified on 0.4.0-rc.1 Desktop; users on DSH 0.3.0-rc.4 should download [v1.0.0](https://github.com/xiaomouren666/dsh-balance-widget/releases/tag/v1.0.0).

The host reads wallet and daily usage data through the existing signed-in DSH account session; credentials never reach the browser. Daily spend comes from DeepSeek Platform's account usage endpoint, which is an internal interface and may change.

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

[MIT](LICENSE)
