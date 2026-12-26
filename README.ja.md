# 3Card Royale · 深圳花牌

[English](README.md) · [简体中文](README.zh-CN.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md)

[![3Card Royale の英語版予告編を見る（60秒）](assets/trailer-cover.jpg?v=c7abfe8f3c9a)](https://lucienzhu.github.io/3card-royale/assets/3card-royale-trailer.mp4?v=257d78aa4474)

**ひと組のトランプ。ふたり。3枚で、花を咲かせよう。**

3Card Royale（**Shenzhen Flower Cards**）はトランプ1組で遊べる2人用ゲームです。ダメージを受けるたびに、次の反撃に使える公開札が1枚増えます。

[**対戦する ↗**](https://lucienzhu.github.io/3card-royale/?lang=ja) · [最初の一手を試す](https://lucienzhu.github.io/3card-royale/play.html?lang=ja&lesson=aces&start=1) · [ルール](https://lucienzhu.github.io/3card-royale/rules.html?lang=ja) · [カード図鑑](https://lucienzhu.github.io/3card-royale/deck.html?lang=ja&view=all) · [クラシック版](https://lucienzhu.github.io/3card-royale/classic/?lang=ja)

## 遊び方

1. 手札は8枚。通常は手札とダメージ札から計3枚を出します。初戦のハートの2はワイルド。Aが2枚あれば、3枚にできます。
2. 攻撃で1点勝つごとに相手に1ダメージ。防御で1点勝つごとに1回交換できます。使ったダメージ札は補充され、ダメージは減りません。
3. 攻守を交代し、両者が1回ずつ攻撃したら手札を8枚に戻します。先に5ダメージを受けると負け。勝者はダメージ差だけ昇級します。

2からAへ。自分のA戦に勝てばマッチの勝利です。

[標準ルール 1.0.0](docs/RULES.ja.md) · [ルール早見表（PDF）](https://lucienzhu.github.io/3card-royale/v3/rules-print.ja.pdf)

## AIと研究

自由対戦の「設定 → 対戦相手」でAIを選べます。初期設定は「標準」です。相手の手札が見える「手札公開」は公開情報ランキングの対象外です。

[AIに挑戦](https://lucienzhu.github.io/3card-royale/arena.html?lang=ja) · [戦略ラボ](https://lucienzhu.github.io/3card-royale/rl.html?lang=ja) · [自分のAIを学習させる](docs/GUIDE.ja.md#training)

<details>
<summary>モデルと評価</summary>

両モデルはそれぞれ10,000ゲーム分の SDK Code AI の行動を模倣して学習しました。勝率はブラウザー版 Code AI と、同じシードで座席を入れ替えて各1,000ゲーム対戦した結果です。

| 方策 | 隠れ層 | パラメーター | ONNX | Code AIへの勝率 |
| --- | --- | ---: | ---: | ---: |
| 手全体のスコアリング | 256 → 128 | 137,729 | 0.55 MB | 42.6% |
| 自己回帰 | 256 → 128 | 228,929 | 0.92 MB | 23.9% |

- [技術ガイド：SDK・アクション・Gym](docs/GUIDE.ja.md)
- [モデルと評価](docs/GUIDE.ja.md#models) · [全評価記録（英語）](docs/experiments/complete-baseline/README.md)
- [学習と再現](docs/GUIDE.ja.md#training) · [JS / ONNX方策の投稿](docs/GUIDE.ja.md#arena)

</details>

## ローカルでのプレビュー

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

開く [http://127.0.0.1:8000/](http://127.0.0.1:8000/?lang=ja)

SDKはJavaScript / TypeScript、Python、Rust、C++17に対応。Gymでは単独ゲームとマッチ全体を扱えます。[開発・検証](docs/GUIDE.ja.md#contribute)をご覧ください。

## デザインとライセンス

52枚のカードに深圳の52の風景。どの絵にも市花のブーゲンビリアが隠れています。

[デザインシステム](https://lucienzhu.github.io/3card-royale/design-system.html?lang=ja#identity) · [写真の出典とライセンス](v3/photos/README.md) · [フィードバック](https://github.com/lucienzhu/3card-royale/issues/new/choose)

コード、ルール、オリジナルイラストには [MIT ライセンス](LICENSE) が適用されます。
