# 维护与发布

## 当前基线

- 本 fork：`WJfak/wloc-community`，主要维护者 [@WJfak](https://github.com/WJfak)。
- 当前发布基线：`v0.1.0`（2026-12-13）。
- 原始恢复基线：Yu9191/wloc 提交 `529fcd8`，保留 46 条历史。
- 直接上游：xepes0/wloc；2026-12-13 已同步其 iOS 27 详细说明与免责声明，上游提交 `69f09f3`。
- 外部公共服务：`wloc.xepesw.workers.dev` 由 xepes0 维护，不属于本 fork。文档和 Issue 分流必须明确区分。

## 已知维护边界

- `dist/` 缺少完整源工程。当前只做小范围、可审阅且有回归测试的维护补丁；优先继续补齐可审阅源码和可复现构建。
- 上游报告 iOS 27 beta 6 起的 TLS/MITM 限制，iOS 27 正式版按传统 WLOC 不支持处理。不要仅凭网页或单元测试宣称兼容。
- 设置接口仍沿用上游宽松 CORS 和 GET 写入方式；变更需要考虑网页与快捷指令兼容。
- 地图短链和 DNS 行为依赖外部服务；解析器的字面 IP 限制不等于完整 SSRF 防护，不应未经审查移植成可访问内网的普通 Node 服务。
- 原始第三方打包清单、许可证声明冲突及已失效的 PR 讨论仍需追溯。
- 本 fork 尚未独立复核上游快捷指令的真机运行结果，也未运营自己的公共选点实例。

## Issue 分流

1. 先判断问题属于模块下载、脚本执行、外部解析服务、坐标保存还是系统定位。
2. 缺少 iOS/客户端版本、模块地址和复现步骤时，要求补充脱敏信息。
3. 可复现的坐标解析、数据写入和安全问题优先处理。
4. 上游公共服务故障应明确标注外部服务；代码层可改进的错误提示和自部署路径仍在本仓库处理。
5. 修复后在 CHANGELOG 记录行为变化和验证范围，不把自动测试写成真机兼容结论。

## 上游同步

1. 记录 xepes0/wloc 的上游提交号和同步日期。
2. 逐项核对 README、快捷指令链接、公共服务域名和真机测试声明的归属。
3. 保留 Yu9191、xepes0 与历史贡献者署名，不把上游星标、用户量或服务写成本 fork 成果。
4. 同步后运行 `npm run configure` 和完整检查，确认生成模块指向本仓库。

## 每次发布

1. 核对 `project.config.json` 中的公开仓库、目标分支或 tag 和站点。
2. 更新版本号与 CHANGELOG，明确新增、修复、兼容性与未验证事项。
3. 运行 `npm run configure`、`npm run check:release`、`npm test`。
4. 运行 Workers dry-run 和 Pages Functions 构建。
5. 审阅 `git diff --check` 和变更；确保不包含 Token、证书私钥、`.dev.vars`、本地 bundle 或 `node_modules`。
6. 对改动涉及的客户端真机测试保存、查询、清除、模块参数、WLOC 响应和恢复真实定位，并记录设备及系统版本；未真机验证时在 release notes 中明说。
7. 推送后核对匿名 raw URL、CI 状态和 release 页面，再公布版本。

## 自动检查

GitHub Actions 在 push、pull_request 和手动触发时使用只读仓库权限，在 Node.js 22 与 24 上安装 Worker 锁定依赖，执行仓库检查、测试及两种构建。不包含部署凭据或自动发布操作。Dependabot 每周检查 Worker npm 依赖与 GitHub Actions 更新。
