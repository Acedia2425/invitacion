const $ = (s) => document.querySelector(s);
const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SORPRESA = { icono: "✨", texto: "Sorpréndeme" };
const cita = { plan: null, antojo: null, dia: null, hora: null };
const mayus = (t) => t[0].toUpperCase() + t.slice(1);

/* ── Navegación ── */
function ir(id) {
  document.querySelectorAll(".pantalla").forEach((p) => p.classList.toggle("activa", p.id === id));
  const antes = document.body.dataset.escena;
  document.body.dataset.escena = id;
  if (id === "jardin") Escena.mostrar();
  else if (antes === "jardin") setTimeout(() => Escena.ocultar(), 1200);
  if (id === "ramo") lluviaDePetalos();
  moverGata(id);
  const p = $("#" + id);
  p.scrollTop = 0;
  if (id === "invitacion") reiniciarNo();
  if (id === "elegir") pintarPaso(0);
  if (id === "boleto") pintarBoleto();
  setTimeout(() => p.querySelector("h1,h2")?.focus({ preventScroll: true }), 450);
}
// La gatita llega de un salto a su lugar en cada pantalla
const golpe = (s, px) => calma || $(s).animate([{ translate: "0 0" }, { translate: `0 ${px}px` }, { translate: "0 0" }], { duration: 420, easing: "ease-out" });
function moverGata(id) {
  if (id === "noche") Gata.ve("nido");
  if (id === "jardin") Gata.ve("jardin").then((ok) => ok && senalar());
  if (id === "ramo") Gata.ve("tarjeta", { espera: 1500, entra: -110 }).then((ok) => ok && (golpe(".tarjeta", 6), setTimeout(Gata.besar, 900)));
  if (id === "invitacion") Gata.ve("suelo", { espera: 250 });
  if (id === "boleto") Gata.ve("boleto", { espera: 350 }).then((ok) => ok && (golpe(".ticket", 5), setTimeout(Gata.besar, 1100)));
}
document.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir)));

/* ── Textos ── */
// Cada palabra entra por separado, con un pequeño retraso
function porPalabras(donde, texto, espera = 0, paso = 0.07) {
  donde.replaceChildren(...texto.split(" ").flatMap((p, i) => {
    const s = document.createElement("span");
    s.className = "palabra"; s.textContent = p;
    s.style.animationDelay = `${espera + i * paso}s`;
    return [s, " "];
  }));
}
const GATITA = CONFIG.gatita?.trim() || "la gatita";
// pone el nombre de la gatita en un texto, con mayúscula si abre la frase
const conGata = (t) => t.replace(/([.!?…]\s+|)\{gatita\}/g, (_, punto, pos) => punto + (punto || pos === 0 ? mayus(GATITA) : GATITA));
$("#gata button").setAttribute("aria-label", `Acariciar a ${GATITA}`);
$("#aprobada").textContent = `Aprobada por ${GATITA}. Solo falta que me la mandes.`;
const nombre = CONFIG.nombre.trim();
$("#saludo").textContent = nombre ? `${nombre}, esta noche florece algo para ti` : "Esta noche florece algo para ti";
porPalabras($("#mensaje"), CONFIG.mensaje, 1.5, 0.045);
$("#firma").textContent = CONFIG.firma;
$("#pregunta").textContent = CONFIG.invitacion;
$("#detalle").textContent = CONFIG.detalleInvitacion;
const wa = (texto) => `https://wa.me/${CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;

/* ── Cielo: estrellas, luciérnagas y polen ── */
const lienzo = $("#luces"), ctx = lienzo.getContext("2d");
let W, H, estrellas = [], bichos = [], polen = [], petalos = [], velo = 0;
const azar = (a, b) => a + Math.random() * (b - a);
function medir() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  lienzo.width = W * d; lienzo.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  estrellas = Array.from({ length: Math.min(160, (W * H) / 3800) }, () => ({ x: azar(0, W), y: azar(0, H * 0.7), r: azar(0.4, 1.4), f: azar(0, 6.3) }));
  if (calma) dibujar(0);
}
const bicho = () => ({ x: azar(0, W), y: azar(H * 0.3, H), a: azar(0, 6.3), v: azar(8, 22), f: azar(0, 6.3), r: azar(1.3, 2.4) });
function punto(x, y, r, alfa) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
  g.addColorStop(0, `rgba(255,236,180,${alfa})`);
  g.addColorStop(0.25, `rgba(255,205,120,${alfa * 0.45})`);
  g.addColorStop(1, "rgba(255,205,120,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
}
let antes = 0;
function dibujar(ms) {
  const t = ms / 1000, dt = Math.min(t - antes, 0.05);
  antes = t;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  const enJardin = document.body.dataset.escena === "jardin" || document.body.dataset.escena === "ramo";
  velo += ((enJardin ? 1 : 0) - velo) * Math.min(1, dt * 2.5);
  for (const e of estrellas) {
    const alto = Math.max(0, Math.min(1, (e.y / H - 0.14) / 0.14)); // no hay estrellas delante del jardín
    ctx.globalAlpha = (0.45 + 0.35 * Math.sin(t * 1.3 + e.f)) * (1 - alto * velo);
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const b of bichos) {
    b.a += azar(-1.6, 1.6) * dt;
    b.x = (b.x + Math.cos(b.a) * b.v * dt + W) % W;
    b.y += Math.sin(b.a) * b.v * dt;
    if (b.y < H * 0.2 || b.y > H) { b.a = -b.a; b.y = Math.max(H * 0.2, Math.min(H, b.y)); }
    punto(b.x, b.y, b.r, 0.45 + 0.45 * Math.sin(t * 2 + b.f));
  }
  polen = polen.filter((p) => (p.v -= dt) > 0);
  for (const p of polen) {
    p.x += p.dx * dt; p.y += p.dy * dt; p.dx *= 0.985; p.dy = p.dy * 0.985 - 6 * dt;
    punto(p.x, p.y, p.r, Math.min(1, p.v) * 0.8);
  }
  dibujarPetalos(t, dt);
  if (!calma) requestAnimationFrame(dibujar);
}
function estallar(x, y, n) {
  if (calma) return;
  for (let i = 0; i < n; i++) {
    const a = azar(0, 6.3), v = azar(20, 120);
    polen.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v, r: azar(0.8, 2), v: azar(1, 2.6) });
  }
}
/* Pétalos que caen girando */
const FOTOS_PETALO = ["blanco", "rosa"].map((c) => Object.assign(new Image(), { src: `img/petalo-${c}.webp` }));
let caen = false, siguiente = 0;
const petalo = (y) => {
  const lado = Math.random() < 0.72; // casi todos por los costados, para no tapar el texto
  return { x: lado ? (Math.random() < 0.5 ? azar(-0.04, 0.2) : azar(0.8, 1.04)) * W : azar(0.2, 0.8) * W, y, z: azar(0.1, 0.27), a: azar(0, 6.3), va: azar(-0.7, 0.7), g: azar(0, 6.3), vg: azar(1, 2.4), vy: azar(38, 78), f: azar(0, 6.3), im: FOTOS_PETALO[+(Math.random() < 0.5)] };
};
function lluviaDePetalos() {
  if (calma) return;
  caen = true;
  for (let i = 0; i < 18; i++) petalos.push(petalo(azar(-0.7, 0.35) * H));
}
function dibujarPetalos(t, dt) {
  const escena = document.body.dataset.escena;
  if (caen && escena === "ramo" && t > siguiente) { petalos.push(petalo(-60)); siguiente = t + azar(0.5, 1.1); }
  petalos = petalos.filter((p) => p.y < H + 80);
  for (const p of petalos) {
    p.y += p.vy * dt * (0.8 + 0.35 * Math.sin(t * 1.4 + p.f));
    p.x += Math.sin(t * 0.9 + p.f) * 26 * dt;
    p.a += p.va * dt; p.g += p.vg * dt;
    if (!p.im.naturalWidth) continue;
    const c = Math.cos(p.g);
    ctx.save();
    ctx.globalAlpha = (escena === "ramo" ? 1 : 0.35) * Math.min(1, (p.y + 60) / 60);
    ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(p.z, p.z * (Math.abs(c) < 0.12 ? 0.12 : c));
    ctx.drawImage(p.im, -p.im.naturalWidth / 2, -p.im.naturalHeight / 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

medir();
bichos = Array.from({ length: 10 }, bicho);
addEventListener("resize", medir);
calma ? dibujar(0) : requestAnimationFrame(dibujar);

/* ── 1. Mantener la luz ── */
const luz = $("#luz");
let carga = 0, sosteniendo = false, encendida = false, ultimo = 0;
function cargar(ms) {
  const dt = (ms - ultimo) / 1000; ultimo = ms;
  carga = Math.max(0, Math.min(1, carga + (sosteniendo ? dt / 1.4 : -dt / 0.5)));
  luz.style.setProperty("--p", Gata.luz = carga);
  if (carga >= 1) return encender();
  if (sosteniendo || carga > 0) requestAnimationFrame(cargar);
}
function encender() {
  if (encendida) return;
  encendida = true;
  luz.style.setProperty("--p", Gata.luz = 1);
  navigator.vibrate?.(40);
  const r = luz.getBoundingClientRect();
  estallar(r.x + r.width / 2, r.y + r.height / 2, 60);
  setTimeout(() => ir("jardin"), calma ? 0 : 500);
}
luz.addEventListener("pointerdown", (e) => {
  if (encendida) return;
  luz.setPointerCapture(e.pointerId);
  sosteniendo = true;
  Gata.gesto("pata", 3000); // ella también quiere tocarla
  if (carga === 0) { ultimo = performance.now(); requestAnimationFrame(cargar); }
});
for (const ev of ["pointerup", "pointercancel"]) luz.addEventListener(ev, () => {
  sosteniendo = false;
  if (encendida) return;
  $("#pista-luz").textContent = "Un poquito más, no la sueltes";
  Gata.gesto("mira", 1600);
});
luz.addEventListener("contextmenu", (e) => e.preventDefault());
luz.addEventListener("click", (e) => { if (e.detail === 0) encender(); }); // teclado y lectores de pantalla

/* ── 2. Jardín ── */
const frases = CONFIG.frases.slice(0, Escena.total);
let abiertos = 0;
$("#flores").innerHTML = Array.from({ length: Escena.total }, (_, i) => `<button class="lirio" type="button" aria-label="Capullo ${i + 1}"></button>`).join("");
$("#puntos").innerHTML = frases.map(() => "<i></i>").join("");
const lirios = [...document.querySelectorAll(".lirio")];
function ubicarLirios() {
  lirios.forEach((b, i) => {
    const { x, y, r } = Escena.lugar(i);
    b.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px`;
  });
}
Escena.carga.then(ubicarLirios);
addEventListener("resize", ubicarLirios);

let turnoFrase;
function decir(texto) {
  const f = $("#frase");
  if (f.dataset.texto === texto) return;
  f.dataset.texto = texto;
  f.classList.add("cambia");
  clearTimeout(turnoFrase);
  turnoFrase = setTimeout(() => { porPalabras(f, texto); f.classList.remove("cambia"); }, 320);
}
// si pasa un rato sin tocar nada, la gatita muestra un capullo con la pata
let turnoSenal;
function senalar(espera = 700) {
  clearTimeout(turnoSenal);
  if (abiertos < frases.length) turnoSenal = setTimeout(() => { if (Gata.sitio !== "jardin") return; Gata.gesto("pata", 1900); senalar(6500); }, espera);
}
function florecer(i) {
  const { x, y } = Escena.lugar(i);
  lirios[i].classList.add("abierto");
  lirios[i].setAttribute("aria-label", "Lirio abierto");
  Escena.abrir(i);
  setTimeout(() => estallar(x, y, 34), calma ? 0 : 900);
  Gata.gesto("arriba", 3200);
  Gata.destello(x, y);
  bichos.push(bicho(), bicho());
}
lirios.forEach((b, i) => b.addEventListener("click", () => {
  if (!b.classList.contains("abierto")) {
    if (abiertos >= frases.length) return;
    b.dataset.frase = frases[abiertos];
    $("#puntos").children[abiertos++].className = "hecho";
    navigator.vibrate?.(15);
    florecer(i);
    senalar(8000);
    if (abiertos === frases.length) {
      // si hay menos frases que lirios, los que quedan se abren solos
      lirios.map((_, k) => k).filter((k) => !lirios[k].classList.contains("abierto")).forEach((k, n) => {
        lirios[k].dataset.frase = frases.at(-1);
        setTimeout(() => florecer(k), 700 + n * 450);
      });
      setTimeout(() => { $("#juntar").disabled = false; $(".pie").classList.add("listo"); Gata.besar(); }, calma ? 0 : 3200);
    }
  }
  decir(b.dataset.frase);
}));
$("#juntar").addEventListener("click", () => {
  $("#juntar").disabled = true;
  $("#jardin").classList.add("saliendo");
  Escena.salir();
  Gata.vete();
  setTimeout(() => ir("ramo"), calma ? 0 : 900);
});

/* ── 4. "Otro día mejor": un no que siempre acaba en sí ── */
const no = $("#no"), TEXTO_NO = no.textContent, excusas = CONFIG.excusas;
let intentos = 0, porLaGata = false, ronda = 0;
function reiniciarNo() {
  intentos = 0; porLaGata = false; ronda++;
  no.textContent = TEXTO_NO;
  no.disabled = false;
  no.className = "boton linea";
  $("#caja-no").classList.remove("con-gata");
  $("#detalle").textContent = CONFIG.detalleInvitacion;
  $("#si").style.scale = 1;
}
const mover = (cuadros, opciones) => (calma ? Promise.resolve() : no.animate(cuadros, opciones).finished);
async function escaparEnMoto(alLlegar) {
  no.textContent = "🏍️💨";
  await mover([{ transform: "none" }, { transform: "translateX(18px) rotate(3deg)", offset: 0.25 }, { transform: "translateX(-120vw) rotate(-4deg)" }], { duration: 950, easing: "ease-in", fill: "forwards" });
  no.getAnimations().forEach((a) => a.cancel());
  alLlegar();
  await mover([{ transform: "translateX(120vw)" }, { transform: "translateX(-12px)", offset: 0.8 }, { transform: "none" }], { duration: 800, easing: "ease-out" });
}
no.addEventListener("click", async () => {
  if (intentos >= excusas.length) {
    porLaGata = true;
    return ir("elegir");
  }
  const mia = ronda, n = intentos++, { texto, boton } = excusas[n];
  const cambiar = () => {
    if (mia !== ronda) return;
    $("#detalle").textContent = conGata(texto);
    no.textContent = conGata(boton);
    $("#si").style.scale = 1 + intentos * 0.025;
  };
  navigator.vibrate?.(20);
  no.disabled = true;
  if (n === 0) { Gata.gesto("pata", 1100); await escaparEnMoto(cambiar); }
  else {
    if (n === 1) { $("#caja-no").classList.add("con-gata"); await Promise.race([Gata.ve("boton"), new Promise((s) => setTimeout(s, 2000))]); }
    cambiar();
    if (n === excusas.length - 1) Gata.besar();
    if (n === excusas.length - 1) no.className = "boton"; // ya es otro sí
    await mover([{ transform: "none" }, { transform: "translateY(5px) rotate(-1.5deg)" }, { transform: "rotate(1deg)" }, { transform: "none" }], { duration: 380 });
  }
  if (mia === ronda) no.disabled = false;
});
$("#si").addEventListener("click", () => (porLaGata = false));

/* ── 5. Elegir ── */
const sinTilde = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function fechas() {
  const libres = CONFIG.diasLibres.map(sinTilde), lista = [], d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 90 && lista.length < CONFIG.cuantasFechas; i++) {
    d.setDate(d.getDate() + 1);
    const semana = d.toLocaleDateString("es", { weekday: "long" });
    if (libres.includes(sinTilde(semana)))
      lista.push({ semana: mayus(semana), corta: d.toLocaleDateString("es", { day: "numeric", month: "short" }), larga: `${semana} ${d.getDate()} de ${d.toLocaleDateString("es", { month: "long" })}` });
  }
  return lista;
}
const DIAS = fechas();
const PASOS = [
  { titulo: "¿Qué se te antoja hacer?", clave: "plan", lista: [...CONFIG.planes, SORPRESA] },
  { titulo: "¿Y de comer?", clave: "antojo", lista: [...CONFIG.antojos, SORPRESA] },
  { titulo: "¿Cuándo nos vemos?" },
];
let paso = 0;
function boton(clave, valor, html, clase = "") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "opcion " + clase;
  b.dataset.clave = clave;
  b.innerHTML = html;
  b.setAttribute("aria-pressed", cita[clave] === valor);
  b.addEventListener("click", () => {
    cita[clave] = valor;
    document.querySelectorAll(`#opciones [data-clave=${clave}]`).forEach((o) => o.setAttribute("aria-pressed", o === b));
    $("#listo").disabled = !(cita.dia && cita.hora);
    const actual = paso;
    if (paso < 2) setTimeout(() => { if (paso === actual) pintarPaso(actual + 1, true); }, 380);
  });
  return b;
}
function rejilla(botones, clase = "") {
  const r = document.createElement("div");
  r.className = "rejilla " + clase;
  r.append(...botones);
  return r;
}
function sub(t) {
  const p = document.createElement("p");
  p.className = "sub"; p.textContent = t;
  return p;
}
function pintarPaso(n, enfocar) {
  Gata.paso = paso = n;
  Gata.ve("paso");
  const { titulo, clave, lista } = PASOS[n], caja = $("#opciones");
  $("#paso-titulo").textContent = titulo;
  document.querySelectorAll(".pasos i").forEach((i, k) => i.classList.toggle("hecho", k <= n));
  $("#listo").hidden = n < 2;
  $("#listo").disabled = !(cita.dia && cita.hora);
  if (clave) caja.replaceChildren(rejilla(lista.map((o) => boton(clave, o, `<span class="icono" aria-hidden="true">${o.icono}</span><span>${o.texto}</span>`))));
  else caja.replaceChildren(
    sub("El día"), rejilla(DIAS.map((d) => boton("dia", d, `<span>${d.semana}</span><small>${d.corta}</small>`, "baja")), "tres"),
    sub("La hora"), rejilla(CONFIG.horas.map((h) => boton("hora", h, h, "baja"))),
  );
  if (!calma) caja.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "ease-out" });
  $("#elegir").scrollTop = 0;
  if (enfocar) $("#paso-titulo").focus({ preventScroll: true });
}
$("#atras").addEventListener("click", () => (paso ? pintarPaso(paso - 1, true) : ir("invitacion")));
$("#listo").addEventListener("click", () => ir("boleto"));

/* ── 6. Boleto ── */
function pintarBoleto() {
  $("#t-cuando").replaceChildren(mayus(cita.dia.larga), document.createElement("br"), cita.hora);
  $("#t-plan").textContent = cita.plan.texto;
  $("#t-antojo").textContent = cita.antojo.texto;
  $("#wa-cita").href = wa(`¡Sí quiero salir contigo! 🌙\n\nCuándo: ${cita.dia.larga}, ${cita.hora}\nPlan: ${cita.plan.texto}\nAntojo: ${cita.antojo.texto}\n\nGracias por los lirios 🌸${porLaGata ? `\n\nPD: voy por ${GATITA} 🐈‍⬛` : ""}`);
  estallar(W / 2, H * 0.4, 70);
}

ir("noche");
