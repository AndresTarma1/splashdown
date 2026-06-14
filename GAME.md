# Splashdown Duel

Deporte arcade 2.5D híbrido (voleibol acuático + waterpolo + fútbol americano) con cámara lateral fija. 1v1 en piscina.

## Cómo se gana

Partido a **5 goles**. El primer jugador en llegar a 5 anotaciones gana.

## Reglas para anotar

Tres condiciones simultáneas:
1. Balón en el aire sobre la **End Zone** rival
2. Jugador en el aire (**super-salto** desde sumergido)
3. Caer dentro de la End Zone con el balón

## Regla de los 3 toques

Cada posesión: máximo 3 toques antes de enviar el balón al campo rival.
- **Toque 1** — Recepción (controlar el balón que viene)
- **Toque 2** — Colocación (posicionarse o pasar)
- **Toque 3** — Remate ofensivo (obligatorio hacia End Zone rival)

El contador se reinicia al cruzar la red en un pase aéreo o al iniciar nuevo rally.

## Defensa

- **Bloqueo en la red**: Detener el remate antes de que cruce
- **Tackle en el agua**: Quitar el balón al rival en su campo. Si fallas, queda libre cerca de tu End Zone

## Stamina

Nadar rápido gasta stamina. Flotar la recupera. Sin stamina: velocidad máxima al 40%.

## Personajes

### Andres (Flaco, ágil)
- Velocidad: ★★★★★ | Stamina: ★★ | Salto: ★★★★ | Tackle: ★★
- **Habilidad**: *Caffeine Rush* — 6s de stats potenciados (+40% vel, ×3 recuperación, +salto). Cooldown 20s. Crash post-efecto: stamina al 20%

### Yasser (Fuerte, lento)
- Velocidad: ★★★ | Stamina: ★★★★★ | Salto: ★★★ | Tackle: ★★★★★
- **Habilidad**: *Avalancha* — Tackle con +50% ventana de acierto, lanza al rival y lo aturde 1.5s

### Esteban (Balanceado)
- Velocidad: ★★★★ | Stamina: ★★★★ | Salto: ★★★★ | Tackle: ★★★
- **Habilidad**: *Táctico* — Ve el contador de toques rival y anticipa 0.5s la caída del balón

## Controles (actuales)

| Acción | Jugador 1 | Jugador 2 | Gamepad |
|---|---|---|---|
| Moverse | WASD | Flechas | Stick izq |
| Saltar | Espacio | Numpad0 | Botón A |
| Tocar balón | E | Numpad1 | Botón B |
| Tackle | Q | Numpad2 | Botón X |
| Habilidad | F | Numpad3 | Botón Y |
| Servicio | Enter | Enter | - |

## Stack técnico

- **Bundler**: Vite 8
- **Lenguaje**: TypeScript 6
- **Motor 3D**: Three.js r184
- **Input**: Keyboard + Gamepad API
- **HUD**: CSS2DRenderer
- **Audio**: Web Audio API nativa

## Arquitectura

```
src/
├── main.ts              ← Entry point
├── Game.ts              ← Game loop update(dt) / render()
├── types.ts             ← Constantes y tipos
├── GameState.ts         ← Estado centralizado (score, fase)
├── InputManager.ts      ← Input abstracto (teclado + gamepad)
├── entities/
│   ├── CharacterTypes.ts ← Stats de personajes
│   ├── Player.ts         ← Jugador (stamina, toques, tackle)
│   └── Ball.ts           ← Balón con física aire/agua
├── physics/
│   ├── WaterPhysics.ts   ← Física de agua custom
│   └── CollisionSystem.ts ← Colisiones y End Zones
├── scene/
│   ├── PoolScene.ts      ← Escena con modelos GLB, luces, cámara
│   └── WaterSurface.ts   ← Superficie de agua con shader
├── ui/
│   └── HUD.ts            ← CSS2DRenderer con score, stamina, toques
└── audio/
    └── AudioManager.ts   ← Web Audio API
```

## Assets

- `public/assets/swimming_pool.glb` — Piscina
- `public/assets/gymnasium.glb` — Gimnasio (escenario)
- `public/assets/persons/YasserFinal.glb` — Yasser con animación "Nadar"

## Estado del proyecto

| Fase | Estado |
|---|---|
| 0 — Fundamentos (escena, cámara, game loop, modelos GLB) | ✅ Completo |
| 1 — Física del agua, stamina, super-salto | 🔄 Pendiente |
| 2 — Balón, toques, colisiones | ⏳ Pendiente |
| 3 — Jugadores, controles, habilidades | ⏳ Pendiente |
| 4 — Lógica de juego, UI, HUD, End Zones | ⏳ Pendiente |
| 5 — Audio, efectos, partículas | ⏳ Pendiente |
| 6 — IA, generación procedural, balance | ⏳ Pendiente |

## Problemas conocidos

- `image.png` — El modelo `swimming_pool.glb` referencia texturas externas que no se incluyeron. En Three.js los materiales sin textura se ven grises/blancos. Pendiente de exportar el GLB con texturas embebidas desde Blender.
- `KHR_materials_pbrSpecularGlossiness` — El modelo usa esta extensión de glTF que Three.js no soporta nativamente. Puede afectar la apariencia de los materiales.
