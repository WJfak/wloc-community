# 恢复来源

原始恢复核查日期：2026-09-11；本 fork 维护记录更新于 2026-12-13。

GitHub 公共 API 对 `Yu9191/wloc` 和 `Yu9191` 用户均返回 404。它只证明当时公开不可访问，不能确定作者是否主动删除仓库。

| 来源 | 核实结果 |
| --- | --- |
| [lixing0016/Yu9191_wloc](https://github.com/lixing0016/Yu9191_wloc) | 首次恢复到 ea204aedfd36b3d407c3506ac25db506a6c1b419 |
| [zuiliuyun/wloc](https://github.com/zuiliuyun/wloc) | 快进恢复到 529fcd841952571e79f40faf2d3e0ef90a7bdfa6 |
| [sakuno214/wloc](https://github.com/sakuno214/wloc) | main 与 529fcd8 一致 |
| [55063/wloc](https://github.com/55063/wloc) | main 与 529fcd8 一致 |

基线包含 46 条可达提交。最后找到的原作者提交日期为 2026-09-04，不保证这是原库失联前的最终版本。镜像的推送日期不等于原代码修改日期。

恢复内容：README、LICENSE、两份 dist 代理脚本、五种模块、Worker 源码与测试。未恢复 Issues/PR 讨论、Release 附件；所选镜像没有 tags。

上游历史中曾有 `src/wloc-settings.js`，后在 `28e21ba` 删除；它是旧版片段，不能用于重建当前全部 dist。未找到完整 `wloc.js` 源码、根 package.json 或 Rollup 工程。查看旧代码可用 `git show 4821f11:src/wloc-settings.js`。

[upstream-integrity.json](upstream-integrity.json) 记录恢复基线、两份 dist 和 LICENSE 的 SHA-256（规范化 LF 换行）。早期维护整理未改动这些文件；2026-12-13 的坐标校验补丁已按下方记录更新完整性清单。

本次本地另留 Git bundle 及恢复目录，它们被 .gitignore 排除，不混入发布仓库。原始版本始终可以通过 `git show 529fcd8:README.md` 等 Git 命令查看。

## 本 fork 的维护 lineage

- 直接上游为 [xepes0/wloc](https://github.com/xepes0/wloc)。本仓库 fork 自该项目；xepes0 不是 WJfak 的账号，上游星标、fork 数、用户量和公共选点/解析服务不属于本 fork。
- 2026-12-13，WJfak 同步 xepes0/wloc 提交 `69f09f3` 的 iOS 27 详细安装、排障与免责声明文档，并将模块订阅与脚本分发切换到 `WJfak/wloc-community`。
- 同日，本 fork 对 `dist/wloc-settings.js` 与 `dist/wloc.js` 做了坐标校验维护补丁：经纬度 `0` 视为合法值；缺失、空值、畸形或越界坐标不再回退为 `0,0`；重复的已识别设置参数和未知 `action` 被拒绝；部分持久化坐标不再与模块参数拼成一对。对应回归测试位于 `worker/test/dist-coordinate-validation.test.js`。
- [upstream-integrity.json](upstream-integrity.json) 同时记录恢复基线文件的原始 SHA-256 与当前维护版 `dist/`、LICENSE 的 SHA-256，便于区分上游原文和本 fork 补丁。
