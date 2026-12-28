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
// Adorno de la portada: el conejo salta al que toques. Los que llevan * no salen en celular.
const PARCHES = ["flores*", "encaje", "cruz*", "lunares", "puntitos", "tejido", "nido", "cruz", "flores", "estrellas", "tejido", "encaje*", "tejido*", "puntitos", "lunares", "cruz*", "estrellas", "liso*"];
const colcha = $("#colcha"), lado = $("#lado");
const parches = PARCHES.map((clave) => {
  const tela = clave.replace("*", ""), p = document.createElement("div");
  p.className = `parche${clave.endsWith("*") ? " solo-grande" : ""}`;
  p.setAttribute("aria-hidden", "true");
  p.innerHTML = `<span class="tela" style="background-image:var(--tela-${tela})"></span>`;
  colcha.append(p);
  return p;
});
const parcheNido = parches[PARCHES.indexOf("nido")];

/* ---------- conejo ---------- */
const bicho = document.createElement("div");
bicho.className = "bicho";
bicho.setAttribute("aria-hidden", "true");
// Sombra y contorno dibujados a mano: con filtros CSS el navegador los recalculaba en cada cuadro
const contorno = conejo(C.marron, `stroke="${C.marron}" stroke-width="4"`).replace('stroke="none"', "").replace('stroke-width="8"', 'stroke-width="12"');
bicho.innerHTML = `<svg viewBox="-6 -8 132 96"><g opacity=".3" transform="translate(0 5)">${contorno}</g>${contorno}${conejo(C.claro)}
  <g fill="${C.crema}"><path d="M84 27 73 20q-3 7 0 13Z"/><path d="M84 27 95 21q3 6 0 12Z" opacity=".001"/><path d="M84 27 90 39q-7 3-12 0Z"/><circle cx="84" cy="27" r="3.200" fill="${C.ciruela}"/></g>
  <circle cx="101" cy="29" r="1.900" fill="${C.marron}"/></svg>`;
colcha.append(bicho);

let casa = parcheNido, saltando = false, pendiente = null, mira = 1;

// En un parche va al centro; en el menú se sienta en el lugar del símbolo de esa opción
function lugarDe(el) {
  if (!lado.contains(el)) return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
  const s = $(".sim", el);
  return { x: el.offsetLeft + s.offsetLeft + s.offsetWidth / 2, y: el.offsetTop + s.offsetTop + s.offsetHeight / 2 - 5 };
}
const poner = (p, escala = 1, giro = 0) => `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${mira * escala}, ${escala}) rotate(${giro}deg)`;
function acomodar() {
  if (!casa.offsetWidth) casa = parcheNido;
  bicho.style.transform = poner(lugarDe(casa));
}

async function saltarA(el, festejo = true) {
  if (saltando) { pendiente = el; return; } // termina este salto y después va al último destino
  const r = bicho.getBoundingClientRect(), antes = bicho.offsetWidth, mismo = el === casa;
  const zona = lado.contains(el) ? lado : colcha;
  zona.append(bicho);
  bicho.classList.toggle("en-menu", zona === lado);
  const z = zona.getBoundingClientRect(), fin = lugarDe(el), escala = antes / bicho.offsetWidth;
  const ini = { x: r.left + r.width / 2 - z.left, y: Math.max(r.top + r.height / 2, -90) - z.top };
  casa = el;
  if (!mismo && !quieto.matches) {
    saltando = true;
    if (Math.abs(fin.x - ini.x) > 4) mira = fin.x > ini.x ? 1 : -1;
    const lejos = Math.hypot(fin.x - ini.x, fin.y - ini.y), saltos = zona === lado ? 1 : Math.max(1, Math.min(3, Math.round(lejos / (parcheNido.offsetWidth * 1.6))));
    const N = saltos * 10, alto = Math.min(70, 26 + lejos * .12), cuadros = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, f = i === N ? 0 : (t * saltos) % 1;
      cuadros.push({ transform: poner({ x: ini.x + (fin.x - ini.x) * t, y: ini.y + (fin.y - ini.y) * t - Math.sin(f * Math.PI) * alto }, escala + (1 - escala) * t, f ? (f - .5) * 34 : 0) });
    }
    await bicho.animate(cuadros, { duration: 280 + saltos * 200, easing: "linear" }).finished;
    saltando = false;
  }
  acomodar();
  el.classList.remove("pisado");
  void el.offsetWidth;
  el.classList.add("pisado");
  if (festejo) { const b = el.getBoundingClientRect(); estallido(b.left + b.width / 2, b.top + (zona === lado ? 0 : b.height * .45)); }
  if (pendiente) { const otro = pendiente; pendiente = null; if (otro !== el) return saltarA(otro, festejo); }
}

colcha.addEventListener("click", (e) => {
  const p = e.target.closest(".parche");
  if (p) saltarA(p);
});

/* ---------- menú flotante ---------- */
const opciones = [...lado.querySelectorAll("a")];
let viajando = 0, lejosDeCasa = false;
const marcar = (a) => opciones.forEach((o) => (o === a ? o.setAttribute("aria-current", "true") : o.removeAttribute("aria-current")));

opciones.forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  marcar(a); // antes del salto: la opción elegida cambia de ancho
  const viaje = ++viajando, seccion = $(a.hash);
  saltarA(a);
  seccion.scrollIntoView({ behavior: quieto.matches ? "auto" : "smooth" });
  history.replaceState(null, "", a.hash);
  const h = $("h2", seccion);
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
  setTimeout(() => { if (viaje === viajando) viajando = 0; }, 1300);
}));

// Al bajar con la rueda o el dedo, el conejo acompaña a la sección visible
const enCentro = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting || viajando) return;
  const a = opciones.find((o) => o.hash === `#${e.target.id}`);
  marcar(a);
  if (casa !== a || pendiente) saltarA(a, false);
}), { rootMargin: "-45% 0px -54% 0px" });
opciones.forEach((a) => enCentro.observe($(a.hash)));

// Y al volver arriba, regresa a su parche
addEventListener("scroll", () => {
  if (scrollY > innerHeight / 2) lejosDeCasa = true;
  else if (lejosDeCasa && scrollY < 60 && !viajando) { lejosDeCasa = false; marcar(null); saltarA(parcheNido, false); }
}, { passive: true });

// Rastro de símbolos detrás del mouse, solo en la portada y el final
let ultimo = 0;
for (const zona of [colcha, $("#contact")])
  zona.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.timeStamp - ultimo < 110) return;
    ultimo = e.timeStamp;
    simbolo(e.clientX, e.clientY, { dx: Math.random() * 30 - 15, dy: 30, tam: 14 + Math.random() * 8, ms: 700 });
  });

const alCambiar = new ResizeObserver(() => { if (!saltando) acomodar(); });
alCambiar.observe(colcha);
alCambiar.observe(lado);
$("#fecha").textContent = `${new Date().toLocaleDateString("en", { weekday: "short" })} ${new Date().getDate()}`;

/* ---------- certificados y póster ---------- */
const visor = $("#visor"), zoom = $("#zoom");
function ampliar(si) {
  visor.classList.toggle("cerca", si);
  zoom.setAttribute("aria-pressed", si);
  zoom.textContent = si ? "Zoom out" : "Zoom in";
}
zoom.addEventListener("click", () => ampliar(!visor.classList.contains("cerca")));
document.querySelectorAll("[data-img]").forEach((b) => b.addEventListener("click", () => {
  const titulo = b.dataset.titulo || $("b", b).textContent;
  $("#visorTitulo").textContent = titulo;
  $("#visorImg").replaceChildren(...b.dataset.img.split(" ").map((n, i) => {
    const im = new Image();
    im.src = `img/${n}.webp`;
    im.alt = b.dataset.alt || `${titulo} certificate awarded to Ariana Mendivil${i ? ", page 2" : ""}`;
    return im;
  }));
  ampliar(false);
  visor.showModal();
  visor.scrollTop = 0;
}));
$("#cerrar").addEventListener("click", () => visor.close());
visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });

/* ---------- contacto ---------- */
$("#copiar").addEventListener("click", async (e) => {
  const b = e.currentTarget, r = b.getBoundingClientRect();
  try { await navigator.clipboard.writeText("ariana.mendivil@gmail.com"); b.textContent = "Copied"; estallido(r.left + r.width / 2, r.top); }
  catch { b.textContent = "Select the address above"; }
  setTimeout(() => (b.textContent = "Copy email"), 2200);
});
