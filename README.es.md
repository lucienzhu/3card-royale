# 3Card Royale · 深圳花牌

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español**

[![Ver el tráiler de 3Card Royale en inglés (60 segundos)](assets/trailer-cover.jpg?v=c7abfe8f3c9a)](https://lucienzhu.github.io/3card-royale/assets/3card-royale-trailer.mp4?v=4d8a5eb9c16a)

**Una baraja. Dos personas. Tres cartas. Hazlas florecer.**

3Card Royale, también conocido como **Shenzhen Flower Cards**, se juega entre dos con una baraja de 52 cartas. Cada punto de daño te da una carta visible que puedes usar para contraatacar.

[**Jugar ↗**](https://lucienzhu.github.io/3card-royale/?lang=es) · [Probar una mano](https://lucienzhu.github.io/3card-royale/play.html?lang=es&lesson=aces&start=1) · [Reglas](https://lucienzhu.github.io/3card-royale/rules.html?lang=es) · [Ver la baraja](https://lucienzhu.github.io/3card-royale/deck.html?lang=es&view=all) · [Clásico](https://lucienzhu.github.io/3card-royale/classic/?lang=es)

## El juego

1. Reparte ocho cartas a cada persona. Normalmente juegas tres, combinando cartas de la mano y de daño. En el primer juego, el dos de corazones es comodín y puede completar un trío de ases.
2. Cada punto de ventaja al atacar causa un daño. Al defender, te da un cambio. Las cartas de daño se reponen al usarlas y el daño se mantiene.
3. Se invierten los papeles. Tras ambos ataques, cada jugador repone su mano hasta tener ocho cartas. Quien llega a cinco de daño pierde el juego. El ganador sube tantos niveles como la diferencia de daño.

Sube del 2 al as y gana tu propio juego de as para llevarte la partida.

[Reglas estándar 1.0.0](docs/RULES.es.md) · [Guía rápida (PDF)](https://lucienzhu.github.io/3card-royale/v3/rules-print.es.pdf)

## IA e investigación

En el juego libre, elige **Ajustes → Rival**. La opción inicial es Normal. La IA omnisciente ve tu mano y queda fuera de la clasificación de información pública.

[Desafiar a una IA](https://lucienzhu.github.io/3card-royale/arena.html?lang=es) · [Laboratorio de estrategias](https://lucienzhu.github.io/3card-royale/rl.html?lang=es) · [Entrenar tu propia IA](docs/GUIDE.es.md#training)

<details>
<summary>Modelos y resultados</summary>

Cada modelo aprendió por imitación en 10 000 juegos de SDK Code AI. Las tasas de victoria corresponden a 1000 juegos por modelo contra Code AI del navegador, con las mismas semillas y posiciones alternadas.

| Política neuronal | Capas ocultas | Parámetros | ONNX | Victorias frente a Code AI |
| --- | --- | ---: | ---: | ---: |
| Puntuación de jugadas completas | 256 → 128 | 137.729 | 0,55 MB | 42,6 % |
| Autorregresiva | 256 → 128 | 228.929 | 0,92 MB | 23,9 % |

- [Guía técnica: SDK, acciones y Gym](docs/GUIDE.es.md)
- [Modelos y evaluación](docs/GUIDE.es.md#models) · [Evaluación completa (inglés)](docs/experiments/complete-baseline/README.md)
- [Entrenamiento y reproducción](docs/GUIDE.es.md#training) · [Enviar una política JS / ONNX](docs/GUIDE.es.md#arena)

</details>

## Vista previa local

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Abrir [http://127.0.0.1:8000/](http://127.0.0.1:8000/?lang=es)

El SDK incluye JavaScript / TypeScript, Python, Rust y C++17. Gym admite juegos individuales y encuentros completos. Consulta [desarrollo y validación](docs/GUIDE.es.md#contribute).

## Diseño y licencia

Cada carta muestra un lugar de Shenzhen. Busca la buganvilla, la flor de la ciudad, en las 52 ilustraciones.

[Sistema de diseño](https://lucienzhu.github.io/3card-royale/design-system.html?lang=es#identity) · [Créditos y licencias de las fotos](v3/photos/README.md) · [Comentarios](https://github.com/lucienzhu/3card-royale/issues/new/choose)

El código, las reglas y las ilustraciones originales se publican con [licencia MIT](LICENSE).
