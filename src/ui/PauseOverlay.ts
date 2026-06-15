export function createPauseOverlay(): HTMLDivElement {
  const overlay = document.createElement("div");
  overlay.style.position = "absolute";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.backgroundColor = "rgba(0, 0, 0, 0.55)";
  overlay.style.display = "none";
  overlay.style.flexDirection = "column";
  overlay.style.justifyContent = "center";
  overlay.style.alignItems = "center";
  overlay.style.color = "#ffffff";
  overlay.style.fontFamily = '"Outfit", "Inter", sans-serif';
  overlay.style.fontSize = "32px";
  overlay.style.fontWeight = "bold";
  overlay.style.zIndex = "1000";
  overlay.style.backdropFilter = "blur(6px)";
  (overlay.style as unknown as Record<string, string>).webkitBackdropFilter = "blur(6px)";

  overlay.innerHTML = `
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

  return overlay;
}
