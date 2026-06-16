import * as THREE from "three";

const RUTA_AUDIOS: Record<string, string> = {
  golpe: "/assets/audios/golpe%20balon.mp3",
  salto: "/assets/audios/saltando%20en%20el%20agua.mp3",
  nadar: "/assets/audios/nadar.mp3",
  saque: "/assets/audios/saque%20balon.mp3",
  silbato: "/assets/audios/silbato.mp3",
  victoria: "/assets/audios/celebracio.mp3",
  aguaBalon: "/assets/audios/como%20adentrarse%20al%20agua.mp3",
  rebote: "/assets/audios/otros%20golpes%20balon.mp3",
  ambiente: "/assets/audios/sonido%20de%20agua%20pasando.mp3",
};

export class AudioManager {
  private readonly listener: THREE.AudioListener;
  private readonly cargador = new THREE.AudioLoader();
  private buffers = new Map<string, AudioBuffer>();
  private sonidos = new Map<string, THREE.Audio | THREE.PositionalAudio>();
  private loops = new Set<string>();

  constructor(camara: THREE.Camera) {
    this.listener = new THREE.AudioListener();
    camara.add(this.listener);
  }

  async preload(): Promise<void> {
    const entradas = Object.entries(RUTA_AUDIOS);
    const promesas = entradas.map(async ([clave, ruta]) => {
      try {
        const buffer = await this.cargador.loadAsync(ruta);
        this.buffers.set(clave, buffer);
      } catch (e) {
        console.warn(`Audio no encontrado: ${clave} (${ruta})`);
      }
    });
    await Promise.all(promesas);
  }

  play(clave: string, volumen = 0.5): void {
    const buffer = this.buffers.get(clave);
    if (!buffer) return;

    if (this.loops.has(clave)) return;

    const sonido = new THREE.Audio(this.listener);
    sonido.setBuffer(buffer);
    sonido.setVolume(volumen);
    sonido.play();
    this.sonidos.set(clave, sonido);
  }

  playPosicional(clave: string, objeto: THREE.Object3D, volumen = 0.5): void {
    const buffer = this.buffers.get(clave);
    if (!buffer) return;

    const existing = this.sonidos.get(clave + "_pos");
    if (existing?.isPlaying) return;

    const sonido = new THREE.PositionalAudio(this.listener);
    sonido.setRefDistance(5);
    sonido.setBuffer(buffer);
    sonido.setVolume(volumen);
    objeto.add(sonido);
    sonido.play();
    this.sonidos.set(clave + "_pos", sonido);
  }

  playLoop(clave: string, volumen = 0.3): void {
    if (this.loops.has(clave)) return;

    const buffer = this.buffers.get(clave);
    if (!buffer) return;

    const sonido = new THREE.Audio(this.listener);
    sonido.setBuffer(buffer);
    sonido.setLoop(true);
    sonido.setVolume(volumen);
    sonido.play();
    this.sonidos.set(clave, sonido);
    this.loops.add(clave);
  }

  stopLoop(clave: string): void {
    const sonido = this.sonidos.get(clave);
    if (sonido && this.loops.has(clave)) {
      sonido.stop();
      this.loops.delete(clave);
      this.sonidos.delete(clave);
    }
  }

  stop(clave: string): void {
    const sonido = this.sonidos.get(clave);
    if (sonido?.isPlaying) sonido.stop();
  }

  setVolumen(clave: string, volumen: number): void {
    const sonido = this.sonidos.get(clave);
    if (sonido) sonido.setVolume(volumen);
  }
}
