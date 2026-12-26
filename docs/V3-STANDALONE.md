# 深圳花牌 · 3Card Royale 1.3.0

Unzip the folder and open [index.html](index.html) in Chrome to play against Easy or Standard AI. For all opponents, run `node serve.cjs` from this folder and open <http://127.0.0.1:7333/>. Directions and the Tencent Penguin Island photo require an internet connection. The [photo credits](photos/README.md) list the license for each photograph.

**Mac 完整体验**　双击 `Start.command`，会在 Chrome 打开完整的本地站点。需要 Node.js 或 Python 3。使用时保留终端窗口，结束时按 Control+C。

**直接玩**　解压整个文件夹，用 Chrome 打开 [首页](index.html) 或 [牌桌](play.html)。无需账号、构建工具或 V1 文件。Chrome 的本地文件模式限制了 Worker，适合游玩休闲和标准 AI。高级对手在此模式下会提示并切换为可用的 AI。

**其他启动方式**　在这个目录运行 `node serve.cjs`，用 Chrome 打开 <http://127.0.0.1:7333/>。也可以用 `python3 -m http.server 7333 --bind 127.0.0.1`。需要换端口时运行 `node serve.cjs 7334`。按 Control+C 停止。全部 AI、牌面、字体、规则、概率数据和研究示例已在包内。腾讯企鹅岛的实景图、外部导航、源码和社区贡献链接需要联网。

**部署**　可直接把本目录的文件放到静态站点根目录或子目录。保留相对路径与文件名，正确返回 .mjs 的 JavaScript 和 .wasm 的 application/wasm 类型。首页为 index.html，实战为 play.html。旧的 about.html、brand.html、带种子或策略的 index.html 入口保留。保留固定站点地址，浏览器存档按来源隔离。

## 从 V1 继续

如果解压后有 `classic/` 目录，默认进入新版。可用页脚或牌桌设置中的「经典版」返回旧站，再通过「体验 V3」回来。独立包只包含新版，也支持以下导入流程。

1. 在旧牌桌「设置 → 记录」导出标准 1.0 的完整 JSON。原始文件包含双方手牌，请留在本地。
2. 在 V3「牌桌 → 设置 → 开局与记录」里选「从文件导入」。同一来源有旧存档时也可直接选「复制本机经典版进度」。
3. 核对局数和种子，选择「复制并打开」。只覆盖 V3 上次导入的副本。V1 和 V3 自由对局、每日同局、练习、同局挑战独立保存。以后在同一菜单选择「继续副本」。
4. V3 也可在同一菜单「下载私人备份」，在新设备上选「从文件导入」。备份含双方手牌。缺失关键记录的旧存档无法生成完整备份。
5. 公开记录用于分享，已移除私有牌和种子，无法当作完整存档回读。冲 A 的机会与结算遵循 1.0 规则。

## 入口

[三种练习](index.html#lesson) · [完整规则](rules.html) · [深圳五十二景](deck.html?view=all) · [设计系统](design-system.html) · [AI 竞技场](arena.html) · [概率研究](probability.html) · [强化学习](rl.html)

首次建议进自由对局试试「设置 → 对手」。同局挑战、练习、每日和导入的副本固定使用标准 AI。回看时打开对局日志，点已结算的一手即可试算其他出法。两手以上支持拖动进度与连续播放。还没开打时，可在「设置 → 开局与记录 → 示例回放」查看标准版示范局。

此版本面向标准规则玩家。旧实验规则、研究训练工具与各语言 SDK 的源码工程仍由原仓库维护。
