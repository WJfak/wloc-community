# 参与维护

感谢你帮助维护 WLOC 社区维护版。本仓库由 [@WJfak](https://github.com/WJfak) 维护，是 Yu9191/wloc 经 xepes0/wloc 社区维护后的 fork。提交前请阅读 [docs/PROVENANCE.md](docs/PROVENANCE.md)、[NOTICE.md](NOTICE.md) 和 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)，保留原作者、上游维护者及已有贡献者署名。

## 本地环境

使用 Node.js 22 或更新版本：

```sh
npm --prefix worker ci
npm run check
npm test
npm run build:check
npm run pages:build
```

CI 会在 Node.js 22 与 24 上运行同一组检查。构建检查只生成本地产物，不会部署 Worker 或 Pages。

## 修改约定

- 修改客户端模块时编辑 `templates/modules/`，再运行 `npm run configure`；不要只改生成的 `modules/`。
- 仓库地址、发布分支和可选选点站点统一由 `project.config.json` 控制。
- `dist/` 缺少完整原始构建工程。修改打包脚本时必须说明触发条件、保持改动可审阅，并添加能复现真实问题的回归测试；不要把格式化后的 dist 描述成已恢复的原始源码。
- 坐标解析的失败模式往往是“静默返回错误坐标”。新增地图链接格式时，请提供脱敏样本，并覆盖来源坐标系、值域和港澳台/境外边界。
- 经纬度 `0` 是合法坐标。不要用真值判断区分“未设置”和 `0`；缺失、空值、畸形和越界输入必须明确失败，不能回退成 `0,0`。
- 外部公共选点/解析服务必须标注实际运营者。不要把 xepes0 的服务、上游星标或用户量写成本 fork 的成果。
- 未经真机验证的兼容性结论应标为待验证，并写明设备、iOS 与客户端版本。

## 提交 Pull Request

PR 说明应包含：

1. 具体触发条件和修改后的行为；
2. 影响范围，尤其是持久化键、模块参数、保存接口和旧快捷指令兼容性；
3. 自动测试结果；
4. 真机验证结果，或明确说明未验证；
5. 第三方代码、文档或修复的来源与许可证。

不要提交真实位置、Token、节点密码、证书私钥、`.dev.vars` 或完整隐私日志。保持每次修改范围可审阅，独立列明部署与运行边界。

## 同步上游

同步 xepes0/wloc 时，记录上游提交号，逐项核对 README 中的服务归属、快捷指令链接和真机测试声明，避免把上游维护者的验证结果误写为本 fork 的验证结果。同步后重新运行 `npm run configure` 与完整检查。
