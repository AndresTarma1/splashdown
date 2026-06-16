import { MenuPrincipal } from "./ui/MainMenu";
import { Juego } from "./Game";
import { ConfigJuego } from "./types";

new MenuPrincipal((config: ConfigJuego) => {
  const juego = new Juego(document.body, config);
  juego.start();
});
