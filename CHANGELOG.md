# Changelog

## [1.2.0] - 2026-12-29

### Added

- 在余额卡片右上角刷新按钮下方新增「充值」按钮，点击打开 DeepSeek 平台充值页。
- 在 DSH Desktop 中使用原生内嵌页面打开充值页；返回余额卡片时自动刷新余额。Web 端在新标签页打开官方充值地址；按住 Ctrl / Cmd 等修饰键点击也可直接在新标签页打开。
- 充值链接指向当前登录账号所在平台的 `/top_up`，并在界面中校验为 HTTP(S) 地址。

## [1.1.0] - 2026-12-29

### Changed

- 适配 DeepSeek Harness `0.4.0-rc.1`：将 `engines.dsh` 更新为 `^0.4.0-rc.1`，客户端重新启用该插件。
- 更新账号请求的默认客户端版本回退值为 `0.4.0-rc.1`。
- 重新验证 `sidebar.footer.action` 插槽、主题 token、locale 服务、`account-ui/change` 通知与 `deepseekAccount` Host 接口；余额与今日用量逻辑无功能变化。

### Compatibility

- 需要 DSH `^0.4.0-rc.1`，已在 DSH Desktop `0.4.0-rc.1` 上验证。
- 仍在使用 DSH `0.3.0-rc.4` 的用户请使用 [v1.0.0](https://github.com/xiaomouren666/dsh-balance-widget/releases/tag/v1.0.0)。

## [1.0.0] - 2026-12-23

- 首个公开版本：在侧边栏账号栏上方显示当前余额、今日已用、使用进度条与今日期初余额。
- 支持深色 / 浅色主题、简体中文 / English，以及刷新失败 / 今日用量不可用的明确提示。
