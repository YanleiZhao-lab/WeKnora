# victor_wiki：继续开发与本轮交接

后续工作统一从 `E:\AI\Github\victor_wiki\WeKnora` 开始。代码与资料归集已完成；本轮继续实施个人品牌界面，范围见 `docs/victor-personal-branding.md`。MinerU 部署与新一轮问答优化尚未实施。

## 下一阶段要交付什么

用户要求将 MinerU 与 WeKnora 组合用于解析入库，做问答测试和优化，并进行个人界面二次开发。可以在个人 fork 或联想本地修改；沿用个人 fork 保存源码、联想负责构建部署的安排。

建议依次完成以下三个可独立验收的结果：

1. **MinerU 解析入库**：先确认适合当前 CPU 环境的 MinerU 版本和运行路径，再接入 WeKnora 现有解析引擎。用文字 PDF、扫描 PDF、含表格或公式 PDF 抽样对照原文，验证解析、图片资源、入库、来源定位、超时与失败提示。默认按本地解析方向准备；尚未选择或配置 MinerU 云端服务。
2. **问答测试与优化**：先记录现状，再对相同资料和问题比较优化效果。问题覆盖事实查询、跨段整理、表格查询、资料不存在答案和需要原文引用的场景；分别记录检索是否找到正确原文、答案是否正确、引用是否支持答案以及响应耗时。对话模型变更、解析改善和检索参数调整分开比较，保留可复现结果。
3. **个人界面定制**：本轮处理登录页、产品名称、个人图标、官方宣传及云服务推广入口。后续围绕资料导入、解析状态、问答及来源阅读继续改版；用户尚未指定新的图片 Logo 或设计稿。

测试先使用隔离的合成资料与评测知识库；真实资料尚未为本阶段指定代表性样本。批量重解析会影响现有索引，应先完成小样本验证，再确定实际目标。

## 当前代码与部署

| 项目 | 已确认状态 |
| --- | --- |
| 本机代码 | `E:\AI\Github\victor_wiki\WeKnora`，从个人 fork 克隆 |
| 个人仓库 | `https://github.com/YanleiZhao-lab/WeKnora` |
| 上游仓库 | `https://github.com/Tencent/WeKnora` |
| 个人分支 | `personal/victor-wiki` |
| 归集开始时的个人提交 | `19bd7dd51`，包括操作手册；此前模型修复为 `770f3dc4` |
| 官方稳定版 | 2026-12-10 实时核查为 v0.9.1，2026-11-24 发布 |
| 官方开发分支 | 核查时比 v0.9.1 多 396 个提交；现有部署按稳定版跟进 |
| 联想 SSH | `lenovo@192.168.30.2`，凭据不写入仓库 |
| 联想源码入口 | `/home/lenovo/victor_wiki/current`，当前指向 `/home/lenovo/victor_wiki/app` |
| 局域网网页 | `http://192.168.30.2:8090` |
| 服务器操作手册 | `/home/lenovo/victor_wiki/操作手册.md`，链接到当前版本文档 |
| 数据与离线包 | `/data1/victor_wiki`；本轮归集不改变正在运行的数据位置 |
| 日志与凭据目录 | `/home/lenovo/victor_wiki/logs`、`/home/lenovo/victor_wiki/secrets` |

联想机器为麒麟 V10 SP1、Hygon 8 核 16 线程、x86_64、AVX2、无独显。完整部署已有前端、应用、DocReader、PostgreSQL、Redis、Neo4j、Ollama。

安装默认对话模型为本地 `qwen2.5:3b`，向量模型为 `bge-m3`、1024 维。用户决定自行在网页配置第三方 API；网页当前选择需要进入实施阶段后再次核对，不能用安装默认值推断所有入口正在使用的模型。

## 代码入口

| 目标 | 现有入口及用途 |
| --- | --- |
| 本地部署 | `deploy/victor/compose.override.yml` |
| 本地模型元数据 | `deploy/victor/builtin_models.yaml` |
| 品牌 | `frontend/src/config/branding.json`、`frontend/src/components/BrandLogo.vue` |
| 操作与构建 | `scripts/victor-*.sh`，具体命令见 `docs/victor_wiki.md` |
| 普通问答验收 | `deploy/victor/acceptance.mts`、`scripts/victor-acceptance.sh` |
| 助手工具验收 | `deploy/victor/assistant-acceptance.mts`、`scripts/victor-assistant-acceptance.sh` |
| MinerU 架构说明 | `website-docs/03-features/03-document-parsing.md` 的“MinerU 自建引擎”一节 |
| MinerU 权威实现 | `internal/infrastructure/docparser/mineru_converter.go`、`mineru_v1_client.go` |
| 解析引擎与配置 | `internal/infrastructure/docparser/engine_registry.go`、`internal/types/tenant.go` |
| 前端 | `frontend/src/`，沿用现有组件、路由与设计规范 |

当前源码说明 MinerU 自建解析由 Go 应用直连，不能默认认为请求经过 Python DocReader。已有新版 V1 和旧版 `/file_parse` 协议处理，实施时先按实际服务版本验证，不复制一套上传、轮询和入库逻辑。

## 本轮相关资料在哪里

源码、维护脚本、品牌组件、部署配置和操作手册均已随个人分支克隆到本机。服务器上独立于 Git 的记录归集在本机 `.local/deployment/2026-12-10/`：

| 文件 | 作用 |
| --- | --- |
| `TASK_STATE.md` | 部署至本次维护的历史进展，早期未完成事项已由后续记录更新；阅读时以时间顺序判断 |
| `INSTALLATION_RESULT.json` | 原安装与模型修复记录；其中“未导入真实资料”等描述是当时状态，不代表用户当前资料库存量 |
| `logs/upstream-check-20261210.json` | 官方 release 和 main 对比接口返回的摘录 |
| `logs/network-repair-20261210/bridge-profile-before.txt` | 本次修复前的 Docker 网桥配置读回 |
| `testdata/victor-acceptance.md` | 既有合成问答验收资料 |
| `model-context-770f3dc4.patch` | 已纳入个人分支的模型上下文修复补丁，仅留作历史参考，不重复应用 |
| `transfer.tar.gz` | 上述服务器记录的传输归档 |

这些记录只在本机保存，由已有隐藏目录规则忽略。账号、私钥、密钥与数据库备份留在服务器受控目录；约 10 GB 的镜像和模型离线包继续位于 `/data1/victor_wiki/artifacts/`。本机拿到的是开发源码与维护记录，运行、模型和业务数据仍由联想目录提供。

## 已有验收和应保留的修复

2026-11-26 的验收记录包含：合成文档解析、按原文检索、正确回答“21 天”并带引用、数据库与文件等状态恢复、本地助手真实工具调用。

本地上下文修复已将应用模型窗口和 Ollama 窗口统一为 32768 token，本地模型单次输出上限为 2048。助手无输出等待为 15 分钟，流式请求总超时为 30 分钟。应保留按模型设置输出预算的实现；不要重新把所有模型的全局输出限额一起压小。

助手入口为 `/api/v1/agent-chat/:session_id`。在普通 `knowledge-chat` 请求里添加一个助手开关不等于验证了助手工具路径。

2026-12-10 检查发现网桥缺少 IPv4 地址，恢复 Docker 记录的网关后，Windows 局域网 HTTP 200、宿主机应用健康和前端登录配置接口均通过。NetworkManager 仅对当时的网桥 `br-666707fb23c6` 设置为不托管，配置在 `/etc/NetworkManager/conf.d/90-victor-wiki-bridge.conf`。若重建网络，应以 Docker 当前配置为准；不照搬旧桥名和网段。本轮未做整机重启验证。

## 接下来从哪里开始

先在本机检查分支和当前更改，再连接联想核对现有解析设置、模型选择、可用运行环境及代表性样本。根据这些事实确定 MinerU 部署方案和小样本验收，再实施。界面方案围绕真实使用流程提出，在修改前明确页面范围和视觉方向。

新功能在独立 worktree 中开发；联想部署沿用现有启动、备份、恢复和更新入口，保留个人定制并跟进稳定版本。本机迁移本身不需要重新安装整套服务或重新导入已有资料。
