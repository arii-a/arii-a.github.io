// La colcha de la portada, el conejo que salta y los símbolos.
const $ = (s, base = document) => base.querySelector(s);
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const SIMBOLOS = ["⋆", "۶ৎ", "˚", "໑", "꩜", "᭪", "༊", "⊹", "₊", "✦"];
const espera = (ms) => new Promise((r) => setTimeout(r, quieto.matches ? Math.min(ms, 60) : ms));

/* ---------- símbolos ---------- */
function simbolo(x, y, { dx = 0, dy = -40, tam = 22, ms = 900 } = {}) {
  if (quieto.matches) return;
  const s = document.createElement("span");
  s.className = "sim volador";
  s.setAttribute("aria-hidden", "true");
  s.textContent = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];
  s.style.cssText = `left:${x}px;top:${y}px;font-size:${tam}px`;
  document.body.append(s);
  const giro = Math.random() * 120 - 60;
  s.animate(
    [{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { opacity: 1, offset: .2 },
     { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${giro}deg) scale(1)`, opacity: 0 }],
    { duration: ms, easing: "cubic-bezier(.2,.7,.3,1)" }
  ).onfinish = () => s.remove();
}
function estallido(x, y, n = 9) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * .5, r = 50 + Math.random() * 50;
    simbolo(x, y, { dx: Math.cos(a) * r, dy: Math.sin(a) * r, tam: 16 + Math.random() * 16, ms: 800 + Math.random() * 500 });
  }
}

/* ---------- parches ---------- */
// [tela, proyecto, etiqueta, seOcultaEnCelular]
const PARCHES = [
  ["flores", , , 1], ["encaje", "b2b", "B2B"], ["cruz", , , 1], ["lunares"], ["puntitos", "poster", "Ultrasound on GPU"], ["tejido"],
  ["nido"], ["cruz", "placas", "UPB plates"], ["flores"],
  ["estrellas", "distribuidos", "Distributed systems"], ["tejido"], ["encaje", , , 1],
  ["tejido", , , 1], ["puntitos"], ["lunares", "pasta", "PastaScript"], ["cruz", , , 1], ["estrellas"], ["liso", , , 1],
];
const NOMBRES = { flores: "little flowers", encaje: "lace", cruz: "checks", lunares: "polka dots", puntitos: "dotted bunny", tejido: "pink weave", nido: "the bunny's home", estrellas: "stars", liso: "plain cloth" };

const colcha = $("#colcha");
const parches = PARCHES.map(([tela, proyecto, etiqueta, oculto]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `parche${oculto ? " solo-grande" : ""}${proyecto ? " con-proyecto" : ""}`;
  b.dataset.nombre = tela;
  b.innerHTML = `<span class="tela" style="background-image:var(--tela-${tela})"></span>${etiqueta ? `<span class="etiqueta">${etiqueta}</span>` : ""}`;
  if (proyecto) b.dataset.proyecto = proyecto;
  else { b.tabIndex = -1; b.setAttribute("aria-label", `Patch: ${NOMBRES[tela]}`); }
  colcha.append(b);
  return b;
});

/* ---------- conejo ---------- */
const bicho = document.createElement("div");
bicho.className = "bicho";
bicho.setAttribute("aria-hidden", "true");
bicho.innerHTML = `<svg viewBox="-6 -8 132 96">${conejo(C.claro)}
  <g fill="${C.crema}"><path d="M84 27 73 20q-3 7 0 13Z"/><path d="M84 27 95 21q3 6 0 12Z" opacity=".001"/><path d="M84 27 90 39q-7 3-12 0Z"/><circle cx="84" cy="27" r="3.200" fill="${C.ciruela}"/></g>
  <circle cx="101" cy="29" r="1.900" fill="${C.marron}"/></svg>`;
colcha.append(bicho);

let casa = parches.find((p) => p.dataset.nombre === "nido");
let pos = { x: 0, y: 0 }, saltando = false, pendiente = null, mira = 1;

function lugarDe(parche) {
  const dy = parche.dataset.proyecto ? .4 : .5;
  return { x: parche.offsetLeft + parche.offsetWidth / 2, y: parche.offsetTop + parche.offsetHeight * dy };
}
const poner = (p) => `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
function acomodar() {
  if (!casa.offsetWidth) casa = parches.find((p) => p.dataset.nombre === "nido");
  pos = lugarDe(casa);
  bicho.style.transform = `${poner(pos)} scaleX(${mira})`;
}

async function saltarA(parche) {
  if (saltando) return false;
  const fin = lugarDe(parche), ini = pos;
  if (Math.abs(fin.x - ini.x) > 4) mira = fin.x > ini.x ? 1 : -1;
  if (parche !== casa && !quieto.matches) {
    saltando = true;
    const lejos = Math.hypot(fin.x - ini.x, fin.y - ini.y), saltos = Math.max(1, Math.min(3, Math.round(lejos / (casa.offsetWidth * 1.6)))), cuadros = [];
    const N = saltos * 8;
    for (let i = 0; i <= N; i++) {
      const t = i / N, f = (t * saltos) % 1, alto = i === N ? 0 : Math.sin(f * Math.PI) * 58;
      const giro = i === N ? 0 : (f - .5) * 34 * (f ? 1 : 0);
      cuadros.push({ transform: `${poner({ x: ini.x + (fin.x - ini.x) * t, y: ini.y + (fin.y - ini.y) * t - alto })} scaleX(${mira}) rotate(${giro}deg)` });
    }
    await bicho.animate(cuadros, { duration: 300 + saltos * 210, easing: "linear" }).finished;
    saltando = false;
  }
  casa = parche;
  acomodar();
  parche.classList.remove("pisado");
  void parche.offsetWidth;
  parche.classList.add("pisado");
  const r = parche.getBoundingClientRect();
  estallido(r.left + r.width / 2, r.top + r.height * .45);
  return true;
}

function irA(id) {
  const s = document.getElementById(id);
  s.scrollIntoView({ behavior: quieto.matches ? "auto" : "smooth" });
  const h = $("h2, .titulo", s);
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
}

async function visitar(p) {
  if (saltando) { pendiente = p; return; } // termina el salto y después va al último parche tocado
  await saltarA(p);
  if (pendiente) { const otro = pendiente; pendiente = null; return visitar(otro); }
  if (!p.dataset.proyecto) return;
  await espera(420);
  if (casa === p && !saltando) irA(p.dataset.proyecto);
}
colcha.addEventListener("click", (e) => {
  const p = e.target.closest(".parche");
  if (p) visitar(p);
});

// Con un parche enfocado, las flechas mueven al conejo
colcha.addEventListener("keydown", (e) => {
  const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
  const desde = document.activeElement.closest?.(".parche");
  if (!dir || !desde) return;
  e.preventDefault();
  if (saltando) return;
  const a = desde.getBoundingClientRect();
  let mejor = null, menor = Infinity;
  for (const p of parches) {
    if (p === desde || !p.offsetWidth) continue;
    const b = p.getBoundingClientRect();
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    const avance = dx * dir[0] + dy * dir[1], desvio = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
    if (avance < 20) continue;
    const costo = avance + desvio * 3;
    if (costo < menor) { menor = costo; mejor = p; }
  }
  if (mejor) { mejor.focus({ preventScroll: true }); saltarA(mejor); }
});

// Rastro de símbolos detrás del mouse, solo en la portada y el final
let ultimo = 0;
for (const zona of [colcha, $("#contact")])
  zona.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.timeStamp - ultimo < 110) return;
    ultimo = e.timeStamp;
    simbolo(e.clientX, e.clientY, { dx: Math.random() * 30 - 15, dy: 30, tam: 14 + Math.random() * 8, ms: 700 });
  });

new ResizeObserver(() => { if (!saltando) acomodar(); }).observe(colcha);
$("#fecha").textContent = `${new Date().toLocaleDateString("en", { weekday: "short" })} ${new Date().getDate()}`;

/* ---------- menú lateral ---------- */
const lado = $("#lado");
new IntersectionObserver(([e]) => lado.classList.toggle("fuera", e.isIntersecting), { threshold: .12 }).observe(colcha);
const enCentro = new IntersectionObserver((es) => es.forEach((e) => {
  const a = $(`a[href="#${e.target.id}"]`, lado);
  if (e.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
}), { rootMargin: "-45% 0px -54% 0px" });
for (const id of ["about", "certifications", "experience", "portfolio"]) enCentro.observe(document.getElementById(id));

$("#copiar").addEventListener("click", async (e) => {
  const b = e.currentTarget, r = b.getBoundingClientRect();
  try { await navigator.clipboard.writeText("ariana.mendivil@gmail.com"); b.textContent = "Copied"; estallido(r.left + r.width / 2, r.top); }
  catch { b.textContent = "Select the address above"; }
  setTimeout(() => (b.textContent = "Copy email"), 2200);
});
