# 深圳花牌 · 3Card Royale

[English](README.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md)

[![观看《深圳花牌》60 秒英文预告片](assets/trailer-cover.jpg?v=c7abfe8f3c9a)](https://lucienzhu.github.io/3card-royale/assets/3card-royale-trailer.mp4?v=257d78aa4474)

**一副牌，两个人，三张牌，打出花。**

深圳花牌（Shenzhen Flower Cards）用一副普通扑克牌就能玩。每受一伤，你就多一张明牌。它也许正是你反攻时缺的那张 A。

[**开始对局 ↗**](https://lucienzhu.github.io/3card-royale/?lang=zh-CN) · [试打第一手](https://lucienzhu.github.io/3card-royale/play.html?lang=zh-CN&lesson=aces&start=1) · [玩法规则](https://lucienzhu.github.io/3card-royale/rules.html?lang=zh-CN) · [牌面图鉴](https://lucienzhu.github.io/3card-royale/deck.html?lang=zh-CN&view=all) · [经典版](https://lucienzhu.github.io/3card-royale/classic/?lang=zh-CN)

## 玩法

1. 每人摸 8 张，通常出 3 张。手牌和伤牌能一起打。首局红桃 2 百搭，能和两张 A 凑成三炸。
2. 进攻每赢 1 分，对手受 1 伤。防守每赢 1 分，你可以换一次牌。打出的伤牌会补回，伤势不减。
3. 交换攻守。双方各攻一次后，手牌补到 8 张。先满 5 伤输掉本局，赢家按伤势差升级。

从 2 升到 A，赢下自己的 A 局，就开花了。

[标准规则 1.0.0](docs/RULES.zh-CN.md) · [规则卡 PDF](https://lucienzhu.github.io/3card-royale/v3/rules-print.zh-CN.pdf)

## AI 与研究

自由对局默认挑战标准 AI，可在「设置 → 对手」中切换。明牌 AI 能看到你的手牌，不参加公开信息天梯。

[挑战天梯 AI](https://lucienzhu.github.io/3card-royale/arena.html?lang=zh-CN) · [策略实验室](https://lucienzhu.github.io/3card-royale/rl.html?lang=zh-CN) · [训练自己的 AI](training/README.md)

<details>
<summary>模型与评测</summary>

两个模型各用 10,000 局 SDK Code AI 对局做模仿学习。表中胜率来自与网页 Code AI 的 1,000 局对战，双方使用相同种子并交换座位。

| 模型 | 隐藏层 | 参数 | ONNX | 对 Code AI 胜率 |
| --- | --- | ---: | ---: | ---: |
| 整手评分 | 256 → 128 | 137,729 | 0.55 MB | 42.6% |
| 自回归 | 256 → 128 | 228,929 | 0.92 MB | 23.9% |

- [动作协议与 Gym](docs/ACTIONS.md) · [RL 环境](docs/RL.zh-CN.md)
- [模型与证据](docs/MODEL.zh-CN.md) · [完整评测](docs/experiments/complete-baseline/README.md)
- 训练[整手评分模型](training/README.md) · [自回归](training/structured/README.md)
- [提交 JS 或 ONNX 策略](policies/README.md) · [评分方法](arena/README.md)

</details>

## 本地预览

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/?lang=zh-CN)

SDK 支持 JavaScript/TypeScript、Python、Rust 和 C++17。Gym 可运行单局或整场比赛。

[SDK 安装](docs/SDK.md) · [参与开发](docs/CONTRIBUTING.md) · [对局验证](docs/GAMETEST.md)

## 设计与许可

52 张牌，52 处深圳风景。每幅画里都藏着市花三角梅。

[设计系统](https://lucienzhu.github.io/3card-royale/design-system.html?lang=zh-CN#identity) · [实景照片与授权](v3/photos/README.md) · [反馈](https://github.com/lucienzhu/3card-royale/issues/new/choose)

代码、规则和原创插画采用 [MIT 许可](LICENSE)。
