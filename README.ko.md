# 3Card Royale · 深圳花牌

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md)

[![3Card Royale 영어 예고편 보기 (60초)](assets/trailer-cover.jpg?v=c7abfe8f3c9a)](https://lucienzhu.github.io/3card-royale/assets/3card-royale-trailer.mp4?v=257d78aa4474)

**카드 한 벌. 두 사람. 세 장으로 꽃을 피우세요.**

3Card Royale(**Shenzhen Flower Cards**)은 일반 트럼프 한 벌로 둘이서 즐기는 게임입니다. 피해를 1점 받을 때마다 다음 반격에 쓸 수 있는 공개 카드가 한 장 늘어납니다.

[**대결 시작 ↗**](https://lucienzhu.github.io/3card-royale/?lang=ko) · [첫 수 연습](https://lucienzhu.github.io/3card-royale/play.html?lang=ko&lesson=aces&start=1) · [게임 규칙](https://lucienzhu.github.io/3card-royale/rules.html?lang=ko) · [카드 도감](https://lucienzhu.github.io/3card-royale/deck.html?lang=ko&view=all) · [클래식](https://lucienzhu.github.io/3card-royale/classic/?lang=ko)

## 게임 방법

1. 각자 8장으로 시작해 손패와 피해 카드에서 보통 3장을 냅니다. 첫 게임에서는 하트 2가 와일드카드라 A 두 장과 함께 트리플을 만들 수 있습니다.
2. 공격에서 이긴 점수만큼 피해를 주고, 방어에서 이긴 점수만큼 카드를 교환할 수 있습니다. 쓴 피해 카드는 다시 채워지므로 피해는 줄지 않습니다.
3. 공수를 바꿔 각각 한 번씩 공격한 후 손패를 8장으로 채웁니다. 먼저 피해 5점을 받으면 패배하고 승자는 피해 차이만큼 올라갑니다.

2에서 A까지 올라 내 A 게임에서 이기면 최종 승리합니다.

[표준 규칙 1.0.0](docs/RULES.ko.md) · [규칙 요약 PDF](https://lucienzhu.github.io/3card-royale/v3/rules-print.ko.pdf)

## AI와 연구

자유 대국에서 **설정 → 상대**로 AI를 바꿉니다. 기본값은 보통입니다. 패 공개 AI는 내 손패를 볼 수 있어 공개 정보 순위에서 제외됩니다.

[AI에 도전](https://lucienzhu.github.io/3card-royale/arena.html?lang=ko) · [전략 실험실](https://lucienzhu.github.io/3card-royale/rl.html?lang=ko) · [나만의 AI 훈련하기](docs/GUIDE.ko.md#training)

<details>
<summary>모델 및 평가</summary>

두 모델은 각각 SDK Code AI의 10,000게임을 모방 학습했습니다. 아래 승률은 같은 시드로 자리를 바꿔 가며 브라우저 Code AI와 모델별로 1,000게임씩 대결한 결과입니다.

| 정책 | 은닉층 | 파라미터 | ONNX | Code AI 상대 승률 |
| --- | --- | ---: | ---: | ---: |
| 전체 수 점수화 | 256 → 128 | 137,729 | 0.55 MB | 42.6% |
| 자기회귀 | 256 → 128 | 228,929 | 0.92 MB | 23.9% |

- [기술 가이드: SDK·액션·Gym](docs/GUIDE.ko.md)
- [모델과 평가](docs/GUIDE.ko.md#models) · [전체 평가 기록(영어)](docs/experiments/complete-baseline/README.md)
- [학습과 재현](docs/GUIDE.ko.md#training) · [JS / ONNX 정책 제출](docs/GUIDE.ko.md#arena)

</details>

## 로컬 미리보기

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

열기 [http://127.0.0.1:8000/](http://127.0.0.1:8000/?lang=ko)

SDK는 JavaScript / TypeScript, Python, Rust, C++17을 지원합니다. Gym은 개별 게임과 전체 매치 작업을 제공합니다. [개발 및 검증](docs/GUIDE.ko.md#contribute)을 참고하세요.

## 디자인과 라이선스

카드 52장에 담긴 선전의 풍경 52곳에서 시화인 부겐빌레아를 찾아보세요.

[디자인 시스템](https://lucienzhu.github.io/3card-royale/design-system.html?lang=ko#identity) · [사진 출처 및 라이선스](v3/photos/README.md) · [의견 보내기](https://github.com/lucienzhu/3card-royale/issues/new/choose)

코드, 규칙, 원본 일러스트에는 [MIT 라이선스](LICENSE)가 적용됩니다.
