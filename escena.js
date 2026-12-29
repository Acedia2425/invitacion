// Jardín nocturno: una foto real que respira. Cada lirio pasa de capullo a flor
// deformando y mezclando tres fotos de la misma escena (cerrada, a medio abrir, abierta).
const Escena = (() => {
  const lienzo = document.querySelector("#escena");
  const quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const AN = 756, AL = 1344; // unidades de la foto
  // k: centro del recorte · b: garganta de la flor abierta · c: boca a medio abrir · p: donde nace del tallo
  const FLORES = [
    { k: [445, 500], b: [455, 499], c: [452, 436], p: [428, 547] },
    { k: [200, 562], b: [217, 569], c: [186, 526], p: [250, 629] },
    { k: [580, 712], b: [586, 714], c: [626, 672], p: [552, 753] },
    { k: [175, 830], b: [168, 829], c: [140, 786], p: [206, 863] },
    { k: [425, 900], b: [431, 901], c: [436, 828], p: [430, 919] },
  ].map((f) => ({ ...f, p01: 0, inicio: null, luz: 0, brillo: 0, golpe: 0 }));
  const DURA = quieta ? 0.4 : 3;

  const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FRAG = `precision highp float;
uniform vec2 uRes,uOrg,uPar,uFoco;uniform float uEsc,uT,uZoom,uExpo,uDestello,uLados;
uniform sampler2D uFondo,uA,uC,uB;
uniform vec2 K[5],cB[5],cC[5],cP[5];uniform float uP[5],uLuz[5],uBri[5],uGol[5];
float azar(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y);}
float gau(vec2 d,float r){return exp(-dot(d,d)/(r*r));}
vec4 celda(sampler2D t,float i,vec2 r,vec2 g){
  if(max(abs(r.x),abs(r.y))>148.)return vec4(0.);
  vec2 c=vec2(mod(i,g.x),floor(i/g.x+.001));return texture2D(t,(c+(r+150.)/300.)/g);}
vec3 sobre(vec3 f,vec4 s){return f*(1.-s.a)+s.rgb;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 P=(px-uOrg)/uEsc;
  P=uFoco+(P-uFoco)/uZoom;
  vec2 P0=P;
  // profundidad: el follaje cercano se mueve más que el fondo
  float cerca=gau(P-vec2(70.,1190.),210.),planta=0.;
  for(int i=0;i<5;i++)planta+=gau(P-K[i],150.);
  planta=min(planta,1.);
  P+=uPar*(.12+.5*planta+1.5*cerca);
  // viento
  float h=smoothstep(1130.,520.,P.y),raf=.55+.45*sin(uT*.21)*sin(uT*.13+1.);
  P.x+=(sin(uT*.9+P.x*.008+P.y*.005)*3.4+sin(uT*1.7+P.x*.015)*1.3)*h*raf;
  P.y+=sin(uT*.8+P.x*.011)*1.1*h;
  P+=vec2(sin(uT*.7),cos(uT*.55))*7.*cerca;
  for(int i=0;i<5;i++){
    float f=float(i);vec2 d=P-cP[i];
    float g=.028*sin(uT*(.72+.09*f)+f*2.1)+.012*sin(uT*(1.5+.1*f)+f)+uGol[i];
    P+=vec2(-d.y,d.x)*g*gau(P-K[i],150.);
  }
  vec3 col=texture2D(uFondo,P/vec2(${AN}.,${AL}.)).rgb;
  vec3 halo=vec3(0.);float sum=0.;
  for(int i=0;i<5;i++){
    vec2 r=P-K[i];float f=float(i),p=uP[i],w=gau(P-cB[i],175.);
    if(max(abs(r.x),abs(r.y))<150.){
      vec2 oB=cB[i]-K[i],oC=cC[i]-K[i],oP=cP[i]-K[i];
      if(p<=0.){
        vec4 a=celda(uA,f,r,vec2(5.,1.));
        a.rgb*=1.+.3*pow(.5+.5*sin(uT*1.5-f*1.25),3.);
        col=sobre(col,a);
      }else if(p>=1.){col=sobre(col,celda(uB,f,r,vec2(3.,2.)));}
      else{
        float k1=smoothstep(.14,.28,p);
        // la flor abierta aparece desde el centro hacia las puntas
        float k2=smoothstep(0.,1.,(p-.43-.095*length(r-mix(oC,oB,smoothstep(.3,.62,p)))/130.)/.085);
        // el capullo se hincha
        vec2 ra=oP+(r-oP)/(1.+.16*smoothstep(0.,.34,p));
        vec3 x=sobre(col,celda(uA,f,ra,vec2(5.,1.))*1.);
        // se entreabre desde el tallo y luego se vuelca hacia adelante
        float g=mix(.8,1.,smoothstep(.08,.44,p)),m=smoothstep(.34,.66,p);
        vec2 rc=oP+(r-oP)/g;rc=oC+(rc-mix(oC,oB,m))/mix(1.,1.42,m);
        x=mix(x,sobre(col,celda(uC,f,rc,vec2(5.,1.))),k1);
        // seis pétalos en dos tandas de tres, como un lirio de verdad
        vec2 v=r-mix(oC,oB,smoothstep(.3,.62,p));
        float tan3=.5+.5*cos(3.*(atan(v.y,v.x)+1.5708));
        float tt=clamp((p-.42-.13*(1.-tan3))/.45,0.,1.),e=1.-pow(1.-tt,3.);
        float s=mix(.6,1.,e)*(1.+.03*sin(tt*3.1416)),q=(1.-e)*.42;
        vec2 rb=oB+mat2(cos(q),-sin(q),sin(q),cos(q))*v/s;
        vec4 b=celda(uB,f,rb,vec2(3.,2.));b.rgb*=mix(.7,1.,e);
        col=mix(x,sobre(col,b),k2);
      }
    }
    sum+=uLuz[i]*w;
    halo+=vec3(1.,.8,.55)*uBri[i]*(.13*gau(P-cB[i],70.)+.12*gau(P-cB[i],200.));
  }
  // luna que se cuela entre las hojas, neblina baja
  float lunar=.9+.2*ruido(P*.0065+vec2(uT*.05,uT*.02));
  col*=lunar*uExpo*(1.+.1*min(sum,1.2));
  col=mix(col,1.-exp(-col*1.55),smoothstep(.45,1.,max(col.r,max(col.g,col.b)))*.55);  // conserva las vetas en los blancos
  float nie=ruido(P*vec2(.004,.009)+vec2(uT*.06,0.))*ruido(P*vec2(.009,.016)-vec2(uT*.04,uT*.01));
  col+=vec3(.16,.24,.34)*nie*smoothstep(700.,1120.,P0.y)*.42*uExpo;
  col+=halo;
  col=mix(col,vec3(1.,.93,.82),uDestello*(.55+.45*gau(P0-vec2(378.,700.),420.)));
  col+=(azar(px+fract(uT)*61.)-.5)*.012;
  float al=smoothstep(180.,400.,P0.y);
  al=max(al,uDestello);
  al*=mix(1.,smoothstep(0.,110.,P0.x)*smoothstep(756.,646.,P0.x),uLados);
  col*=mix(1.,.35,smoothstep(1130.,1344.,P0.y)*(1.-uDestello));
  gl_FragColor=vec4(clamp(col,0.,1.)*al,al);
}`;

  let gl, U = {}, listo = false, visible = false, cuadro = 0, t0 = 0, previo = 0;
  let aj = { x: 0, y: 0, e: 1 }, lados = 0, entrada = 0, salida = 0, saliendo = false;
  let camara = { z: 1, x: 0, y: 0 };
  const par = { x: 0, y: 0, tx: 0, ty: 0 };
  const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  function compilar(tipo, src) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const foto = (n) => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = FOTOS_JARDIN[n]; });
  let imagenes;
  const carga = Promise.all(["fondo", "capullos", "medias", "abiertas"].map(foto)).then((r) => {
    imagenes = r;
    try { iniciarGL(); } catch (e) { console.warn("Sin WebGL, jardín simple:", e.message); gl = null; }
    listo = true;
    medir();
    if (visible) arrancar();
  });

  function iniciarGL() {
    gl = lienzo.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) throw new Error("no disponible");
    const pr = gl.createProgram();
    gl.attachShader(pr, compilar(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, compilar(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(pr, "a"));
    gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(pr, n))) });
    imagenes.forEach((im, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.uniform1i(U[["uFondo", "uA", "uC", "uB"][i]], i);
    });
    const plano = (n) => new Float32Array(FLORES.flatMap((f) => f[n]));
    gl.uniform2fv(U["K[0]"], plano("k")); gl.uniform2fv(U["cB[0]"], plano("b"));
    gl.uniform2fv(U["cC[0]"], plano("c")); gl.uniform2fv(U["cP[0]"], plano("p"));
    lienzo.addEventListener("webglcontextlost", (e) => { e.preventDefault(); parar(); });
    lienzo.addEventListener("webglcontextrestored", () => { iniciarGL(); medir(); if (visible) arrancar(); });
  }

  function medir() {
    const vw = innerWidth, vh = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    const an = Math.min(vw * 1.1, ((vh - 165) / 0.6) * (AN / AL)), al = (an * AL) / AN;
    const baja = Math.max(0, Math.min(0.12 * al, 0.72 * al + 165 - vh)); // deja aire para la frase
    aj = { x: (vw - an) / 2, y: vh - al + baja, e: an / AN };
    lados = an < vw ? 1 : 0;
    lienzo.width = Math.round(vw * d); lienzo.height = Math.round(vh * d);
    aj.d = d;
    if (listo && visible && quieta) pintar(performance.now());
  }

  function avanzar(ms) {
    const t = ms / 1000, dt = Math.min(0.05, Math.max(0, t - previo)); previo = t;
    entrada = Math.min(1, entrada + dt / (quieta ? 0.01 : 3));
    salida = saliendo ? Math.min(1, salida + dt / (quieta ? 0.01 : 1.15)) : 0;
    par.x += (par.tx - par.x) * Math.min(1, dt * 3); par.y += (par.ty - par.y) * Math.min(1, dt * 3);
    for (const f of FLORES) {
      if (f.inicio === null) continue;
      if (f.inicio === 0) f.inicio = t;
      const s = t - f.inicio;
      f.p01 = Math.min(1, s / DURA);
      f.luz = suave(0.2, 2.4, s);
      f.brillo = suave(0, 0.9, s) * (1 - suave(1.3, 4, s)) + 0.1 * suave(2, 4, s);
      f.golpe = quieta ? 0 : 0.075 * Math.sin(s * 7) * Math.exp(-s * 2.2);
    }
    return t;
  }
  function pintar(ms) {
    const t = avanzar(ms);
    if (!gl) return pintarSimple();
    const abiertas = FLORES.reduce((s, f) => s + f.luz, 0) / 5, ent = 1 - Math.pow(1 - entrada, 3);
    const lento = quieta ? 4 : t - t0 + 4;
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.uniform2f(U.uRes, lienzo.width, lienzo.height);
    gl.uniform2f(U.uOrg, aj.x * aj.d, aj.y * aj.d);
    gl.uniform1f(U.uEsc, aj.e * aj.d);
    gl.uniform2f(U.uFoco, 378, 760);
    gl.uniform1f(U.uT, lento % 1000);
    camara = { z: 1.012 + 0.012 * Math.sin(lento * 0.17) + 0.26 * (1 - ent) + 0.55 * salida * salida, x: par.x + (quieta ? 0 : Math.sin(lento * 0.23) * 5), y: par.y + (quieta ? 0 : Math.cos(lento * 0.19) * 3) };
    gl.uniform1f(U.uZoom, camara.z);
    gl.uniform2f(U.uPar, camara.x, camara.y);
    gl.uniform1f(U.uExpo, ent * (0.8 + 0.17 * abiertas) * (1 + salida));
    gl.uniform1f(U.uDestello, 0.85 * suave(0.25, 1, salida));
    gl.uniform1f(U.uLados, lados);
    gl.uniform1fv(U["uP[0]"], FLORES.map((f) => f.p01)); gl.uniform1fv(U["uLuz[0]"], FLORES.map((f) => f.luz));
    gl.uniform1fv(U["uBri[0]"], FLORES.map((f) => f.brillo)); gl.uniform1fv(U["uGol[0]"], FLORES.map((f) => f.golpe));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Teléfonos sin WebGL: la misma foto, con un fundido por flor
  function pintarSimple() {
    const x = lienzo.getContext("2d"), e = aj.e;
    x.setTransform(aj.d, 0, 0, aj.d, 0, 0);
    x.clearRect(0, 0, innerWidth, innerHeight);
    x.drawImage(imagenes[0], aj.x, aj.y, AN * e, AL * e);
    FLORES.forEach((f, i) => {
      const caja = [aj.x + (f.k[0] - 150) * e, aj.y + (f.k[1] - 150) * e, 300 * e, 300 * e], k = suave(0.2, 0.8, f.p01);
      const a = imagenes[1], b = imagenes[3], ca = a.width / 5, cb = b.width / 3;
      x.globalAlpha = 1 - k; x.drawImage(a, i * ca, 0, ca, ca, ...caja);
      x.globalAlpha = k; x.drawImage(b, (i % 3) * cb, Math.floor(i / 3) * cb, cb, cb, ...caja);
    });
    x.globalAlpha = 1;
  }

  function ciclo(ms) { pintar(ms); cuadro = requestAnimationFrame(ciclo); }
  function arrancar() { if (listo && !cuadro) { previo = performance.now() / 1000; t0 ||= previo; cuadro = requestAnimationFrame(ciclo); } }
  function parar() { cancelAnimationFrame(cuadro); cuadro = 0; }

  addEventListener("resize", medir);
  addEventListener("pointermove", (e) => { par.tx = (e.clientX / innerWidth - 0.5) * -16; par.ty = (e.clientY / innerHeight - 0.5) * -8; });
  addEventListener("deviceorientation", (e) => {
    if (e.gamma === null) return;
    par.tx = Math.max(-1, Math.min(1, e.gamma / 28)) * -13; par.ty = Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 35)) * -7;
  });

  return {
    carga, medir, total: FLORES.length,
    mostrar() { visible = true; saliendo = false; salida = 0; arrancar(); },
    ocultar() { visible = false; parar(); },
    abrir(i) { if (FLORES[i].inicio === null) FLORES[i].inicio = 0; },
    salir() { saliendo = true; },
    // un punto de la foto, llevado a la pantalla con el movimiento de cámara del momento (para la gatita)
    proyectar(x, y) {
      const { z, x: cx, y: cy } = camara, e = aj.e;
      return { x: aj.x + (378 + (x - cx * 0.3 - 378) * z) * e, y: aj.y + (760 + (y - cy * 0.3 - 760) * z) * e, e: e * z };
    },
    // dónde está cada flor en la pantalla, para poner encima su botón
    lugar(i) {
      const { k } = FLORES[i];
      return { x: aj.x + k[0] * aj.e, y: aj.y + k[1] * aj.e, r: 116 * aj.e };
    },
  };
})();
