# 3Card Royale · 深圳花牌

**English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md)

[![Watch the 60-second 3Card Royale trailer in English](assets/trailer-cover.jpg?v=c7abfe8f3c9a)](https://lucienzhu.github.io/3card-royale/assets/3card-royale-trailer.mp4?v=257d78aa4474)

**Two players. Three cards. One wild twist.**

3Card Royale, also known as **Shenzhen Flower Cards**, is a duel played with a standard deck. Each wound gives you a face-up card. It might be the ace you need to strike back.

[**Play now ↗**](https://lucienzhu.github.io/3card-royale/?lang=en) · [Try a hand](https://lucienzhu.github.io/3card-royale/play.html?lang=en&lesson=aces&start=1) · [Rules](https://lucienzhu.github.io/3card-royale/rules.html?lang=en) · [Explore the deck](https://lucienzhu.github.io/3card-royale/deck.html?lang=en&view=all) · [Classic](https://lucienzhu.github.io/3card-royale/classic/?lang=en)

## The game

1. Deal eight cards each. Most plays use three cards. You can mix cards from your hand with wound cards. In the first game, the wild two of hearts can turn a pair of aces into three of a kind.
2. Each point you win on attack deals a wound. Each point you win on defense earns a swap. Played wound cards are replaced, so your wound count stays the same.
3. Switch roles. After both players attack, refill to eight. At five wounds you lose the game. The winner climbs by the difference in wounds.

Race from 2 to Ace. Win your own Ace game to take the match.

[Standard rules 1.0.0](docs/RULES.md) · [Printable rules (PDF)](https://lucienzhu.github.io/3card-royale/v3/rules-print.en.pdf)

## AI and research

Free Play starts against Standard AI. Switch opponents in **Settings → Opponent**. Godlike can see your hand, so it’s excluded from the public-information leaderboard.

[Challenge an AI](https://lucienzhu.github.io/3card-royale/arena.html?lang=en) · [Strategy lab](https://lucienzhu.github.io/3card-royale/rl.html?lang=en) · [Train your own AI](training/README.md)

<details>
<summary>Models and benchmarks</summary>

Each model learned by imitating SDK Code AI over 10,000 games. The win rates below come from 1,000 games per model against the browser’s Code AI, with matched seeds and swapped seats.

| Neural policy | Hidden layers | Parameters | ONNX | Wins vs Code AI |
| --- | --- | ---: | ---: | ---: |
| Whole-move scoring | 256 → 128 | 137,729 | 0.55 MB | 42.6% |
| Autoregressive | 256 → 128 | 228,929 | 0.92 MB | 23.9% |

- [Action protocol and Gym](docs/ACTIONS.md) · [RL environment](docs/RL.md)
- [Models and evidence](docs/MODEL.md) · [Complete benchmark](docs/experiments/complete-baseline/README.md)
- Training: [whole-move scoring](training/README.md) · [autoregressive](training/structured/README.md)
- [Submit a JS or ONNX policy](policies/README.md) · [Rating method](arena/README.md)

</details>

## Local preview

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/?lang=en)

The SDK supports JavaScript/TypeScript, Python, Rust and C++17. The Gym environment supports single games and full matches.

[SDK setup](docs/SDK.md) · [Contributing](docs/CONTRIBUTING.md) · [Game tests](docs/GAMETEST.md)

## Design and license

Each card shows a different view of Shenzhen. Look for the city flower, bougainvillea, in all 52.

[Design system](https://lucienzhu.github.io/3card-royale/design-system.html?lang=en#identity) · [Photo credits and licenses](v3/photos/README.md) · [Feedback](https://github.com/lucienzhu/3card-royale/issues/new/choose)

Code, rules and original illustrations are available under the [MIT license](LICENSE).
