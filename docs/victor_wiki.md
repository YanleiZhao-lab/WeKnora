# victor_wiki 操作手册

访问地址：http://192.168.30.2:8090 。本 fork 采用 WeKnora 完整服务端，不使用 Lite 模式。前端名称与标识统一由 `frontend/src/config/branding.json` 管理；`logoUrl` 留空时显示名称文字，设置为 `/branding/logo.svg` 等本地路径后，将图片放入 `frontend/public/branding/` 并重新构建。

个人界面隐藏官方宣传链接和 WeKnora Cloud 新增入口，帮助链接指向个人仓库的操作手册。品牌设置与验证说明见 [个人界面定制](victor-personal-branding.md)；远程访问方案见 [Tailscale 研究](tailscale-personal-access.md)。

公开注册已关闭；需要其他账户时由管理员添加或邀请。

联想使用 DHCP；服务自检使用回环地址，Web 服务监听本机 IPv4 接口的 8090 端口。若希望访问地址长期固定，可在路由器为该电脑保留当前 IP。

## 日常使用：先完成一次可靠的资料问答

同一局域网的电脑打开 `http://192.168.30.2:8090`，用自己的账号登录。管理员账号为 `victor@local.invalid`；初始密码文件在 `/home/lenovo/victor_wiki/secrets/account.json`。通过服务器文件管理器打开该文件即可查看；如果已在网页修改密码，以修改后的密码为准。不要把该文件上传到知识库或 GitHub。

1. 先建少量主题明确的知识库，例如“工作项目”“学习笔记”“产品手册”。将含个人隐私或公司资料的内容分开，方便选择模型及控制共享。
2. 从手头最常用的 20—50 份文档开始。在知识库页面上传，等待解析和索引完成；检查失败原因、文档预览、表格及扫描件的识别结果。先用几份代表性 PDF、Word、Markdown 和扫描件判断解析质量，再扩大导入量。
3. 选择知识库提问。用自己知道答案的问题检查回答，点击来源确认答案确实来自原文；再问一个资料中没有答案的问题，观察能否识别信息不足。
4. 每次导入后抽查，保留原始资料。新资料按主题增量加入，避免把旧版本和重复文件反复上传。Obsidian 文件修改不会仅因它位于本机而自动同步到本知识库；需要使用已经配置的导入或同步入口。
5. 页面中的合成验收库及 `victor-acceptance.md` 是维护脚本使用的测试资料；日常提问选择自己的知识库。

## 在网页设置第三方 AI API

进入设置中的模型管理，添加服务商提供的模型：填入 Base URL、API Key 和准确的模型名称，按服务商说明选择支持的接口类型。优先使用与 WeKnora 接口兼容、支持流式输出的对话模型；需要助手执行工具时，还要确认该服务商与所选模型支持工具调用。兼容接口的名称不能证明每项能力均可用，应在网页实际测试。

填写模型真实的上下文窗口和单次输出上限。先测试连接和普通短问答，再将该模型选为知识问答或相应助手使用的模型；仅添加模型不会自动让所有入口切换。不同入口可能有独立模型设置。

建议先只换对话模型，本地 `bge-m3` 继续负责向量化。更换对话模型不需要重建已有文档索引；更换向量模型涉及向量空间及维度，应另行安排重建索引，不直接覆盖已有设置。远程对话会将问题、检索片段和相关上下文发给服务商；远程解析、向量或图像模型的资料发送范围还取决于该功能的配置。敏感资料应选择本地处理路径。

本地 `qwen2.5:3b` 可以用于基本验证，CPU 上的复杂助手首轮可能等待数分钟。遇到空回答或输出上限提示，先核查当前入口实际选中的模型、服务商返回的错误、上下文和输出限额；不要只反复提高全局输出长度。既有本地模型窗口为 32768、单次输出为 2048。

## 本地目录

- `/home/lenovo/victor_wiki/current`：正在运行版本的源码入口。
- `/home/lenovo/victor_wiki/repo`：Git 主仓库，配置 origin（个人 fork）和 upstream（官方）。
- `/home/lenovo/victor_wiki/secrets`：部署密码、JWT 密钥和仅限本 fork 的 GitHub 部署密钥，不提交 Git。
- `/home/lenovo/victor_wiki/logs`：构建、下载、启动和更新日志。
- `/data1/victor_wiki`：文档、PostgreSQL、Redis、Neo4j、本地模型、备份与打包文件。

## 启动与检查

安装时将 lenovo 加入 docker 组，重新登录 SSH 后生效。以下脚本按需单独执行；停止命令会中断访问：

```bash
cd /home/lenovo/victor_wiki/current
bash scripts/victor-start.sh
bash scripts/victor-compose.sh ps
# 深度自检会调用本地模型，可能耗时数分钟
bash scripts/victor-smoke.sh
# 备份会短暂停止网页和应用，完成后自动恢复
bash scripts/victor-backup.sh
bash scripts/victor-stop.sh
```

主服务已设置开机启动。日常启动和停止优先使用 `sudo systemctl start victor-wiki`、`sudo systemctl stop victor-wiki`；查看状态用 `systemctl status victor-wiki --no-pager`。日志位于上述 logs 目录和 `journalctl -u victor-wiki`。

安装时的默认对话模型选用非思考模型，以减少纯 CPU 的交互等待。本机 Ollama 配备 qwen2.5:3b 与 bge-m3（1024 维），安装默认使用容器内部本地端点。实际对话、解析及向量模型以网页当前选择为准；下载公共依赖、镜像、模型和同步源码需要外网连接。用户可在模型管理中手动添加第三方 API；选用远程模型后，问题、检索片段和相关对话会发送至该服务商。图谱使用本地 Neo4j；数据库和模型端口不发布到局域网。Neo4j 默认匿名使用统计已关闭。

Ollama 固定为 `0.40.18`，启用 `OLLAMA_NO_CLOUD=true`，健康检查通过后应用才启动。

本地模型的初次安装通过 `bash scripts/victor-models.sh` 完成：独立的临时下载容器仅下载公开模型，使用机器已有代理；下载后删除该容器，业务模型服务不带代理运行。

## 定制与构建

```bash
cd /home/lenovo/victor_wiki/current
bash scripts/victor-build.sh
```

前端在联想电脑使用锁文件安装依赖、编译并打包为 `victor-wiki/frontend:<版本>-<提交>`。后端、DocReader 和基础服务使用对应官方镜像，均保存在本地 Docker 中；GitHub 工作流不执行编译或接触资料；同步工作流同时禁用继承的其他工作流，只保留源码同步。

修改品牌配置并验证后提交个人分支。部署配置保存于独立 override，避免修改官方 Compose。首次部署使用 v0.9.1，升级时由 VERSION 和官方 release 确定上游镜像版本。

## 官方更新

GitHub 的 `victor_wiki upstream sync` 工作流每日同步官方 main 到 fork main。个人定制保存在 `personal/victor-wiki`，作为 fork 默认分支。

联想电脑的 `victor-wiki-update.timer` 每天北京时间 04:30 起检查稳定版，随机延迟不超过 15 分钟；错过执行时间后会补跑。更新在独立 worktree 合并、构建，冲突或失败时保留当前服务。PostgreSQL、Neo4j 镜像变化时停止自动升级，先进行迁移评估。

构建与镜像下载完成后进入短暂维护：停止应用写入，备份数据库、文件、Redis、Neo4j 、部署环境和 secrets，再升级及检查。失败时恢复升级前状态。旧源码、旧镜像和备份保留，不自动清理。

```bash
systemctl list-timers victor-wiki-update.timer
journalctl -u victor-wiki-update.service
# 检查并构建候选，不部署；同版本直接退出
bash scripts/victor-update.sh --check-only
# 手动执行与每日定时器相同的稳定版更新流程
bash scripts/victor-update.sh
```

若同版本候选目录已存在，脚本停止并提示路径。先查看对应 worktree 和 update.log，再决定继续或处理冲突，不自动覆盖候选目录。

## 手动恢复

进入备份 `source-commit` 对应的旧 worktree，然后执行 `bash scripts/victor-restore.sh <备份目录>`。脚本验证源码提交和备份格式，恢复后启动旧版；若源码不匹配则停止。


更新失败时先检查 update.log 和 `backups/pre-<版本>-<时间>`。备份包含 `database.dump`、`files.tar`、`neo4j.tar`、`redis.tar`、`secrets.tar`、部署环境、源码提交和镜像列表。恢复前停止应用及相关写入，数据库使用 pg_restore，文件及两个状态目录恢复对应 tar；恢复 deployment.env 后，将 current 指回备份 source-commit 对应的旧 worktree，再启动旧版。不得直接把升级后的数据库交给旧版程序运行。

## 验收范围

验收使用独立的合成资料：页面品牌、登录、上传、解析、检索、引用、本地回答，以及重启后数据持久性。解析质量仍应使用实际资料抽样评估；不把一种格式的成功扩大为所有扫描件、表格和公式均准确。

## 维护身份与离线包

日常验收使用 `secrets/acceptance-api-key`，无需管理员密码。其能力为检索和问答，空间范围为整个当前空间；请按私密凭据保护。备份同时保存数据库与 secrets，恢复时两者一起恢复。

执行 `bash scripts/victor-package.sh`，在 `/data1/victor_wiki/artifacts/` 生成当前提交完整源码与提交号、服务镜像和公开模型权重包；模型包只包含 `models/`，不包含 Ollama 私钥。部署配置和账号凭据从受保护备份单独恢复。

更新实际验证覆盖当前稳定版检查、候选保护、备份恢复和维护身份。未来版本的迁移与合并结果由当次检查决定，失败时保留当前版本。

## 2026-11-26 安装验收

已验证合成 Markdown 解析、原文 ID 检索、简短正确的本地回答与聊天来源引用；回答为“根据资料，星河计划的资料复查周期为21天。”。完整数据库、文件、Redis、Neo4j 与 secrets 备份恢复后，同一维护 API Key 检索和问答再次通过。全部容器健康，systemd 主服务已启用。纯 CPU 的完整知识问答约需数分钟，实际资料质量仍需抽样检查。

GitHub 源码同步已真实运行成功；继承的13个构建/发布工作流已关闭。本机每日检查已启用并实际执行，确认 v0.9.1 已为当前稳定版；未模拟尚未发布版本的数据库迁移。

## 本地上下文与第三方 API

本地 Qwen2.5 3B 的应用声明和 Ollama 运行窗口统一为 32768 token，模型单次输出上限为 2048 token。Agent 直接使用模型的 max_output_tokens 约束，不修改所有 Agent 的通用输出预算；网页选择其他模型后使用该模型自身的上下文和输出配置。CPU 处理完整工具说明需要较长预填充，Agent 无输出等待为15分钟，流式请求总超时为30分钟。

第三方 API 由用户在网页模型管理中添加：使用服务商提供的 Base URL、API Key、精确模型名称和支持的接口类型，并填写其真实上下文窗口及最大输出长度。对话模型可选择远程模型，本地 bge-m3 向量模型继续使用；已有知识库无需仅因更换对话模型而重建向量索引。

`bash scripts/victor-assistant-acceptance.sh` 验证内置 WeKnora 助手的真实工具调用路径，要求 list_documents 真实调用成功并回答合成文档文件名；只允许读取合成验收知识库。该项针对本次空正文/length 报错，victor-smoke.sh 会依次执行普通 RAG 和此项工具验收。日常使用维护 API Key；手动增加 --owner 可验证网页管理员对应的权限路径，这个模式需要账号文件中的密码仍然有效。

2026-11-26 修复验收：维护 API Key 的7工具路径、网页管理员的20工具只读路径均成功执行 list_documents 并返回 victor-acceptance.md。应用模型目录为32768/2048，Ollama /api/ps 实际窗口32768；普通 RAG 回归仍正确回答21天并包含原文引用。管理员冷启动长提示词约7分20秒，工具后的第二轮约14秒。部署前备份为 `/data1/victor_wiki/backups/pre-model-context-20261126-154614`，对应旧源码保留在 `/home/lenovo/victor_wiki/releases/pre-model-context-60470afd`。

## 备份频率与恢复操作

在批量导入、改变重要设置或升级前执行一次备份；资料持续积累时至少每周安排一次。当前每日定时任务负责检查版本，不能代替日常备份。手动备份：

```bash
cd /home/lenovo/victor_wiki/current
bash scripts/victor-backup.sh
```

结束时会打印备份目录。确认其中包含非空的 `database.dump`、`files.tar`、`neo4j.tar`、`redis.tar`、`secrets.tar`、`deployment.env`、`source-commit` 和 `images.txt`。数据和备份目前在同一块 `/data1` 数据盘，建议把完整备份另存到外接盘或另一台受控设备；备份含密码和密钥，需要按私密资料保存。离线包是程序和模型，不能代替资料备份。

恢复会覆盖当前资料和设置，只在明确要回到某个快照时使用。先备份当前状态，再读取目标备份的 `source-commit`，找到对应源码 worktree。在该目录执行 `bash scripts/victor-restore.sh <备份目录的绝对路径>`；命令中的尖括号内容需要换成实际路径。提交不匹配时脚本停止，应找到原提交的 worktree，不修改备份中的提交号来绕过检查。恢复后检查网页、原文、检索引用和模型设置。

## 无公网 IP 时如何远程访问

当前配置提供局域网入口，未设置互联网访问通道。没有公网 IPv4 并不意味着只能局域网使用；联想电脑保持开机和联网即可通过组网或隧道访问。建议优先选择以下第一项：

| 方案 | 适合场景 | 前提与取舍 |
| --- | --- | --- |
| Tailscale 设备组网 | 自己的电脑、手机访问个人知识库 | 联想与访问设备安装客户端并加入同一网络，限制访问身份；不需要家中公网 IP 或路由器端口映射。连接是否直连、是否经中继及实际速度需在所用网络测试。 |
| 现有腾讯云中转 | 希望用自己的公网服务器作为固定入口 | 联想向云端建立隧道，外部访问云服务器；若提供网页入口，需要 HTTPS 和访问认证。需要维护云端与隧道，流量经过云服务器。 |
| Cloudflare Tunnel 配合 Access | 希望从普通浏览器访问、少装客户端 | 联想主动连接隧道；长期域名入口需要可用域名和相应配置，并给入口加身份验证。需要实测本地网络连通性与速度。 |

先打通自己的远程访问，再考虑分享给他人。局域网没有公网 IP 不能作为资料访问控制措施；访问权限仍由组网策略、知识库账号和共享设置决定。远程网络通道与模型 API 是两件事：接入第三方模型不会自动提供远程网页地址。

官方参考：

- Tailscale：https://tailscale.com/docs/concepts/what-is-tailscale
- Cloudflare Tunnel：https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/

## 先打通最小闭环，再持续积累

前期优先完成“导入 → 正确解析 → 检索 → 带来源回答 → 备份”，用 20—50 份常用资料和约 10 个真实问题检验：能找到原文、答案有出处、资料中没有的信息不会被编造、备份可用于恢复。常用设备的访问方式也应先确定。

闭环稳定后，把主要精力用于持续积累高价值资料，养成每周整理、增量导入、抽查和备份的习惯。记录检索失败或回答不准的问题，再针对实际缺口调整模型和解析。知识图谱、自动 Wiki、多步助手等功能按使用场景逐项启用，不把全部功能打通当作开始积累的前提。

## 常见问题与排查

- 网页打不开：确认电脑未休眠、局域网 IP 未变；先 SSH 登录，再检查 `systemctl status victor-wiki --no-pager`、`bash scripts/victor-compose.sh ps`。路由器可设置 DHCP 地址保留。
- 快速健康检查：`curl --noproxy '*' --max-time 10 http://127.0.0.1:8091/health`；返回 `{"status":"ok"}` 说明应用健康。前端可执行 `curl --noproxy '*' -I --max-time 10 http://127.0.0.1:8090/`，应返回 HTTP 200。
- 查看应用错误：在 current 目录运行 `bash scripts/victor-compose.sh logs --tail=100 app docreader`。日志可能包含资料片段，分享前检查敏感内容。
- 模型很慢：先确认实际使用本地还是第三方模型；本地 CPU 长提示词较慢。API 问题先检查服务商余额、模型名称、接口、网络和返回错误，再调整参数。
- 上传后不可检索：先检查解析任务是否完成、是否选中对应知识库及文档是否启用；扫描件、复杂表格需要核对解析正文。更换对话模型不能修复缺失的原文内容。
- 自动更新失败：查看 `logs/update.log` 和 `journalctl -u victor-wiki-update.service --no-pager`，按提示处理冲突、已有候选目录或数据库迁移，不删除正在使用的源码和数据。
- 容器健康但宿主机端口超时：2026-12-10 曾发现 Docker 网桥的 IPv4 地址被桌面网络配置移除；Docker 记录的网关是 `172.17.0.1/16`，当时网桥名为 `br-666707fb23c6`。已恢复该地址，并用 `/etc/NetworkManager/conf.d/90-victor-wiki-bridge.conf` 将这一个网桥交由 Docker 管理，未改变 Wi-Fi 配置。原网桥配置记录保存在 `logs/network-repair-20261210/`。若以后重建 Docker 网络，先用 `docker network inspect victor-wiki_WeKnora-network` 核对新网桥及网段，不能照抄旧地址。不要在桌面网络设置中修改 Docker 网桥。

## 2026-12-10 版本核查记录

GitHub 官方 `releases/latest` 返回稳定版 `v0.9.1`，发布于北京时间 2026-11-24 15:37；当前部署基线同为 v0.9.1，已有本地模型上下文修复提交 `770f3dc4`。官方 main 当次比该稳定版多 396 个提交，尚未形成新的稳定版。本次保留现有发布版本；自动检查继续每天 04:30 起运行。核查原始结果在 `/home/lenovo/victor_wiki/logs/upstream-check-20261210.json`。

安装根目录的 `/home/lenovo/victor_wiki/操作手册.md` 链接到当前版本的本文件，随 current 指向的正式版本使用。
