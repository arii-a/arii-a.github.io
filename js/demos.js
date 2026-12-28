// Mini versiones de cada proyecto. Todo corre en el navegador y los datos son inventados.

/* ---------- B2B: descuento por tramo, token, cobro y aviso ---------- */
{
  const PRECIO = 20;
  const TRAMOS = [[1, 0], [10, 5], [50, 10], [200, 15]]; // [cantidad mínima, % de descuento]
  const cantidad = $("#cantidad"), pasos = [...$("#pasos").children], estado = $("#estadoB2b");
  const bs = (n) => `Bs ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  $("#tramos").innerHTML = TRAMOS.map(([min, d], i) => `<li>${TRAMOS[i + 1] ? `${min} to ${TRAMOS[i + 1][0] - 1}` : `${min} or more`}<b>${d ? `-${d}%` : "no discount"}</b></li>`).join("");

  function calcular() {
    const n = +cantidad.value, i = TRAMOS.findLastIndex(([min]) => n >= min);
    [...$("#tramos").children].forEach((li, k) => li.classList.toggle("activo", k === i));
    const total = n * PRECIO * (1 - TRAMOS[i][1] / 100);
    $("#cantidadV").textContent = n;
    $("#cuenta").textContent = `${n} × ${bs(PRECIO)}`;
    $("#total").textContent = bs(total);
    return total;
  }
  cantidad.addEventListener("input", calcular);
  calcular();

  $("#pagar").addEventListener("click", async (e) => {
    const boton = e.currentTarget, total = calcular();
    boton.disabled = cantidad.disabled = true;
    pasos.forEach((p) => (p.className = ""));
    const marcar = async (i, texto) => { pasos[i].className = "ahora"; estado.textContent = texto; await espera(750); pasos[i].className = "listo"; };
    if (!$("#token").checked) {
      pasos[0].className = "mal";
      estado.textContent = "401: no token, no order. Switch it on and try again.";
    } else {
      await marcar(0, "Checking the token signature…");
      await marcar(1, `Saving the order for ${bs(total)}…`);
      await marcar(2, "Requesting the payment from the gateway…");
      await marcar(3, "Waiting for the WebSocket update…");
      estado.textContent = `Payment confirmed: ${bs(total)}. The page found out without reloading.`;
    }
    boton.disabled = cantidad.disabled = false;
  });
}

/* ---------- Placas: el mismo corrector y la misma votación del proyecto ---------- */
{
  const A_NUMERO = { O: "0", D: "0", Q: "0", I: "1", L: "1", Z: "2", S: "5", G: "6", T: "7", B: "8" };
  const A_LETRA = { 0: "O", 1: "I", 2: "Z", 5: "S", 6: "G", 7: "T", 8: "B" };
  const CONFUSION = { 0: "O", 1: "I", 2: "Z", 5: "S", 6: "G", 7: "T", 8: "B", O: "0", I: "1", Z: "2", S: "5", G: "6", T: "7", B: "8" };
  const LECTURAS = 10;

  function normalizar(cruda) {
    const s = cruda.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
    if (s.length !== 7) return null;
    const c = [...s];
    for (let i = 0; i < 7; i++) {
      const [bien, tabla] = i < 4 ? [/\d/, A_NUMERO] : [/[A-Z]/, A_LETRA];
      if (!bien.test(c[i])) { if (!(c[i] in tabla)) return null; c[i] = tabla[c[i]]; }
    }
    return c.join("");
  }

  // Una cámara con mala luz: confunde parecidos y a veces no lee nada
  function leer(placa, i) {
    if (i === 6) return placa.slice(0, 5);
    const c = [...placa].map((x) => (CONFUSION[x] && Math.random() < .45 ? CONFUSION[x] : x));
    if (i === 3) c[2] = c[2] === "9" ? "4" : "9";
    return c.join("");
  }

  const campo = $("#placa"), estado = $("#estadoPlaca"), lista = $("#lecturas"), final = $("#placaFinal");
  const vacias = () => { lista.innerHTML = "<li></li>".repeat(LECTURAS); };
  vacias();
  campo.addEventListener("input", () => { campo.value = campo.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });

  $("#formPlaca").addEventListener("submit", async (e) => {
    e.preventDefault();
    const boton = $("button", e.target), placa = campo.value;
    if (!/^\d{4}[A-Z]{3}$/.test(placa)) { estado.textContent = "That is not the Bolivian format. Try 1234ABC."; campo.focus(); return; }
    boton.disabled = true;
    vacias();
    final.textContent = "· · · ·";
    estado.textContent = "Reading ten camera frames…";
    if (!quieto.matches) $("#auto").animate([{ left: "-34%" }, { left: "33%", offset: .3 }, { left: "38%", offset: .75 }, { left: "104%" }], { duration: 3400, easing: "ease-in-out" });
    await espera(700);
    const votos = {};
    for (let i = 0; i < LECTURAS; i++) {
      const cruda = leer(placa, i), limpia = normalizar(cruda), li = lista.children[i];
      if (limpia) {
        votos[limpia] = (votos[limpia] || 0) + 1;
        li.innerHTML = [...limpia].map((x, k) => (x === cruda[k] ? x : `<mark title="read as ${cruda[k]}">${x}</mark>`)).join("");
      } else { li.textContent = "no read"; li.className = "nula"; }
      li.classList.add("lista");
      await espera(190);
    }
    const validas = Object.values(votos).reduce((a, b) => a + b, 0);
    const [ganadora, n] = Object.entries(votos).sort((a, b) => b[1] - a[1])[0];
    final.textContent = `${ganadora.slice(0, 4)} ${ganadora.slice(4)}`;
    estado.textContent = `${n} of ${validas} valid readings agree: ${Math.round((n / validas) * 100)}% confidence.`;
    boton.disabled = false;
  });
}

/* ---------- Distribuidos: turnos, reintentos e idempotencia ---------- */
{
  const servidores = [...document.querySelectorAll(".servidor")].map((el) => ({ el, puerto: el.dataset.puerto, vivo: true, ventas: 0 }));
  const bitacora = $("#bitacora"), botones = [$("#comprar"), $("#doble")], cobradas = new Set();
  let turno = 0, compras = 0;

  function anotar(texto, clase = "") {
    const li = document.createElement("li");
    li.textContent = texto;
    li.className = clase;
    bitacora.prepend(li);
    while (bitacora.children.length > 5) bitacora.lastChild.remove();
  }
  servidores.forEach((s) => s.el.addEventListener("click", () => {
    s.vivo = !s.vivo;
    s.el.setAttribute("aria-pressed", s.vivo);
    $("span", s.el).textContent = s.vivo ? "on" : "off";
    anotar(`Server ${s.puerto} is ${s.vivo ? "on" : "off"}`);
  }));

  async function enviar(s) {
    const red = $("#red").getBoundingClientRect(), a = $("#proxy").getBoundingClientRect(), b = s.el.getBoundingClientRect();
    if (quieto.matches) return;
    const t = document.createElement("span");
    t.className = "entrada";
    $("#red").append(t);
    const punto = (r) => `translate(${r.left + r.width / 2 - red.left - 15}px, ${r.top + r.height / 2 - red.top - 9}px)`;
    await t.animate([{ transform: punto(a) }, { transform: `${punto(b)} rotate(200deg)` }], { duration: 480, easing: "ease-in-out" }).finished;
    t.remove();
  }

  async function pedir(clave) {
    for (let intento = 1; intento <= 3; intento++) {
      const s = servidores[turno++ % servidores.length];
      await enviar(s);
      if (s.vivo) {
        if (cobradas.has(clave)) { anotar(`${s.puerto}: duplicate purchase, not charged again`, "ojo"); return true; }
        cobradas.add(clave);
        s.ventas++;
        $("i", s.el).textContent = `${s.ventas} ${s.ventas === 1 ? "sale" : "sales"}`;
        anotar(`${s.puerto}: ticket sold${intento > 1 ? ` on attempt ${intento}` : ""}`, "bien");
        return true;
      }
      anotar(`${s.puerto}: no answer${intento < 3 ? ", retrying" : ""}`, "mal");
      if (intento < 3) await espera(350 * 2 ** (intento - 1));
    }
    anotar("Three attempts, no answer. Switch a server on.", "mal");
    return false;
  }

  async function vender(veces) {
    botones.forEach((b) => (b.disabled = true));
    const clave = `compra-${++compras}`;
    for (let i = 0; i < veces; i++) await pedir(clave);
    botones.forEach((b) => (b.disabled = false));
  }
  botones[0].addEventListener("click", () => vender(1));
  botones[1].addEventListener("click", () => vender(2));
}

/* ---------- PastaScript: mini traductor a Java con los errores del proyecto ---------- */
{
  const RECETA = `recipe dinner() {
  pasta grams = 250g~
  sauce topping = "pesto"~
  basil ready = cooked~
  serve(grams)~
  serve(topping)~
}
recipe main m() {
  chef.dinner()~
}`;
  const TIPOS = { pasta: "int", sauce: "String", basil: "boolean" };
  const ERRORES = {
    E003: "Invalid variable or function name.", E004: "Missing opening parenthesis.", E005: "Missing closing parenthesis.",
    E006: "Missing opening brace.", E007: "Missing closing brace.", E008: "Use = to assign a value.",
    E009: "A pasta value must be a whole number.", E010: "Missing unit. Add g after the number.",
    E011: "A sauce value goes in double quotes.", E013: "Missing closing quote.", E014: "basil can only be cooked or burned.",
    E015: "Unfinished instruction. End it with ~.", E016: "Unexpected character.",
    E017: "That variable already exists. Rename it.", E018: "That variable was never declared.",
  };

  function compilar(fuente) {
    const fallo = (codigo, linea, texto = ERRORES[codigo]) => { throw { codigo, linea, texto }; };
    const fichas = [];
    let linea = 1;
    for (const [t] of fuente.matchAll(/\n|[^\S\n]+|"[^"\n]*"|"|\d+|[A-Za-z_]\w*|[^\s]/g)) {
      if (t === "\n") linea++;
      else if (t === '"') fallo("E013", linea);
      else if (t.trim()) { if (!/^(".*"|\w+|[(){}=~.])$/.test(t)) fallo("E016", linea, `Unexpected character: ${t}`); fichas.push({ t, linea }); }
    }
    let i = 0;
    const ver = () => fichas[i]?.t, donde = () => (fichas[i - 1] || fichas[0])?.linea || 1;
    const pide = (t, codigo) => { if (ver() !== t) fallo(codigo, donde()); i++; };
    const nombre = () => { if (!/^[A-Za-z_]\w*$/.test(ver() || "") || ver() in TIPOS) fallo("E003", donde()); return fichas[i++].t; };

    function variable(ambito) {
      const tipo = fichas[i++].t, id = nombre();
      if (ambito.has(id)) fallo("E017", donde());
      pide("=", "E008");
      let v = ver() || "";
      if (tipo === "pasta") { if (!/^\d+$/.test(v)) fallo("E009", donde()); i++; if (ver() !== "g") fallo("E010", donde()); }
      if (tipo === "sauce" && v[0] !== '"') fallo("E011", donde());
      if (tipo === "basil") { if (!["cooked", "burned"].includes(v)) fallo("E014", donde()); v = String(v === "cooked"); }
      i++;
      pide("~", "E015");
      ambito.set(id, v);
      return { java: `${TIPOS[tipo]} ${id} = ${v};` };
    }

    const globales = new Map(), java = [], recetas = {};
    let principal = null;
    while (i < fichas.length) {
      if (ver() in TIPOS) { java.push(`    static ${variable(globales).java}`); continue; }
      if (ver() !== "recipe") fallo("", fichas[i].linea, `I don't know "${ver()}". Variables or a recipe go here.`);
      i++;
      const esMain = ver() === "main" && fichas[i + 1]?.t !== "(";
      if (esMain) i++;
      const id = nombre(), ambito = new Map(globales), cuerpo = [];
      pide("(", "E004");
      if (ver() in TIPOS) fallo("", donde(), "This mini version only cooks recipes without parameters.");
      pide(")", "E005");
      pide("{", "E006");
      while (ver() !== "}") {
        const f = fichas[i];
        if (!f) fallo("E007", donde());
        if (f.t in TIPOS) cuerpo.push(variable(ambito));
        else if (f.t === "serve") {
          i++; pide("(", "E004");
          const v = ver() || "";
          if (v[0] !== '"' && !ambito.has(v)) fallo("E018", f.linea);
          i++; pide(")", "E005"); pide("~", "E015");
          cuerpo.push({ java: `System.out.println(${v});`, sale: v[0] === '"' ? v : ambito.get(v) });
        } else if (f.t === "chef" && esMain) {
          i++; pide(".", "E016");
          const llama = nombre();
          pide("(", "E004"); pide(")", "E005"); pide("~", "E015");
          cuerpo.push({ java: `${llama}();`, llama, linea: f.linea });
        } else fallo("", f.linea, f.t === "chef" ? "chef only works inside main." : `I don't know "${f.t}".`);
      }
      i++;
      const receta = { cuerpo };
      if (esMain) principal = receta; else recetas[id] = receta;
      java.push(`    public static void ${esMain ? "main(String[] args)" : `${id}()`} {`, ...cuerpo.map((c) => `        ${c.java}`), "    }");
    }
    const salida = [];
    const cocinar = (r) => r.cuerpo.forEach((c) => {
      if (c.sale !== undefined) salida.push(c.sale.replace(/^"|"$/g, ""));
      if (c.llama) { if (!Object.hasOwn(recetas, c.llama)) fallo("", c.linea, `There is no recipe called ${c.llama}.`); cocinar(recetas[c.llama]); }
    });
    if (principal) cocinar(principal);
    return { java: `public class ProgramaGenerado {\n${java.join("\n")}\n}`, salida, principal };
  }

  const receta = $("#receta"), plato = $("#plato"), java = $("#java");
  receta.value = RECETA;
  function servir() {
    try {
      const r = compilar(receta.value);
      java.textContent = r.java;
      plato.classList.remove("quemado");
      plato.textContent = !r.principal ? "There is no recipe main, so nobody starts cooking." : r.salida.length ? r.salida.join("\n") : "Empty plate. Use serve() to show something.";
    } catch (e) {
      if (!e.texto) throw e;
      plato.classList.add("quemado");
      plato.textContent = `${e.codigo ? `${e.codigo}, ` : ""}line ${e.linea}: ${e.texto}`;
      java.textContent = "Fix the recipe first.";
    }
  }
  java.textContent = compilar(RECETA).java;
  $("#servir").addEventListener("click", servir);
  const quemar = $("#quemar");
  quemar.addEventListener("click", () => {
    const rota = quemar.textContent === "Restore the recipe";
    receta.value = rota ? RECETA : RECETA.replace("250g", "250");
    quemar.textContent = rota ? "Forget the grams" : "Restore the recipe";
    servir();
  });
}

/* ---------- Póster: tiempos reales, a 10 veces la velocidad ---------- */
{
  const MAX = 51.3, barras = [...document.querySelectorAll("#carrera .barra")];
  const pintar = (b, s) => {
    const fin = +b.dataset.s, listo = s >= fin;
    $("i", b).style.setProperty("--w", Math.min(s, fin) / MAX);
    $("b", b).textContent = `${Math.min(s, fin).toFixed(1)} s${listo ? b.dataset.extra || "" : ""}`;
  };
  barras.forEach((b) => pintar(b, MAX));
  $("#correr").addEventListener("click", (e) => {
    const boton = e.currentTarget;
    if (quieto.matches) return;
    boton.disabled = true;
    const inicio = performance.now();
    const paso = (t) => {
      const s = Math.max(0, (t - inicio) / 100); // 100 ms de pantalla = 1 s real
      barras.forEach((b) => pintar(b, s));
      if (s < MAX) requestAnimationFrame(paso);
      else { boton.disabled = false; boton.textContent = "Race again"; }
    };
    requestAnimationFrame(paso);
  });

  const DATOS = [["32×32", 17.2, 2.8], ["64×64", 30.3, 2.9], ["128×128", 13.5, 3.3], ["256×256", 14.5, 3.9], ["512×512", 13.8, 3.3], ["Heart", 15.9, 5.1]];
  const celda = (v, c) => `<td><span style="--w:${v / 30.3}" class="${c}"></span>${v}×</td>`;
  $("#aceleracion").innerHTML = DATOS.map(([g, n, a]) => `<tr><th scope="row">${g}</th>${celda(n, "nvidia")}${celda(a, "apple")}</tr>`).join("");
}
