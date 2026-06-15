export function createPauseOverlay(): HTMLDivElement {
  const superposicion = document.createElement("div");
  superposicion.style.position = "absolute";
  superposicion.style.top = "0";
  superposicion.style.left = "0";
  superposicion.style.width = "100%";
  superposicion.style.height = "100%";
  superposicion.style.backgroundColor = "rgba(0, 0, 0, 0.55)";
  superposicion.style.display = "none";
  superposicion.style.flexDirection = "column";
  superposicion.style.justifyContent = "center";
  superposicion.style.alignItems = "center";
  superposicion.style.color = "#ffffff";
  superposicion.style.fontFamily = '"Outfit", "Inter", sans-serif';
  superposicion.style.fontSize = "32px";
  superposicion.style.fontWeight = "bold";
  superposicion.style.zIndex = "1000";
  superposicion.style.backdropFilter = "blur(6px)";
  (superposicion.style as unknown as Record<string, string>).webkitBackdropFilter = "blur(6px)";

  superposicion.innerHTML = `
    <div style="background: rgba(18, 30, 49, 0.9); padding: 35px 55px; border-radius: 20px; border: 2.5px solid #5bb6ff; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.6); animation: fadeIn 0.25s ease-out;">
      <div style="color: #5bb6ff; font-size: 34px; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 3px; font-weight: 900; text-shadow: 0 0 15px rgba(91,182,255,0.4);">JUEGO PAUSADO</div>
      <div style="font-size: 16px; font-weight: normal; color: #a9ddff; opacity: 0.95;">Presiona ESC o START para reanudar el partido</div>
    </div>
    <style>
      @keyframes fadeIn {
        from { opacity: 0; transform: scale(0.95); }
        to { opacity: 1; transform: scale(1); }
      }
    </style>
  `;

  return superposicion;
}
