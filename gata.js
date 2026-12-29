// La gatita: es una sola y acompaña toda la página, saltando de una pantalla a otra.
// Cada pose es una foto sobre una malla que se deforma para que respire, mueva la cola, las orejas y la cabeza.
const Gata = (() => {
  const caja = document.querySelector("#gata"), lienzo = caja.querySelector("canvas"), mano = caja.querySelector("button"), voz = caja.querySelector("p");
  const quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LADO = 320, BX = 160, BY = 232; // el recuadro que viaja con ella y dónde apoya las patas en él
  // Medidas sobre la hoja de fotos (1500 × 1000). pie: dónde se apoya · cab: cabeza y radio · cue: cuello
  // miembro: [desde, hasta, ancho] · orejas y ojos: puntas y centros
  const POSES = {
    mira: { caja: [86, 30, 350, 458], pie: [265, 466], cab: [190, 115, 85], cue: [200, 205], cola: [400, 455, 262, 455, 34], orejas: [130, 50, 250, 55], ojos: [159, 127, 10.5, 9.5, 214, 130, 11, 9.5], panza: [300, 330] },
    arriba: { caja: [568, 26, 419, 462], pie: [756, 479], cab: [705, 120, 85], cue: [705, 200], cola: [855, 415, 975, 420, 40], orejas: [663, 45, 765, 65], ojos: [656, 101, 9, 9, 703, 111, 11, 9.5], panza: [780, 330] },
    pata: { caja: [1041, 32, 441, 458], pie: [1265, 481], cab: [1245, 120, 80], cue: [1240, 195], cola: [1352, 412, 1470, 420, 40], brazo: [1160, 215, 1080, 70, 62], orejas: [1230, 50, 1312, 80], ojos: [1206, 102, 7, 7.5, 1241, 118, 10, 8.5], panza: [1290, 340] },
    echada: { caja: [32, 578, 460, 346], pie: [265, 815], cab: [148, 690, 90], cue: [150, 770], cola: [452, 765, 452, 905, 30], orejas: [80, 598, 220, 600], ojos: [116, 689.5, 12, 10.5, 178, 690, 12, 10.5], panza: [320, 745] },
    salto: { caja: [514, 589, 473, 318], pie: [750, 850], cab: [605, 665, 50], cue: [650, 690], cola: [868, 712, 972, 603, 40], orejas: [0, 0, 0, 0], ojos: [0, 0, 1, 1, 0, 0, 1, 1], panza: [760, 740] },
    lame: { caja: [1044, 540, 400, 440], pie: [1200, 962], cab: [1340, 640, 90], cue: [1250, 660], cola: [1080, 930, 1240, 930, 34], orejas: [1305, 570, 1340, 585], ojos: [0, 0, 1, 1, 0, 0, 1, 1], panza: [1160, 780], vuelta: -1 },
  };
  const NADA = [0, 0, 1, 0, 1];

  /* ── Dónde se pone en cada pantalla ── */
  const q = (s) => document.querySelector(s), cuadro = (s) => q(s).getBoundingClientRect();
  const alto = (px) => px / 440; // escala para que, sentada, mida esos píxeles
  const LUGARES = {
    // sentada bajo la luz, que le queda justo al alcance de la pata
    nido() {
      const n = cuadro(".nido"), l = cuadro("#luz"), e = alto(n.height);
      return { x: l.x + l.width / 2 + 178 * e, y: n.bottom, e, pose: "arriba", tinte: [0.5, 0.58, 0.8], foco: [l.x + l.width / 2, l.y + l.height / 2, 230, 0.3 + 1.1 * api.luz] };
    },
    // entre el pasto, al pie de los lirios
    jardin() {
      const p = Escena.proyectar(600, 1192), f = Escena.lugar(2), y = Math.min(p.y, innerHeight - 92);
      return { x: Math.min(p.x, innerWidth - 66), y, e: alto(Math.min(345 * p.e, y - f.y - f.r * 0.82)), pose: "mira", tinte: [0.6, 0.67, 0.8], suelo: 1, hierba: q(".pie.listo") ? 0 : p.e };
    },
    // recostada sobre la tarjeta, junto al ramo
    tarjeta() { const r = cuadro(".tarjeta"); return { x: r.right - 84, y: r.top + 5, e: 0.3, pose: "echada", tinte: [0.9, 0.9, 0.98] }; },
    // al pie de la invitación, mirando los botones
    suelo() {
      const r = cuadro("#caja-no"), y = innerHeight - 26;
      return { x: innerWidth / 2 + 22, y, e: alto(Math.max(72, Math.min(178, y - r.bottom - 16))), pose: "arriba", tinte: [0.72, 0.77, 0.92] };
    },
    // encima del botón "Otro día mejor"
    boton() { const r = cuadro("#no"); return { x: r.right - 62, y: r.top + 3, e: 0.27, dir: -1, pose: "echada", tinte: [0.9, 0.9, 0.98] }; },
    // sobre la barra de avance, en el paso que toca
    paso() { const r = q(".pasos").children[api.paso].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 2, e: alto(Math.min(76, innerHeight * 0.095)), pose: "mira", tinte: [0.88, 0.9, 1] }; },
    // recostada sobre el boleto
    boleto() { const r = cuadro(".ticket"); return { x: r.x + r.width * 0.56, y: r.top + 5, e: 0.36, pose: "echada", tinte: [0.92, 0.92, 1] }; },
  };

  /* ── Pintura ── */
  const VERT = `attribute vec2 a;varying vec2 u;
uniform vec4 uCaja,uCab,uCola,uBrazo,uOrejas;uniform vec2 uPie,uPos,uRes,uCue,uMov,uAnchos,uAOr,uPanza;
uniform float uE,uDir,uRot,uSy,uACola,uABrazo,uAire,uModo;
vec2 gira(vec2 p,vec2 c,float g){float s=sin(g),k=cos(g);p-=c;return c+vec2(k*p.x-s*p.y,s*p.x+k*p.y);}
vec2 miembro(vec2 p,vec4 m,float g,float ancho){vec2 d=m.zw-m.xy;float l=max(length(d),.01);d/=l;vec2 r=p-m.xy;
  float t=dot(r,d)/l,lado=abs(dot(r,vec2(-d.y,d.x)));
  return gira(p,m.xy,g*smoothstep(0.,1.,t)*(1.-smoothstep(1.1,1.3,t))*(1.-smoothstep(ancho,ancho*1.6,lado)));}
float gau(vec2 d,float r){return exp(-dot(d,d)/(r*r));}
void main(){
  vec2 p=uCaja.xy+a*uCaja.zw;u=p;
  if(uModo<1.5){
    p+=(p-uPanza)*uAire*gau(p-uPanza,120.);
    p=miembro(p,uCola,uACola,uAnchos.x);p=miembro(p,uBrazo,uABrazo,uAnchos.y);
    p+=vec2(-5.,5.)*uAOr.x*gau(u-uOrejas.xy,26.)+vec2(5.,5.)*uAOr.y*gau(u-uOrejas.zw,26.);
    float w=1.-smoothstep(uCab.z*.85,uCab.z*1.35,distance(u,uCab.xy));
    p=gira(p,uCue,uCab.w*w)+uMov*w;
  }
  vec2 v=(p-uPie)*uE;v*=vec2(1.+(1.-uSy)*.5,uSy);v=gira(v,vec2(0.),uRot);v.x*=uDir;v+=uPos;
  gl_Position=vec4(v/uRes*2.-1.,0.,1.);gl_Position.y*=-1.;}`;
  const FRAG = `precision highp float;varying vec2 u;uniform sampler2D uGata,uHierba;
uniform vec4 uCaja,uFoco,uOjoA,uOjoB;uniform vec3 uTinte;uniform vec2 uPie;uniform float uModo,uAlfa,uParpado,uSuelo,uE;
vec4 lee(vec2 p){return texture2D(uGata,p/vec2(1500.,1000.));}
vec4 ojo(vec4 c,vec4 o,inout float brillo){vec2 d=(u-o.xy)/o.zw;float en=1.-smoothstep(.95,1.2,length(d));
  float tapa=en*(1.-smoothstep(-.15,.15,d.y-(-1.35+2.7*uParpado+.2*d.x*d.x)));
  brillo+=en*(1.-tapa);return mix(c,lee(u-vec2(0.,o.w*2.1)),tapa);}
void main(){
  if(uModo>1.5){vec4 h=texture2D(uHierba,(u-uCaja.xy)/uCaja.zw);gl_FragColor=vec4(h.rgb*.8,h.a)*uAlfa;return;}
  if(uModo>.5){float s=0.;for(int i=0;i<12;i++){float f=float(i),r=(i<6?4.:9.)/uE;s+=lee(u+r*vec2(cos(f*1.047),sin(f*1.047))).a;}
    gl_FragColor=vec4(0.,0.,0.,s/12.*uAlfa);return;}
  float br=0.;vec4 c=ojo(ojo(lee(u),uOjoA,br),uOjoB,br);
  float al=max(c.a,.003);vec3 k=pow(c.rgb/al,vec3(1.08));
  float cerca=exp(-dot(u-uFoco.xy,u-uFoco.xy)/(uFoco.z*uFoco.z))*uFoco.w;
  float piso=mix(1.,.5,uSuelo*smoothstep(uPie.y-150.,uPie.y,u.y));
  vec3 luz=uTinte*piso+vec3(1.,.72,.4)*cerca;
  luz=max(luz,vec3(.92)*min(br,1.));
  gl_FragColor=vec4(min(k*luz,1.)*al,al)*uAlfa;}`;
  const N = 28; // la malla
  let gl, U, imagenes, listo = false, d = 1;
  const foto = (src) => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = src; });
  function iniciarGL() {
    gl = lienzo.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) throw new Error("no disponible");
    const pr = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const v = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push((i + a) / N, (j + b) / N);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(pr, "a"));
    gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const sitios = {};
    U = (n) => (n in sitios ? sitios[n] : (sitios[n] = gl.getUniformLocation(pr, n)));
    imagenes.forEach((im, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
      gl.uniform1i(U(["uGata", "uHierba"][i]), i);
    });
  }
  function medir() { d = Math.min(devicePixelRatio || 1, 2); lienzo.width = lienzo.height = LADO * d; }

  /* ── Estado ── */
  let sitio = null, brinco = null, turno = 0, oculta = true, alfa = 0, aterrizo = -9, gestoActual = null, previo = 0;
  let pos = { x: 0, y: 0, e: 0.4, dir: 1 }, tinte = [0.5, 0.58, 0.8], pasto = 0, hierbaE = 0;
  let pose = "arriba", dirPose = 1, antes = null, cambio = -9;
  let ojos = { t: 2, largo: 0.22 }, oreja = { t: 3, cual: 0 }, ocio = 12, vista = { x: 0, y: 0, tx: 0, ty: 0, hasta: 0 }, destello = null;
  const azar = (a, b) => a + Math.random() * (b - a), suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const ahora = () => performance.now() / 1000;

  function ciclo(ms) {
    requestAnimationFrame(ciclo);
    if (!listo || !sitio) return;
    const t = ms / 1000, dt = Math.min(0.05, Math.max(0, t - previo)); previo = t;
    const m = LUGARES[sitio]();
    let rot = 0, sy = 1, enAire = 0, agachada = false;
    if (brinco) {
      const s = t - brinco.t0, de = brinco.de, hacia = brinco.fuera ? { ...m, x: brinco.fuera, y: de.y - 30, e: de.e } : m;
      const k = Math.max(0, Math.min(1, (s - 0.17) / brinco.dura));
      if (s < 0.17 && !brinco.entra) { sy = 1 - 0.13 * Math.sin((s / 0.17) * 1.57); pos = { ...de }; agachada = true; } // toma impulso sin cambiar de pose
      else {
        enAire = +(k < 0.84 || !!brinco.fuera); // baja las patas justo antes de tocar el suelo
        const dx = hacia.x - de.x, dy = hacia.y - de.y;
        pos = { x: de.x + dx * k, y: de.y + dy * k - brinco.alto * 4 * k * (1 - k), e: de.e + (hacia.e - de.e) * k, dir: enAire ? brinco.dir : m.dir ?? 1 };
        rot = !enAire ? 0 : Math.max(-0.6, Math.min(0.75, Math.atan2(-(dy - brinco.alto * 4 * (1 - 2 * k)), Math.max(60, Math.abs(dx))) * 0.62));
      }
      if (k >= 1) {
        const fin = brinco; brinco = null; aterrizo = t; enAire = 0; rot = 0;
        if (fin.fuera) oculta = true;
        fin.si(true);
      }
    }
    if (!brinco && !oculta) {
      pos = { x: m.x, y: m.y, e: m.e, dir: m.dir ?? 1 };
      const a = t - aterrizo;
      sy = quieta ? 1 : 1 - 0.2 * Math.exp(-8 * a) * Math.cos(18 * a);
    }
    alfa += ((oculta ? 0 : 1) - alfa) * Math.min(1, dt * (oculta ? 14 : 7));
    if (gestoActual && t > gestoActual.hasta) gestoActual = null;
    const quiere = agachada ? pose : enAire ? "salto" : gestoActual?.pose ?? (oculta ? pose : m.pose);
    const dir = agachada ? dirPose : pos.dir * (POSES[quiere].vuelta ?? 1);
    if (quiere !== pose || dir !== dirPose) { antes = { pose, dir: dirPose }; pose = quiere; dirPose = dir; cambio = t; }
    vivir(t, dt, m);
    tinte = tinte.map((c, i) => c + (m.tinte[i] - c) * Math.min(1, dt * 3));
    pasto += ((m.hierba && !brinco ? 1 : 0) - pasto) * Math.min(1, dt * (m.hierba ? 9 : 5));
    caja.style.transform = `translate3d(${(pos.x - BX).toFixed(2)}px,${(pos.y - BY).toFixed(2)}px,0)`;
    const acostada = pose === "echada", e = pos.e;
    mano.hidden = oculta || !!brinco;
    mano.style.cssText = acostada
      ? `left:${BX - 190 * e}px;top:${BY - 225 * e}px;width:${380 * e}px;height:${222 * e}px`
      : `left:${BX - 125 * e}px;top:${BY - 430 * e}px;width:${250 * e}px;height:${425 * e}px`;
    pintar(t, m, rot, sy, enAire);
  }
  // lo que hace sola: pestañear, mover una oreja, lavarse, seguir el dedo con la cabeza
  function vivir(t, dt, m) {
    if (t > ojos.t + ojos.largo) ojos = { t: t + (Math.random() < 0.2 ? 0.12 : azar(2.2, 6)), largo: 0.22 };
    if (t > oreja.t + 0.5) oreja = { t: t + azar(2.5, 7), cual: +(Math.random() < 0.5) };
    if (t > ocio) { ocio = t + azar(11, 18); if (!brinco && !gestoActual && !oculta) m.pose === "echada" ? besar() : sitio !== "nido" && gesto("lame", 2800); }
    if (t > vista.hasta) vista.tx = vista.ty = 0;
    vista.x += (vista.tx - vista.x) * Math.min(1, dt * 5); vista.y += (vista.ty - vista.y) * Math.min(1, dt * 5);
  }
  function pintar(t, m, rot, sy, enAire) {
    if (!gl) return pintarSimple(rot);
    const T = quieta ? 0 : t;
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (alfa < 0.01) return;
    gl.uniform2f(U("uRes"), LADO, LADO); gl.uniform1f(U("uSy"), sy); gl.uniform1f(U("uRot"), rot);
    gl.uniform3fv(U("uTinte"), tinte); gl.uniform1f(U("uSuelo"), m.suelo ? pasto : 0);
    const s = (t - ojos.t) / ojos.largo;
    gl.uniform1f(U("uParpado"), s > 0 && s < 1 ? suave(0, 0.35, s) * (1 - suave(0.6, 1, s)) : 0);
    const o = t - oreja.t, tic = quieta || o < 0 ? 0 : Math.sin(o * 26) * Math.exp(-o * 9);
    gl.uniform2f(U("uAOr"), oreja.cual ? tic : 0, oreja.cual ? 0 : tic);
    gl.uniform1f(U("uAire"), quieta ? 0 : 0.018 * Math.sin(T * 1.9));
    const k = (t - cambio) / (enAire || antes?.pose === "salto" ? 0.05 : 0.13);
    const cuerpo = (nombre, dir, a) => {
      const p = POSES[nombre], c = p.cola, b = p.brazo ?? NADA, lame = nombre === "lame" && !quieta;
      gl.uniform4fv(U("uCaja"), p.caja); gl.uniform2fv(U("uPie"), p.pie); gl.uniform2fv(U("uCue"), p.cue); gl.uniform2fv(U("uPanza"), p.panza);
      gl.uniform4f(U("uCab"), ...p.cab, lame ? 0.055 * Math.sin(T * 11) * (0.6 + 0.4 * Math.sin(T * 2.3)) : (vista.x * dir * 0.07 + (quieta ? 0 : 0.012 * Math.sin(T * 0.8))));
      gl.uniform2f(U("uMov"), lame ? 0 : vista.x * dir * 7, lame ? 0 : vista.y * 5);
      gl.uniform4f(U("uCola"), c[0], c[1], c[2], c[3]); gl.uniform4f(U("uBrazo"), b[0], b[1], b[2], b[3]); gl.uniform2f(U("uAnchos"), c[4], b[4]);
      const vaiven = Math.sin(T * 1.5) * (0.65 + 0.35 * Math.sin(T * 0.37));
      gl.uniform1f(U("uACola"), (nombre === "mira" || nombre === "lame" ? 0.045 : nombre === "echada" ? 0.17 : 0.2) * vaiven * +!quieta);
      gl.uniform1f(U("uABrazo"), quieta ? 0 : 0.1 * Math.sin(T * 7));
      gl.uniform4fv(U("uOrejas"), p.orejas); gl.uniform4fv(U("uOjoA"), p.ojos.slice(0, 4)); gl.uniform4fv(U("uOjoB"), p.ojos.slice(4));
      gl.uniform1f(U("uE"), pos.e); gl.uniform1f(U("uDir"), dir);
      // la luz más cercana, llevada a las medidas de la foto
      let f = m.foco;
      if (destello) { const v = t - destello.t; v > 3 ? (destello = null) : (f = [destello.x, destello.y, 330, 1.05 * suave(0.3, 1.1, v) * (1 - suave(1.2, 3, v))]); }
      f ? gl.uniform4f(U("uFoco"), ((f[0] - pos.x) / pos.e) * dir + p.pie[0], (f[1] - pos.y) / pos.e + p.pie[1], f[2] / (f === m.foco ? pos.e * 1.6 : pos.e * 1.6), f[3]) : gl.uniform4f(U("uFoco"), 0, 0, 1, 0);
      const pinta = (modo, x, y, al) => { gl.uniform1f(U("uModo"), modo); gl.uniform2f(U("uPos"), x, y); gl.uniform1f(U("uAlfa"), al); gl.drawArrays(gl.TRIANGLES, 0, N * N * 6); };
      if (nombre !== "salto") pinta(1, BX + 2, BY + 5, 0.42 * a);
      pinta(0, BX, BY, a);
    };
    if (antes && k < 1) cuerpo(antes.pose, antes.dir, alfa * (1 - suave(0.5, 1, k)));
    cuerpo(pose, dirPose, alfa * (antes ? suave(0, 0.5, k) : 1));
    if (pasto > 0.01 && (hierbaE = m.hierba || hierbaE)) {
      gl.uniform4f(U("uCaja"), 0, 0, 286, 190); gl.uniform2f(U("uPie"), 136, 104);
      gl.uniform1f(U("uE"), hierbaE); gl.uniform1f(U("uDir"), 1); gl.uniform1f(U("uRot"), 0); gl.uniform1f(U("uSy"), 1);
      gl.uniform1f(U("uModo"), 2); gl.uniform2f(U("uPos"), BX, BY); gl.uniform1f(U("uAlfa"), pasto * alfa);
      gl.drawArrays(gl.TRIANGLES, 0, N * N * 6);
    }
  }
  // Teléfonos sin WebGL: la foto, sin deformar
  function pintarSimple(rot) {
    const x = lienzo.getContext("2d"), p = POSES[pose], [cx, cy, an, al] = p.caja, k = imagenes[0].width / 1500;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, LADO, LADO);
    x.globalAlpha = alfa; x.translate(BX, BY); x.scale(dirPose * pos.e, pos.e); x.rotate(rot);
    x.drawImage(imagenes[0], cx * k, cy * k, an * k, al * k, cx - p.pie[0], cy - p.pie[1], an, al);
  }

  /* ── Lo que se le puede pedir ── */
  function saltar(op) {
    const de = op.entra ? { x: op.entra, y: innerHeight * 0.55, e: LUGARES[sitio]().e, dir: 1 } : { ...pos };
    const m = LUGARES[sitio](), dx = (op.fuera ?? m.x) - de.x, lejos = Math.hypot(dx, m.y - de.y);
    oculta = false; gestoActual = null;
    if (op.entra) { pos = de; alfa = 1; }
    brinco = { t0: ahora() - (op.entra ? 0.17 : 0), de, dir: dx > 0 ? -1 : 1, dura: Math.min(0.95, 0.42 + lejos / 900), alto: Math.min(130, 26 + lejos * 0.24), ...op };
  }
  function ve(nuevo, { espera = 0, entra } = {}) {
    const mio = ++turno;
    brinco?.si(false);
    return carga.then(() => new Promise((si) => setTimeout(() => {
      if (mio !== turno) return si(false);
      const primera = sitio === null;
      sitio = nuevo;
      if (primera || quieta) { brinco = null; oculta = false; aterrizo = -9; return si(true); }
      saltar({ entra: entra ?? (oculta ? -110 : undefined), si });
    }, quieta ? 0 : espera)));
  }
  // se va de un salto por un costado
  function vete() { if (quieta || !sitio || oculta) return; ++turno; brinco?.si(false); saltar({ fuera: innerWidth + 150, si() {} }); }
  function gesto(p, ms, x) { if (brinco || oculta) return; gestoActual = { pose: p, hasta: ahora() + ms / 1000 }; ocio = ahora() + azar(11, 18); }
  const besar = () => { ojos = { t: ahora(), largo: 1.9 }; }; // el pestañeo lento con que las gatas dicen "te quiero"
  function mirar(x, y) {
    vista.tx = Math.max(-1, Math.min(1, (x - pos.x) / (innerWidth * 0.5))); vista.ty = Math.max(-1, Math.min(1, (y - pos.y + 330 * pos.e) / (innerHeight * 0.4)));
    vista.hasta = ahora() + 2.5;
  }
  function decir(texto) {
    voz.textContent = texto;
    voz.style.cssText = `left:${BX - (pose === "echada" ? 75 : 40) * pos.e * dirPose * (POSES[pose].vuelta ?? 1)}px;bottom:${LADO - BY + (pose === "echada" ? 245 : 455) * pos.e}px`;
    voz.classList.remove("habla"); void voz.offsetWidth; voz.classList.add("habla");
  }
  let caricias = 0;
  mano.addEventListener("click", () => {
    const n = caricias++;
    navigator.vibrate?.([22, 34, 22, 34, 22, 34, 22, 34, 22]); // ronroneo
    decir(["Prrr…", "Miau", "Prrrrr…"][n % 3]);
    for (let i = 0; i < 5 && !quieta; i++) {
      const c = document.createElement("i");
      c.style.cssText = `left:${BX + azar(-34, 34)}px;top:${BY - (pose === "echada" ? 170 : 330) * pos.e + azar(-10, 10)}px;--x:${azar(-34, 34)}px;--g:${azar(-30, 30)}deg;animation-delay:${i * 0.11}s`;
      c.addEventListener("animationend", () => c.remove());
      caja.append(c);
    }
    LUGARES[sitio]().pose === "echada" || n % 3 === 2 ? besar() : gesto(["lame", "pata"][n % 3], 2300);
  });
  addEventListener("pointerdown", (e) => mirar(e.clientX, e.clientY));
  addEventListener("pointermove", (e) => mirar(e.clientX, e.clientY));
  addEventListener("resize", medir);

  const carga = Promise.all([foto(FOTOS_GATA.poses), foto(FOTOS_GATA.hierba)]).then((r) => {
    imagenes = r; medir();
    try { iniciarGL(); } catch (e) { console.warn("Sin WebGL, gatita simple:", e.message); gl = null; }
    lienzo.addEventListener("webglcontextlost", (e) => { e.preventDefault(); listo = false; });
    lienzo.addEventListener("webglcontextrestored", () => { iniciarGL(); listo = true; });
    listo = true;
    requestAnimationFrame(ciclo);
  }).catch((e) => console.warn("Sin la gatita:", e)); // la página sigue funcionando sin ella
  const api = {
    carga, ve, vete, gesto, besar, mirar, decir, luz: 0, paso: 0,
    destello(x, y) { destello = { x, y, t: ahora() }; },
    get sitio() { return sitio; }, get enCamino() { return !!brinco || oculta; },
  };
  return api;
})();
