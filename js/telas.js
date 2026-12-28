// Las telas de la colcha, dibujadas en SVG. Cada una queda disponible en CSS como var(--tela-nombre).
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

const CORAZON = "M100 158C62 128 44 108 44 82C44 62 58 50 74 50C86 50 95 56 100 67C105 56 114 50 126 50C142 50 156 62 156 82C156 108 138 128 100 158Z";

const florcita = (x, y, r, color, centro) =>
  [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r}" rx="${r * .55}" ry="${r * .8}" fill="${color}" transform="rotate(${a} ${x} ${y})"/>`).join("") +
  `<circle cx="${x}" cy="${y}" r="${r * .4}" fill="${centro}"/>`;

const estrella = (x, y, r) => {
  let d = "";
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8, k = i % 2 ? r * .28 : i % 4 ? r * .68 : r;
    d += `${i ? "L" : "M"}${(x + Math.sin(a) * k).toFixed(1)} ${(y - Math.cos(a) * k).toFixed(1)}`;
  }
  return `<path d="${d}Z" fill="${C.crema}"/>`;
};

function encaje() {
  let borde = "";
  for (let i = 0; i <= 10; i++) {
    const p = 20 + i * 16;
    for (const [x, y] of [[p, 20], [p, 180], [20, p], [180, p]])
      borde += `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${C.crema}" stroke-width="2.200"/><circle cx="${x}" cy="${y}" r="3" fill="${C.crema}"/>`;
  }
  const flores = [[46, 150], [154, 150], [64, 164], [136, 164], [44, 44], [156, 44]].map(([x, y]) => florcita(x, y, 7, C.crema, C.tejido)).join("");
  return `<rect width="200" height="200" fill="${C.tejido}"/>${borde}
    <rect x="31" y="31" width="138" height="138" fill="none" stroke="${C.crema}" stroke-width="1.500" stroke-dasharray="2 3"/>
    <path d="${CORAZON}" fill="none" stroke="${C.crema}" stroke-width="13" stroke-dasharray=".1 9" stroke-linecap="round"/>
    <path d="${CORAZON}" fill="${C.crema}" stroke="${C.tejido}" stroke-width="3"/>${flores}`;
}

function lunares() {
  const puntos = [[100, 34], [34, 100], [166, 100], [100, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="${C.crema}"/>`).join("");
  return `<defs><pattern id="a" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1H4M1 0V4" stroke="#fff" stroke-opacity=".07"/></pattern></defs>
    <rect width="200" height="200" fill="${C.marron}"/>${puntos}<rect width="200" height="200" fill="url(#a)"/>`;
}

function cruz() {
  let cuadros = "";
  for (let i = 0; i < 9; i++) {
    const p = i * 22.3, color = i % 2 ? C.crema : C.marron;
    cuadros += `<rect x="${p}" y="89" width="22.500" height="22.500" fill="${color}"/><rect x="89" y="${p}" width="22.500" height="22.500" fill="${color}"/>`;
  }
  return `<rect width="200" height="200" fill="${C.rosa}"/><path d="M0 0H89V89H0ZM111 111H200V200H111Z" fill="#fff" fill-opacity=".05"/>${cuadros}<rect x="89" y="89" width="22.500" height="22.500" fill="${C.crema}"/>`;
}

function puntitos() {
  return `<defs><pattern id="b" width="5" height="6" patternUnits="userSpaceOnUse"><circle cx="2.500" cy="3" r="1.700" fill="${C.crema}"/></pattern>
    <pattern id="c" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3H6M3 0V6" stroke="${C.rosa}" stroke-opacity=".16"/></pattern>
    <mask id="m">${conejo("#fff", 'transform="translate(16 48) scale(1.420)"')}</mask></defs>
    <rect width="200" height="200" fill="${C.ciruela}"/><rect width="200" height="200" fill="url(#c)"/><rect width="200" height="200" fill="url(#b)" mask="url(#m)"/>`;
}

function tejido() {
  return `<defs><pattern id="d" width="14" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-28)"><rect width="8" height="4" y="1" fill="${C.claro}"/><rect x="7" y="6" width="8" height="4" fill="#94586a" fill-opacity=".5"/></pattern></defs>
    <rect width="200" height="200" fill="${C.tejido}"/><rect width="200" height="200" fill="url(#d)"/>`;
}

function estrellas() {
  const p = [[50, 50], [150, 50], [100, 100], [50, 150], [150, 150], [0, 100], [200, 100], [100, 0], [100, 200], [0, 0], [200, 0], [0, 200], [200, 200]];
  return `<rect width="200" height="200" fill="${C.marron}"/>
    <path d="M0 0 200 200M200 0 0 200M100 0 200 100 100 200 0 100ZM0 100H200M100 0V200" stroke="${C.crema}" stroke-opacity=".55" fill="none"/>
    ${p.map(([x, y]) => estrella(x, y, 15)).join("")}`;
}

function flores() {
  let puntos = "";
  for (let f = 0; f < 8; f++) for (let c = 0; c < 8; c++) puntos += `<circle cx="${c * 25 + (f % 2 ? 18 : 6)}" cy="${f * 25 + 12}" r="${3 + ((f * 3 + c) % 3) * .5}" fill="${C.marron}"/>`;
  const ramos = [[32, 40, 9], [98, 84, 10], [116, 98, 7], [88, 104, 7], [168, 34, 8], [28, 160, 9], [160, 164, 10], [176, 148, 6]];
  return `<rect width="200" height="200" fill="${C.crema}"/>${puntos}${ramos.map(([x, y, r]) => florcita(x, y, r, C.marron, C.crema)).join("")}`;
}

// Parche del que salió el conejo: queda solo la costura de su silueta
function nido() {
  return `<rect width="200" height="200" fill="${C.marron}"/><rect x="14" y="14" width="172" height="172" rx="4" fill="none" stroke="${C.rosa}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="7 6"/>`;
}

const liso = () => `<rect width="200" height="200" fill="${C.marron}"/>`;

const TELAS = { encaje, lunares, cruz, puntitos, tejido, estrellas, flores, nido, liso };
const aUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
for (const [nombre, dibujar] of Object.entries(TELAS))
  document.documentElement.style.setProperty(`--tela-${nombre}`, aUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${dibujar()}</svg>`));

// Desgaste de la tela
document.documentElement.style.setProperty("--grano", aUrl(
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .07  0 0 0 0 .04  0 0 0 -1.6 1.05"/></filter><rect width="240" height="240" filter="url(#g)"/></svg>`));

document.getElementById("icono").href = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -22 128 128"><rect x="-4" y="-22" width="128" height="128" rx="26" fill="${C.marron}"/>${conejo(C.claro)}</svg>`)}`;
document.querySelectorAll("[data-tela]").forEach((el) => { el.style.backgroundImage = `var(--tela-${el.dataset.tela})`; });
