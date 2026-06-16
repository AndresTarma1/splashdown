import { MenuPrincipal } from "./ui/MainMenu";
import { Juego } from "./Game";
import { ConfigJuego } from "./types";

// Mostrar el menú de inicio; cuando el jugador confirma, lanzar el juego.
new MenuPrincipal((config: ConfigJuego) => {
  const juego = new Juego(document.body, config);
  juego.start();
});
