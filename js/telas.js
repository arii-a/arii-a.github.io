// Colores y conejo. Las telas son imágenes (img/telas) porque dibujarlas en vivo hacía lenta la página;
// se generan con taller/telas.html.
const C = { rosa: "#ae6479", tejido: "#b37a89", claro: "#c794a1", marron: "#322215", ciruela: "#4a2534", crema: "#d7cac1" };

// Conejo saltando, mirando a la derecha (caja de 120 x 84)
const CONEJO = `
  <ellipse cx="43" cy="47" rx="23" ry="18" transform="rotate(-14 43 47)"/>
  <ellipse cx="64" cy="44" rx="28" ry="14.500" transform="rotate(-9 64 44)"/>
  <ellipse cx="83" cy="40" rx="14" ry="12"/>
  <ellipse cx="97" cy="31" rx="12.500" ry="9.500" transform="rotate(16 97 31)"/>
  <ellipse cx="106" cy="35" rx="5.500" ry="4.800"/>
  <ellipse cx="85" cy="14" rx="4.600" ry="14" transform="rotate(-20 85 14)"/>
  <ellipse cx="94" cy="13" rx="4.600" ry="14" transform="rotate(-4 94 13)"/>
  <circle cx="20" cy="40" r="7.500"/>
  <g fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M36 56 20 67 7 70"/><path d="M48 58 34 70 22 75"/><path d="M84 48 100 56 111 57"/><path d="M78 51 92 63 103 66"/>
  </g>`;
const conejo = (color, extra = "") => `<g fill="${color}" stroke="none" ${extra}>${CONEJO.replace('fill="none"', `fill="none" stroke="${color}"`)}</g>`;

document.getElementById("icono").href = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -22 128 128"><rect x="-4" y="-22" width="128" height="128" rx="26" fill="${C.marron}"/>${conejo(C.claro)}</svg>`)}`;
document.querySelectorAll("[data-tela]").forEach((el) => { el.style.backgroundImage = `var(--tela-${el.dataset.tela})`; });
