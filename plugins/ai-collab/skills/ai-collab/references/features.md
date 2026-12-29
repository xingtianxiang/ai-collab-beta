# 功能入口

首次调用 collab_status 后，open_view 的 launcher 打开启动器，tree 打开任务树，workbench 打开本机工作台，guide 打开完整使用指南。指南包含独立安装版说明，插件使用下列目录。需要界面时才启动。用户只要求查询时优先选只读工具。

```powershell
$root = Join-Path $env:LOCALAPPDATA 'AI-Collab Codex\0.4.0-beta.1'
$node = Join-Path $root 'runtime\node.exe'
$core = Join-Path $root 'dsh-collab'
$guide = Join-Path $root 'Guide.html'
```

以下是指南中的脚本与参数。用内置 Node 和绝对路径，如 `& $node (Join-Path $core 'local\dispatch.mjs') --help`。按主题查指南中的参数、输入文件和副作用，避免把整份指南读进对话。任务记忆从目标项目目录执行，其余命令按指南从对应程序目录执行，或在启动器打开命令行。保留用户的原始工作目录。

| 用户要做的事 | 入口与边界 |
| --- | --- |
| 查看窗口、分组、未读、进度、画布、附件 | project_windows、任务树、工作台。归档先用 local/archive-preview.mjs 预演，不能由预演推定允许归档。 |
| 登记、绑定、开窗、续派 | 用启动器核实接收端。需要新窗口时查指南“Codex 桌面通道”或“Claude CLI 与桌面会话”及 lib/codex-cli.js、lib/claude-cli.js。先核项目、权限、接收人及是否已有在途请求。给已登记窗口发信走 preview_task 和 send_task，不得绕过确认。 |
| 收件、统计、验收 | project_inbox 查缓存，工作台看原请求和回复，lib/inbox-cli.js 查收件，lib/communication-cli.js 查通信。收到回执后按验收条件查实际成果。 |
| 任务分工、目标、返修、接管 | local/dispatch.mjs 和 local/coordinator.mjs 先查 --help 和 preview。看清角色、预算、重试边界、回退方案后再执行。用原目标编号追踪。 |
| 小秘书、延迟投递、观察、精简交接 | 仅一个名为 ai-collab 的试点项目。先查看 local/secretary.mjs status --cached 或 local/workbench.mjs --handoffs，精简交接先用 local/task-memory.mjs handoff --preview。代收或授权需单独同意。 |
| 调度器、自动验收、提示词评测 | 先查 local/scheduler.mjs --help、local/prompt-eval.mjs --help。确认输入已脱敏，区分离线评测和会产生费用的真实调用。安装或卸载调度、自动返修、切换权限都需明确授权。 |
| 个人短记、任务记忆 | 有唯一宿主身份的会话中用 local/task-memory.mjs --solo status、--solo start、--solo show。试点项目协作记忆用 status、show、history。写入前由用户明确选择内容。memory_hook 按项目选择 solo、pilot 或 off，同目录不要叠加。 |
| 留言板、订阅、公告、迁移 | 启动器打开本机留言板。按指南配置 dsh-collab-board 或 vercel-board-local，先确认私有内容和访问范围，导入前预演。发布公告或外发须单独授权。 |
| DSH、桥接、共用记忆 | 根目录 plugins 下为 DSH 包，memory-hook 为可选共用记忆接入。按指南核实服务及用户自己的路由。不要覆盖已有设置，不把本机路由提交或外发。 |

## 失败处理

- 找不到窗口时确认是当前 Windows 用户、项目根目录、默认 Codex 桌面数据目录和支持的宿主版本。只查本项目。不得读取其他项目的会话正文来猜身份。
- 工具报告 CHECK_LOCAL_STATE 时，检查启动器、指南、权限与版本，避免把日志原文带到外部。查询为空不能证明从未投递。
- 目标忙、绑定失效或项目不符时停止派工。确认弹窗超时或取消不发送。供本人确认的内容与预览要一致。投递结果未知时保留请求编号，先查状态。
