import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ConfigJuego, ModoJuego, Personaje } from "../types";

// ---------------------------------------------------------------------------
// Character data
// ---------------------------------------------------------------------------

const RUTAS_PERSONAJE: Record<Personaje, string> = {
  andres:  "/assets/persons/Andres.glb",
  yasser:  "/assets/persons/Yasser.glb",
  esteban: "/assets/persons/Esteban.glb",
};

interface InfoPersonaje {
  id: Personaje;
  nombre: string;
  tagline: string;
  color: string;
  stats: { VEL: number; POT: number; RES: number; SAL: number };
}

const PERSONAJES: InfoPersonaje[] = [
  {
    id: "andres",
    nombre: "ANDRES",
    tagline: "Velocista",
    color: "#4af",
    stats: { VEL: 10, POT: 5, RES: 4, SAL: 10 },
  },
  {
    id: "yasser",
    nombre: "YASSER",
    tagline: "Poderoso",
    color: "#f64",
    stats: { VEL: 3, POT: 10, RES: 10, SAL: 3 },
  },
  {
    id: "esteban",
    nombre: "ESTEBAN",
    tagline: "Preciso",
    color: "#4d8",
    stats: { VEL: 6, POT: 7, RES: 7, SAL: 6 },
  },
];

// ---------------------------------------------------------------------------
// Mini 3D preview
// ---------------------------------------------------------------------------

function iniciarPrevia3D(canvas: HTMLCanvasElement, personaje: Personaje): void {
  const w = canvas.width;
  const h = canvas.height;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
  camera.position.set(0, 1.0, 3.2);
  camera.lookAt(0, 0.8, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const dir = new THREE.DirectionalLight(0xffffff, 1.6);
  dir.position.set(2, 5, 3);
  scene.add(dir);

  const loader = new GLTFLoader();
  loader.load(
    RUTAS_PERSONAJE[personaje],
    (glb) => {
      const model = glb.scene;

      // Center and ground model
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      model.position.y += size.y / 2;

      // Scale so it fits nicely in the canvas
      const scale = 1.8 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(scale);

      scene.add(model);

      let mixer: THREE.AnimationMixer | null = null;
      if (glb.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);
        const clip =
          glb.animations.find((a) => /flotar|idle|swim|float/i.test(a.name)) ??
          glb.animations[0];
        mixer.clipAction(clip).play();
      }

      const clock = new THREE.Clock();
      const animate = () => {
        requestAnimationFrame(animate);
        const dt = clock.getDelta();
        mixer?.update(dt);
        model.rotation.y += 0.007;
        renderer.render(scene, camera);
      };
      animate();
    },
    undefined,
    (err) => {
      console.warn(`[MenuPrincipal] No se pudo cargar ${RUTAS_PERSONAJE[personaje]}`, err);
    },
  );
}

// ---------------------------------------------------------------------------
// CSS
// ---------------------------------------------------------------------------

const CSS = `
  #main-menu {
    position: fixed; inset: 0;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    background: #0a0a0a;
    color: #eee;
    z-index: 9999;
    gap: 24px;
    overflow-y: auto;
    padding: 24px 12px;
  }

  #main-menu .menu-title {
    font-size: clamp(1.8rem, 5vw, 3rem);
    font-weight: bold;
    letter-spacing: 8px;
    text-transform: uppercase;
    color: #eee;
    border-bottom: 3px solid #eee;
    padding-bottom: 8px;
    margin: 0;
  }
  #main-menu .menu-sub {
    font-size: 0.7rem;
    letter-spacing: 4px;
    text-transform: uppercase;
    color: #444;
    margin-top: -18px;
  }

  /* Mode selector */
  #main-menu .mode-row {
    display: flex; gap: 0;
    border: 2px solid #333;
  }
  #main-menu .mode-btn {
    padding: 8px 22px;
    border: none; border-right: 1px solid #333;
    background: #111;
    color: #555;
    font-size: 0.75rem;
    font-weight: bold;
    cursor: pointer;
    letter-spacing: 2px;
    text-transform: uppercase;
    transition: background 0.12s, color 0.12s;
  }
  #main-menu .mode-btn:last-child { border-right: none; }
  #main-menu .mode-btn:hover  { color: #ccc; background: #1a1a1a; }
  #main-menu .mode-btn.selected { background: #eee; color: #000; }

  /* Players row */
  #main-menu .players-row {
    display: flex; gap: 32px; flex-wrap: wrap; justify-content: center;
  }
  #main-menu .player-section {
    display: flex; flex-direction: column; align-items: center; gap: 8px;
  }
  #main-menu .player-label {
    font-size: 0.7rem; font-weight: bold;
    letter-spacing: 4px; text-transform: uppercase; color: #555;
  }
  #main-menu .chars-grid {
    display: flex; gap: 10px;
  }

  /* Character card */
  #main-menu .char-card {
    width: 130px;
    border: 2px solid #2a2a2a;
    background: #111;
    cursor: pointer;
    text-align: center;
    transition: border-color 0.15s;
    overflow: hidden;
    display: flex; flex-direction: column;
  }
  #main-menu .char-card:hover  { border-color: #555; }
  #main-menu .char-card.selected { border-color: var(--char-color, #eee); }

  /* 3D canvas area */
  #main-menu .char-preview {
    width: 100%;
    aspect-ratio: 4 / 5;
    background: #0d0d0d;
    border-bottom: 1px solid #2a2a2a;
    overflow: hidden;
    display: flex; align-items: center; justify-content: center;
  }
  #main-menu .char-preview canvas {
    width: 100% !important;
    height: 100% !important;
    display: block;
  }

  /* Name / tagline */
  #main-menu .char-info {
    padding: 8px 8px 4px;
    border-bottom: 1px solid #1a1a1a;
  }
  #main-menu .char-name {
    font-size: 0.75rem; font-weight: bold;
    letter-spacing: 2px; color: var(--char-color, #eee);
    text-transform: uppercase;
  }
  #main-menu .char-tagline {
    font-size: 0.6rem; color: #555;
    letter-spacing: 1px; margin-top: 2px;
  }

  /* Stats */
  #main-menu .char-stats {
    padding: 6px 10px 10px;
    display: flex; flex-direction: column; gap: 4px;
  }
  #main-menu .stat-row {
    display: flex; align-items: center; gap: 6px;
  }
  #main-menu .stat-key {
    font-size: 0.58rem; color: #555;
    letter-spacing: 1px; width: 28px; flex-shrink: 0; text-align: right;
  }
  #main-menu .stat-track { flex: 1; height: 4px; background: #1a1a1a; }
  #main-menu .stat-fill  { height: 100%; background: var(--char-color, #eee); opacity: 0.85; }
  #main-menu .stat-val   { font-size: 0.58rem; color: #444; width: 14px; text-align: right; }

  /* Start button */
  #main-menu .start-btn {
    padding: 12px 48px;
    border: 2px solid #eee;
    background: #eee;
    color: #000;
    font-size: 0.95rem;
    font-weight: bold;
    letter-spacing: 5px;
    text-transform: uppercase;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  #main-menu .start-btn:hover { background: #000; color: #eee; }

  /* Gamepad focus */
  #main-menu .mode-btn.focused  { background: #333; color: #fff; outline: 2px solid #fff; outline-offset: -2px; }
  #main-menu .char-card.focused { border-color: #fff; box-shadow: 0 0 12px rgba(255,255,255,0.25); }
  #main-menu .start-btn.focused { background: #fff; color: #000; box-shadow: 0 0 16px rgba(255,255,255,0.3); }
`;

// ---------------------------------------------------------------------------
// Card builder
// ---------------------------------------------------------------------------

function crearTarjeta(
  info: InfoPersonaje,
): { card: HTMLDivElement; canvas: HTMLCanvasElement } {
  const card = document.createElement("div");
  card.className = "char-card";
  card.style.setProperty("--char-color", info.color);
  card.dataset["id"] = info.id;

  // 3D preview
  const preview = document.createElement("div");
  preview.className = "char-preview";
  const canvas = document.createElement("canvas");
  canvas.width  = 130;
  canvas.height = 163;
  preview.appendChild(canvas);
  card.appendChild(preview);

  // Name + tagline
  const infoDiv = document.createElement("div");
  infoDiv.className = "char-info";
  infoDiv.innerHTML = `
    <div class="char-name">${info.nombre}</div>
    <div class="char-tagline">${info.tagline}</div>
  `;
  card.appendChild(infoDiv);

  // Stats
  const statsDiv = document.createElement("div");
  statsDiv.className = "char-stats";
  const keys = Object.keys(info.stats) as (keyof typeof info.stats)[];
  statsDiv.innerHTML = keys
    .map(
      (k) => `
    <div class="stat-row">
      <span class="stat-key">${k}</span>
      <div class="stat-track"><div class="stat-fill" style="width:${info.stats[k] * 10}%"></div></div>
      <span class="stat-val">${info.stats[k]}</span>
    </div>`,
    )
    .join("");
  card.appendChild(statsDiv);

  return { card, canvas };
}

// ---------------------------------------------------------------------------
// Main class
// ---------------------------------------------------------------------------

export class MenuPrincipal {
  private contenedor: HTMLDivElement;
  private modoSeleccionado: ModoJuego = "vs-ia";
  private personajeP1: Personaje = "andres";
  private personajeP2: Personaje = "esteban";
  private readonly onStart: (config: ConfigJuego) => void;
  private seccionP2: HTMLDivElement | null = null;

  // Gamepad navigation
  private indiceFoco = 0;
  private elementosFoco: HTMLElement[] = [];
  private prevBotones = new Map<number, boolean>();
  private prevEjes = new Map<number, boolean>();
  private loopNav: number | null = null;

  constructor(onStart: (config: ConfigJuego) => void) {
    this.onStart = onStart;

    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    this.contenedor = this.construirDOM();
    document.body.appendChild(this.contenedor);

    this.iniciarNavegacionMando();
  }

  destroy(): void {
    if (this.loopNav !== null) cancelAnimationFrame(this.loopNav);
    this.contenedor.remove();
  }

  // ---------------------------------------------------------------------------

  private construirDOM(): HTMLDivElement {
    const root = document.createElement("div");
    root.id = "main-menu";
    root.innerHTML = `
      <h1 class="menu-title">Splashdown Duel</h1>
      <div class="menu-sub">Beach Volleyball · Pool Edition</div>
    `;
    root.appendChild(this.construirSelectorModo());
    root.appendChild(this.construirSeleccionPersonajes());

    const btn = document.createElement("button");
    btn.className = "start-btn";
    btn.textContent = "JUGAR";
    btn.addEventListener("click", () => this.iniciarJuego());
    root.appendChild(btn);

    return root;
  }

  private construirSelectorModo(): HTMLElement {
    const row = document.createElement("div");
    row.className = "mode-row";

    const modos: { id: ModoJuego; label: string }[] = [
      { id: "vs-ia", label: "VS Maquina" },
      { id: "1v1",   label: "1 VS 1 Local" },
    ];

    modos.forEach(({ id, label }) => {
      const btn = document.createElement("button");
      btn.className = "mode-btn" + (id === this.modoSeleccionado ? " selected" : "");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        this.modoSeleccionado = id;
        row.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        this.actualizarLabelP2();
      });
      row.appendChild(btn);
    });

    return row;
  }

  private construirSeleccionPersonajes(): HTMLDivElement {
    const playersRow = document.createElement("div");
    playersRow.className = "players-row";

    const secP1 = this.construirSeccion("JUGADOR 1", "p1");
    this.seccionP2 = this.construirSeccion("RIVAL IA", "p2");

    playersRow.appendChild(secP1);
    playersRow.appendChild(this.seccionP2);
    return playersRow;
  }

  private construirSeccion(titulo: string, lado: "p1" | "p2"): HTMLDivElement {
    const sec = document.createElement("div");
    sec.className = "player-section";

    const lbl = document.createElement("div");
    lbl.className = "player-label";
    lbl.textContent = titulo;
    sec.appendChild(lbl);

    const grid = document.createElement("div");
    grid.className = "chars-grid";

    PERSONAJES.forEach((info) => {
      const { card, canvas } = crearTarjeta(info);
      const seleccionado =
        lado === "p1" ? info.id === this.personajeP1 : info.id === this.personajeP2;
      if (seleccionado) card.classList.add("selected");

      card.addEventListener("click", () => {
        grid.querySelectorAll(".char-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        if (lado === "p1") this.personajeP1 = info.id;
        else               this.personajeP2 = info.id;
      });

      grid.appendChild(card);
      // Start 3D render after element is in DOM
      requestAnimationFrame(() => iniciarPrevia3D(canvas, info.id));
    });

    sec.appendChild(grid);
    return sec;
  }

  private actualizarLabelP2(): void {
    const lbl = this.seccionP2?.querySelector(".player-label") as HTMLDivElement | null;
    if (lbl)
      lbl.textContent =
        this.modoSeleccionado === "vs-ia" ? "RIVAL IA" : "JUGADOR 2";
  }

  private iniciarJuego(): void {
    this.destroy();
    this.onStart({
      modo: this.modoSeleccionado,
      personajeP1: this.personajeP1,
      personajeP2: this.personajeP2,
    });
  }

  // ---------------------------------------------------------------------------
  // Gamepad navigation
  // ---------------------------------------------------------------------------

  private iniciarNavegacionMando(): void {
    this.recolectarElementosFoco();
    this.actualizarFocoVisual();

    const tick = (): void => {
      this.loopNav = requestAnimationFrame(tick);
      this.leerMandoMenu();
    };
    this.loopNav = requestAnimationFrame(tick);
  }

  private recolectarElementosFoco(): void {
    this.elementosFoco = [];

    // Mode buttons
    this.contenedor.querySelectorAll<HTMLElement>(".mode-btn").forEach((btn) => {
      this.elementosFoco.push(btn);
    });

    // P1 characters
    const secP1 = this.contenedor.querySelectorAll<HTMLElement>(".player-section")[0];
    secP1?.querySelectorAll<HTMLElement>(".char-card").forEach((card) => {
      this.elementosFoco.push(card);
    });

    // P2 characters
    const secP2 = this.contenedor.querySelectorAll<HTMLElement>(".player-section")[1];
    secP2?.querySelectorAll<HTMLElement>(".char-card").forEach((card) => {
      this.elementosFoco.push(card);
    });

    // Start button
    const btnJugar = this.contenedor.querySelector<HTMLElement>(".start-btn");
    if (btnJugar) this.elementosFoco.push(btnJugar);
  }

  private leerMandoMenu(): void {
    const mandos = navigator.getGamepads();
    let mando: Gamepad | null = null;
    for (let i = 0; i < mandos.length; i++) {
      if (mandos[i]) { mando = mandos[i]; break; }
    }
    if (!mando) return;

    const deadzone = 0.3;
    const ejeX = Math.abs(mando.axes[0] ?? 0) < deadzone ? 0 : (mando.axes[0] ?? 0);
    const ejeY = Math.abs(mando.axes[1] ?? 0) < deadzone ? 0 : (mando.axes[1] ?? 0);

    // D-pad
    const dRight = Boolean(mando.buttons[15]?.pressed);
    const dLeft  = Boolean(mando.buttons[14]?.pressed);
    const dUp    = Boolean(mando.buttons[12]?.pressed);
    const dDown  = Boolean(mando.buttons[13]?.pressed);

    // Movement from stick or d-pad
    let dx = 0;
    let dy = 0;
    if (ejeX > deadzone || dRight) dx = 1;
    else if (ejeX < -deadzone || dLeft) dx = -1;
    if (ejeY > deadzone || dDown) dy = 1;
    else if (ejeY < -deadzone || dUp) dy = -1;

    // Edge detection for d-pad (prevents fast repeat)
    const prevDRight = this.prevEjes.get(15) ?? false;
    const prevDLeft  = this.prevEjes.get(14) ?? false;
    const prevDUp    = this.prevEjes.get(12) ?? false;
    const prevDDown  = this.prevEjes.get(13) ?? false;
    this.prevEjes.set(15, dRight);
    this.prevEjes.set(14, dLeft);
    this.prevEjes.set(12, dUp);
    this.prevEjes.set(13, dDown);

    const ddx = (dRight && !prevDRight) ? 1 : (dLeft && !prevDLeft) ? -1 : 0;
    const ddy = (dDown && !prevDDown) ? 1 : (dUp && !prevDUp) ? -1 : 0;

    const moveX = ddx !== 0 ? ddx : (dx !== 0 && this.canRepeatAxis("x") ? dx : 0);
    const moveY = ddy !== 0 ? ddy : (dy !== 0 && this.canRepeatAxis("y") ? dy : 0);

    if (moveX !== 0 || moveY !== 0) {
      this.moverFoco(moveX, moveY);
    }

    // A button (0) = confirm
    const aPressed = Boolean(mando.buttons[0]?.pressed);
    const prevA = this.prevBotones.get(0) ?? false;
    this.prevBotones.set(0, aPressed);
    if (aPressed && !prevA) {
      this.activarElementoFoco();
    }
  }

  private repeatTimer = new Map<string, number>();
  private canRepeatAxis(eje: string): boolean {
    const now = performance.now();
    const last = this.repeatTimer.get(eje) ?? 0;
    if (now - last < 250) return false;
    this.repeatTimer.set(eje, now);
    return true;
  }

  private moverFoco(dx: number, dy: number): void {
    if (this.elementosFoco.length === 0) return;

    // Find current row and column based on element positions
    const el = this.elementosFoco[this.indiceFoco];
    const rect = el.getBoundingClientRect();

    if (dy !== 0) {
      // Find element in adjacent row
      const currentCenterY = rect.top + rect.height / 2;
      const currentCenterX = rect.left + rect.width / 2;
      let bestIdx = -1;
      let bestDist = Infinity;

      for (let i = 0; i < this.elementosFoco.length; i++) {
        if (i === this.indiceFoco) continue;
        const r = this.elementosFoco[i].getBoundingClientRect();
        const targetCenterY = r.top + r.height / 2;
        const targetCenterX = r.left + r.width / 2;
        const diffY = targetCenterY - currentCenterY;

        if (dy < 0 && diffY >= -5) continue;
        if (dy > 0 && diffY <= 5) continue;

        const dist = Math.abs(diffY) + Math.abs(targetCenterX - currentCenterX) * 0.5;
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        this.indiceFoco = bestIdx;
        this.actualizarFocoVisual();
      }
    } else if (dx !== 0) {
      // Find next/prev in same row (same parent)
      const parent = el.parentElement;
      if (parent) {
        const siblings = Array.from(parent.querySelectorAll<HTMLElement>(
          el.classList.contains("mode-btn") ? ".mode-btn" : ".char-card"
        ));
        const localIdx = siblings.indexOf(el);
        const nextIdx = localIdx + dx;
        if (nextIdx >= 0 && nextIdx < siblings.length) {
          const globalIdx = this.elementosFoco.indexOf(siblings[nextIdx]);
          if (globalIdx >= 0) {
            this.indiceFoco = globalIdx;
            this.actualizarFocoVisual();
          }
        }
      }
    }
  }

  private actualizarFocoVisual(): void {
    this.elementosFoco.forEach((el, i) => {
      el.classList.toggle("focused", i === this.indiceFoco);
    });
    // Scroll into view
    this.elementosFoco[this.indiceFoco]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  private activarElementoFoco(): void {
    const el = this.elementosFoco[this.indiceFoco];
    if (!el) return;

    if (el.classList.contains("mode-btn")) {
      el.click();
    } else if (el.classList.contains("char-card")) {
      el.click();
    } else if (el.classList.contains("start-btn")) {
      el.click();
    }
  }
}
