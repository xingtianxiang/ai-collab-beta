# ai-collab

一个对话负责开发，另一个对话负责复核。用任务树看分工，回到工作台看谁已回复、哪项等你验收。

**Windows x64 · Beta 4**　[安装 Codex 插件](#从-github-安装-codex-插件)　·　[下载 Windows 独立版](https://github.com/xingtianxiang/ai-collab-beta/releases/download/v0.4.0-beta.4/ai-collab-0.4.0-beta.4-win-x64.exe)　·　[校验值与更新说明](https://github.com/xingtianxiang/ai-collab-beta/releases/tag/v0.4.0-beta.4)

[![ai-collab 的任务树侧屏和工作台](images/cover.png)](images/overview.png)

## 从 GitHub 安装 Codex 插件

只需选一种安装方式。已有 Codex 桌面版、Git 和支持 `codex plugin` 的 Codex CLI，就可以在 Windows PowerShell 逐行运行下面三条命令。插件内置运行环境和协作规则，无需 Claude、Node.js 或他人的全局配置。

```powershell
codex plugin marketplace add xingtianxiang/ai-collab-beta
codex plugin add ai-collab@ai-collab-beta
codex plugin list --marketplace ai-collab-beta
```

**看到 ai-collab 已启用**，就可以回到 Codex。若对话中还找不到插件，重启 Codex，确认 CLI 和桌面端使用同一个 Windows 用户和默认配置。首次试用可跳过自动短记和钩子信任。

<details>
<summary>想让 Codex 帮你安装？把这段话交给它</summary>

> 请检查 https://github.com/xingtianxiang/ai-collab-beta 的插件清单和启动脚本，按 README 为当前用户安装 Codex 插件，检查是否启用并报告版本。不要装独立版、修改全局协作规则、信任钩子或发消息。

</details>

## 第一次使用，先看见两个对话

一个「窗口」就是一个 Codex 对话。同一个桌面应用里，在**同一个项目目录**开两个普通对话，各完成一轮。可以分别命名为「开发窗口」和「独立复核」。

**1. 找到对话。** 在其中一个对话里输入下面这句话。你应该看到候选名称和编号。先核对项目，再选要登记的两个窗口。

> 用 ai-collab 检查当前项目，列出这个目录可登记的 Codex 窗口，等我选好再登记。不要绑定或发消息。

**2. 登记后打开侧屏。** 选好后告诉 Codex 要登记的窗口。两个窗口都出现在任务树里，就完成了第一次接入。只看分工可以停在这里。

> 接入当前项目，预览并登记我选中的这两个窗口，核对名册后打开任务树和启动器。不要绑定或发消息。

**3. 需要派工时再绑定。** 启动器里选择本项目，选中已登记的「独立复核」，点 **绑定接收窗口**，核对目录和完整编号。只需要绑定接收方。下次可以直接说「用 ai-collab 打开启动器」。

![启动器中选中了已登记的独立复核，可以单独绑定接收窗口](images/start.png)

**4. 预览第一次复核。** 在开发对话里让插件预览下面的例子。请换成自己项目里的一件小事。核对接收窗口、编号和正文后再授权发送。插件会弹出本机确认框，默认选中取消。

> 请用 ai-collab 预览发给「独立复核」的任务，先不要发送。任务内容是「只读检查导出功能，文件名为空时会发生什么？请写出复现步骤，不改文件。」

<details>
<summary>查看插件发送确认框</summary>

![接收窗口名称和编号、请求号、完整任务及默认取消按钮](images/confirm.png)

</details>

<table>
<tr><td width="32%"><img src="images/sidebar.png" alt="按项目展开的任务树侧屏"></td><td valign="middle">

### 任务树看分工

分组旁的 **＋** 也可以预览任务。图钉切换贴靠和浮窗，侧屏可以收成一个标签。用 <kbd>Ctrl</kbd> + <kbd>F</kbd> 搜索，按 <kbd>F5</kbd> 刷新。

### 工作台跟进结果

**进行中** 表示窗口还在工作。**新回复** 提醒你去读消息。**待验收** 需要你核对实际结果。点工作台的 **需要你处理** 查看待办，返修可以回原窗口继续。

</td></tr>
</table>

[![工作台中有两笔等对方回复，一笔待验收](images/overview.png)](images/overview.png)

<details>
<summary>查看深色主题和完整视图</summary>

打开 **完整视图** 后，可切换收件箱、窗口画布和窗口层级，或按 <kbd>Ctrl</kbd> + <kbd>K</kbd> 快查。

![深色工作台](images/workbench.png)

</details>

以上截图使用模拟数据。发送能力取决于本机宿主版本和窗口状态。插件不会自动接管审批。

## 卡在哪一步？

| 现象 | 下一步 |
| --- | --- |
| 没看到候选 | 核对当前选择的目录。使用默认 Codex 桌面配置，完成一轮普通对话再点「刷新窗口」。候选最多列出最近 100 个，排除归档和子代理。 |
| 绑定按钮不可用 | 先选择一个已登记窗口。待登记的窗口需先点「登记窗口」。 |
| 接收窗口忙或身份未核实 | 打开原对话，确认它已空闲。核对项目、编号、绑定和宿主支持情况后再预览。 |
| Claude 原窗口打开超时 | 桌面可能已切到对话，收消息的进程仍未就绪。先按原请求号查结果。若明确无记录，切回原对话等加载完成，再核验原绑定和可发送状态。 |
| 已提交但送达不明 | 保留原请求号，在收件箱和原通道查证。不要换号重发。 |

<details>
<summary>独立安装 Windows 版与手动登记步骤</summary>

### 独立安装 Windows 版

[下载 Windows x64 安装包](https://github.com/xingtianxiang/ai-collab-beta/releases/download/v0.4.0-beta.4/ai-collab-0.4.0-beta.4-win-x64.exe) 后，先核对[发布页的 SHA-256](https://github.com/xingtianxiang/ai-collab-beta/releases/tag/v0.4.0-beta.4)。安装包暂未做代码签名，单位设备请遵循管理员规定。安装到当前用户，无需 Git 或单独安装 Node.js。

从桌面打开 **ai-collab Beta**，点「添加项目」，选择 Codex 使用的同一个目录。选中候选窗口，点「登记窗口」并核对编号。逐个登记后点「任务树侧屏」。后续绑定和预览可直接在启动器与任务树完成。

**已有窗口未列出时**，在启动器点「打开命令行」，输入 `powershell -NoProfile`。将第一行引号内的文字替换为所选会话的完整线程 ID，可从该会话链接中取得。每个窗口分别操作一次。

```powershell
$id = '替换为所选线程的完整 UUID'
node ..\desktop\window-sync.mjs --adopt $id --preview
```

核对预览中的宿主为 Codex、名称和 ID 均正确，状态为 `would-register` 时，再执行下列命令。已显示 `listed` 则只需执行第二行。如身份无法核实，先停下检查。

```powershell
node ..\desktop\window-sync.mjs --adopt $id
node lib/windows-cli.js tree --cached --text --project '替换为登记的项目名'
```

若要让两个窗口互相派工，回到启动器刷新清单，逐个确认并绑定接收窗口。每次发送前核对项目和目标，当前版本是否支持直发还取决于宿主版本和窗口状态。

**可选的项目约定**　希望 Codex 在协作时主动查重，可以把以下内容合并到该项目已有的 `AGENTS.md`，不用覆盖其他规则。短记自动恢复另需启用对应的钩子。

> 需要多窗口协作时，先查看当前项目的 ai-collab 名册和在办任务。已有负责人时优先续接原窗口。涉及其他窗口的绑定、发信、开窗和自动验收时，先核实授权和窗口身份。投递结果不明时按原请求号核查，不重复发送。

</details>

## 更多用法

插件提供 10 个工具，覆盖环境检查、项目接入、窗口查找和登记、名册、收件箱、打开界面、短记开关、任务预览和发送。详见[功能入口](plugins/ai-collab/skills/ai-collab/references/features.md)。

| 用途 | 入口 |
| --- | --- |
| 单窗记忆、恢复上下文 | 使用指南 → 任务记忆与个人短记 |
| 分组、层级、未读、进度、归档预演 | 任务树、工作台 |
| Claude 和 Codex 双向通信、收件箱、续派 | 登记与绑定、任务树、工作台 |
| 项目分工、目标、返修、接管、独立验收 | 工作台、命令行 |
| 小秘书、延后投递、精简交接、协作观察 | 添加项目时勾选试点项目，再按指南逐项启用 |
| 内置留言板、Vercel Board、订阅、公告、迁移 | 本机留言板、使用指南 |
| 人工检查、自动调度、自动验收、提示词评测 | 命令行、使用指南 |
| 共用记忆钩子、DSH 插件和桥接绑定 | 安装目录和使用指南中的可选接入 |

部分入口使用命令行。启动器的「打开命令行」已配好本程序自带的 Node.js。原有小秘书自动代收等试点功能限定一个名为 `ai-collab` 的项目。自动执行、钩子、会话绑定需分别配置。Claude 独立 CLI、DSH、外部网站与桥接服务按需另备。AI 调用使用你自己的账号、权限和额度。

## 数据与退出

这是一套本机工具。各电脑有各自的名册、历史和留言板。请勿把安装目录、账号凭据、对话正文或项目私有文件上传到此仓库。工作台仅监听本机，Vercel Board 由使用者手动打开，使用本机 4100 端口。

独立版卸载前按「使用指南」停用自己开启的调度、钩子和外部插件，再关闭程序，从 Windows「已安装的应用」移除。个人数据和布局会保留。

反馈时请附应用版本、宿主版本、操作步骤、预期和实际结果。请打码窗口名、项目路径和账号信息。

**插件数据范围**　首次启动会校验引擎和界面更新，安装到 `%LOCALAPPDATA%\AI-Collab Codex\0.4.0-beta.1`。此目录名沿用最早的引擎版本。更新前先退出启动器和任务树，关闭工作台。若涉及本机手动改过的程序文件，更新会停止。项目名册与独立版分开，同一 Windows 账号下的通道绑定和个人短记可共用。窗口查询读取本机默认 Codex 索引。工具返回的项目名、窗口名、编号及任务信息会进入当前对话。不要在公开反馈里附上这些内容。

自动短记默认关闭。按项目开启后，还需本人在 Codex 审阅、信任钩子。此后会处理该项目的会话开始和用户输入事件，相关短记可能进入对话。无需复制他人的 AGENTS.md。若单位禁用脚本，请遵循单位的管理要求。

卸载前先关闭已开启的自动化与界面，再在 Codex 插件管理中移除 ai-collab。移除插件不会清空引擎目录和用户目录下的 `.ai-collab`、`.ai-collab-personal`。切勿连同其他工具共用的数据一起删除。
