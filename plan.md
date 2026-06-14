## Plan: Completar Splashdown Duel

TL;DR: El camino más seguro es separar el problema visual de la piscina del resto del juego. Primero se resuelve la apariencia de la escena con una solución inmediata en código y, en paralelo, se corrige el asset para no depender de materiales/texturas rotas. Después se avanza por fases hacia un loop jugable: agua y stamina, balón y colisiones, input y jugadores, scoring y HUD, y finalmente habilidades y pulido.

**Steps**
1. Alinear el estado actual de la escena con el documento de diseño en GAME.md y fijar una meta de corto plazo: “escena legible + base jugable mínima”. Esto depende de confirmar que PoolScene es el punto de arranque y que Game solo orquesta el loop.
2. Resolver el problema visual de la piscina por dos carriles en paralelo:
   - Carril rápido: añadir un fallback visual en PoolScene para que la piscina no dependa de texturas faltantes ni de la extensión glTF problemática.
   - Carril de asset pipeline: reexportar o rehacer swimming_pool.glb para que use materiales compatibles con Three.js y texturas embebidas o bien un material estándar simple.
   El objetivo aquí no es perfección visual, sino dejar la escena estable y representativa.
3. Integrar WaterSurface en la escena para recuperar profundidad visual y dar una base clara de agua animada. Esto debe hacerse solo después de que la piscina deje de verse rota, para evitar mezclar síntomas.
4. Convertir types.ts en el lugar donde se centralicen las constantes de juego y los tipos que faltan para fases posteriores: fase de juego, estado de posesión/toques, estado de stamina y parámetros básicos de movimiento.
5. Crear el esqueleto de GameState y, si hace falta, InputManager como siguientes capas de control. La prioridad es que el juego pueda representar estado y entrada de forma independiente de la escena.
6. Implementar la primera rebanada jugable del movimiento: nadar, gastar stamina y recuperar flotando. Esta fase debe dejar un movimiento básico verificable antes de añadir salto o balón.
7. Añadir la física del super-salto desde estado sumergido como condición necesaria para el sistema de puntuación. Esta pieza depende de que el estado de jugador y stamina ya existan.
8. Introducir el balón y su sistema de colisiones básico: rebotes, posesión simple y separación aire/agua. Sin esto no se puede validar la regla de tres toques ni el scoring real.
9. Implementar la regla de los 3 toques, las End Zones y la condición de victoria a 5 goles. Esta es la primera versión completa del loop competitivo.
10. Montar HUD y lectura de estado para score, stamina y toques. El HUD debe llegar después de que el estado de juego sea estable, para evitar rehacer el flujo visual varias veces.
11. Añadir personajes, habilidades y balance: Andres, Yasser y Esteban. Esto debe venir después del núcleo jugable porque introduce estados especiales y requiere equilibrio fino.
12. Cerrar con audio, partículas, ajustes de cámara y pulido de UX. Esta fase es deliberadamente la última para no bloquear el progreso del core loop.

**Relevant files**
- c:\Users\Tarma\Documents\Projects\splashdown\GAME.md — fuente de verdad del diseño, reglas y fases.
- c:\Users\Tarma\Documents\Projects\splashdown\src\scene\PoolScene.ts — punto actual de escena, iluminación, carga de modelos y primer lugar para el fallback visual.
- c:\Users\Tarma\Documents\Projects\splashdown\src\scene\WaterSurface.ts — superficie de agua ya escrita y todavía no integrada.
- c:\Users\Tarma\Documents\Projects\splashdown\src\Game.ts — loop principal; útil para decidir cómo crecer sin mezclar lógica de juego y render.
- c:\Users\Tarma\Documents\Projects\splashdown\src\types.ts — sitio natural para constantes y tipos compartidos.
- c:\Users\Tarma\Documents\Projects\splashdown\src\main.ts — punto de arranque de la aplicación.

**Verification**
1. Validar visualmente que la piscina ya no depende de materiales grises por defecto y que la escena se ve intencional, no rota.
2. Comprobar que WaterSurface aparece y anima correctamente sin romper cámara, luces ni sombras.
3. Verificar que el loop de juego sigue estable tras los cambios de escena y que no aparecen errores de carga en consola.
4. A medida que se agreguen sistemas, validar cada fase con el comportamiento mínimo esperado: stamina visible, salto reproducible, balón controlable, scoring medible y HUD sincronizado.

**Decisions**
- La mejor estrategia inicial no es solo repintar la piscina, sino combinar un fallback visual inmediato con una corrección del asset en paralelo.
- No conviene intentar resolver toda la jugabilidad antes de estabilizar la escena, porque el problema actual de apariencia puede confundir la lectura del resto del progreso.
- El scope de este plan excluye IA avanzada y balance fino hasta que exista una versión jugable base.

**Further Considerations**
1. ¿Prefieres que el arreglo de la piscina sea puramente por código en Three.js, o quieres reservar tiempo para rehacer el GLB en Blender y dejarlo correcto desde el pipeline?
2. ¿Quieres que el próximo paso sea atacar primero la parte visual de la escena o empezar ya con GameState/InputManager para desbloquear mecánicas?
