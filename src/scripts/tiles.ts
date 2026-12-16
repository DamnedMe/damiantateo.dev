/*
 * Scena: 48 tessere di vetro e una quarantanovesima, colorata, che fa da guida.
 * A ogni sezione corrisponde una formazione; tra una sezione e l'altra le tessere volano
 * dalla formazione corrente alla successiva, sfalsate, sempre in funzione dello scroll.
 */
import {
  Color,
  ColorManagement,
  DoubleSide,
  DynamicDrawUsage,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { absTop, clamp, easeIO, easeOut, lerp, sstep, type FormState } from './util';

export type Tok = (k: number, out: { x: number; y: number; size: number }) => boolean;
export type Tiles = { layout: () => void; render: (dt: number, f: number, y: number, veil?: number, tok?: Tok) => void; paint: (dark: boolean) => void };
type Pose = { p: Vector3; q: Quaternion; s: number; lit: number; al: number };
type Side = 'h' | 'r' | 'l' | 'c' | 't';
type Form = { side: Side; q: Quaternion; k: number; dense: number; fn: (i: number, t: number, o: Pose, P: FormState) => void };

// I colori nello shader sono scritti così come sono, come nel mockup: niente conversioni di spazio colore.
ColorManagement.enabled = false;

export function createTiles(opts: { canvas: HTMLCanvasElement; P: FormState[]; reduce: boolean; isDark: () => boolean }): Tiles | null {
  const { canvas, P, reduce, isDark } = opts;
  const root = document.documentElement;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const NP = document.querySelectorAll('.proj, .proj-group').length || 4;
  const NCV = document.querySelectorAll('.cv-list li').length || 3;
  const N0 = 48, N = 49, TOK = 48, FOV = 35, CAMZ = 12, TAU = 6.2832;
  const VIEW_H = 2 * Math.tan((FOV * Math.PI) / 360) * CAMZ;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAMZ);
  const scene = new Scene();
  const group = new Group();
  scene.add(group);

  // generatore deterministico: la nuvola iniziale è sempre la stessa
  let seed = 20261210;
  function rnd() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  type R0 = { x: number; y: number; z: number; a: number; b: number; c: number; u: number };
  const R: R0[] = [], rank: number[] = [];
  const seeds = new Float32Array(N), accents = new Float32Array(N), lits = new Float32Array(N), alphas = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let bx = 0, by = 0, bd = -1;
    for (let c = 0; c < 18; c++) {
      const cx = rnd() * 2 - 1, cy = rnd() * 2 - 1;
      if (cx * cx + cy * cy > 1) continue;
      let dmin = 9;
      for (let j = 0; j < R.length; j++) {
        const ddx = (cx - R[j].x) * 1.15, ddy = cy - R[j].y;
        dmin = Math.min(dmin, ddx * ddx + ddy * ddy);
      }
      if (dmin > bd) { bd = dmin; bx = cx; by = cy; }
    }
    R.push({ x: bx, y: by, z: rnd() * 2 - 1, a: rnd(), b: rnd(), c: rnd(), u: rnd() });
    rank.push((i / (N - 1)) * 0.55 + rnd() * 0.45);
    seeds[i] = rnd();
    alphas[i] = 1;
  }
  accents[TOK] = 1;
  rank[TOK] = 0.5;
  // la tessera colorata parte in vista, accanto al nome
  Object.assign(R[TOK], { x: 0.08, y: 0.5, z: 0.7, a: 0.42, b: 0.62, c: 0.56, u: 0.9 });

  const geo = new PlaneGeometry(1, 1);
  const litAttr = new InstancedBufferAttribute(lits, 1), alphaAttr = new InstancedBufferAttribute(alphas, 1);
  litAttr.setUsage(DynamicDrawUsage);
  alphaAttr.setUsage(DynamicDrawUsage);
  geo.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 1));
  geo.setAttribute('aAccent', new InstancedBufferAttribute(accents, 1));
  geo.setAttribute('aLit', litAttr);
  geo.setAttribute('aAlpha', alphaAttr);
  const uniforms = {
    uFill: { value: new Color() }, uRim: { value: new Color() }, uAccent: { value: new Color() },
    uFillA: { value: 0.08 }, uRimA: { value: 0.8 }, uSheen: { value: 0.5 }, uOpacity: { value: 0 }, uDense: { value: 1 },
  };
  const mat = new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, depthTest: false, side: DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aSeed;attribute float aAccent;attribute float aLit;attribute float aAlpha;
      varying vec2 vUv;varying vec3 vN;varying vec3 vV;varying float vSeed;varying float vAccent;varying float vLit;varying float vAl;
      void main(){
        vUv=uv;vSeed=aSeed;vAccent=aAccent;vLit=aLit;vAl=aAlpha;
        vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.0);
        vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);
        vV=normalize(-mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFill;uniform vec3 uRim;uniform vec3 uAccent;
      uniform float uFillA;uniform float uRimA;uniform float uSheen;uniform float uOpacity;uniform float uDense;
      varying vec2 vUv;varying vec3 vN;varying vec3 vV;varying float vSeed;varying float vAccent;varying float vLit;varying float vAl;
      float sdBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
      void main(){
        vec2 p=vUv-0.5;
        float d=sdBox(p,vec2(0.5),0.15);
        float aa=fwidth(d)+0.0006;
        float shape=1.0-smoothstep(-aa,0.0,d);
        if(shape<0.004) discard;
        vec3 n=normalize(vN);vec3 v=normalize(vV);
        float ndv=abs(dot(n,v));
        float fres=pow(1.0-ndv,2.2);
        float rw=max(aa*1.25,0.013);
        float rim=1.0-smoothstep(0.0,rw,abs(d+rw*1.3));
        vec3 l=normalize(vec3(0.35,0.8,0.5));
        float spec=pow(abs(dot(n,normalize(l+v))),42.0);
        float sheen=smoothstep(-0.55,0.55,p.y*0.9+p.x*0.45);
        float fill=uFillA*(0.35+1.2*fres+uSheen*sheen*1.4)*(0.7+0.6*vSeed)*uDense*(1.0+vLit*1.7);
        float edge=rim*uRimA*(0.4+0.6*fres+0.35*sheen)*mix(0.55,1.0,uDense)*(1.0+vLit*0.5);
        float a=max(fill,edge)+spec*0.22*uDense;
        vec3 col=mix(uFill,uRim,clamp(edge/max(a,0.001)+spec*0.5,0.0,1.0));
        col=mix(col,uAccent*(0.82+0.3*sheen)+rim*0.18,vAccent);
        a=mix(a,0.84+rim*0.16,vAccent);
        gl_FragColor=vec4(col,clamp(a,0.0,1.0)*shape*uOpacity*vAl);
      }`,
  });
  const mesh = new InstancedMesh(geo, mat, N);
  mesh.frustumCulled = false;
  group.add(mesh);

  function paint(dark: boolean) {
    const cs = getComputedStyle(root);
    uniforms.uAccent.value.set(cs.getPropertyValue('--accent').trim() || '#2f9df2');
    if (dark) {
      uniforms.uFill.value.set(0xb9cbe0); uniforms.uRim.value.set(0xffffff);
      uniforms.uFillA.value = 0.13; uniforms.uRimA.value = 0.8; uniforms.uSheen.value = 0.6;
    } else {
      uniforms.uFill.value.set(0x55687f); uniforms.uRim.value.set(0x1b2633);
      uniforms.uFillA.value = 0.1; uniforms.uRimA.value = 0.55; uniforms.uSheen.value = 0.5;
    }
  }
  paint(isDark());

  /* --- le nove formazioni: fn(i,t,o,P). P.s è la battuta (continua), P.se la battuta con pausa, P.u il progresso della sezione.
         i === TOK è la tessera colorata: in ogni formazione va dove sta il contenuto attivo. --- */
  const Q = (x: number, y: number, z: number) => new Quaternion().setFromEuler(new Euler(x, y, z));
  const FLAT = Q(-Math.PI / 2, 0, 0), IDENT = new Quaternion(), E = new Euler(), TQ = new Quaternion();
  const XAX = new Vector3(1, 0, 0), YAX = new Vector3(0, 1, 0), ZAX = new Vector3(0, 0, 1);
  const MX = [-1.12, 1.12, -1.12, 1.12], MZ = [-1.12, -1.12, 1.12, 1.12];
  const TC = 4, TR = 2;
  let squash = 1;
  // curriculum: centro e misure dell'anteprima, nelle unità della formazione 7 (le calcola layout)
  const cv = { x: 0, y: 0, w: 1.9, h: 2.69 };
  const layerY = (l: number, se: number) => (l - 2.5) * 0.44 + 0.3 * sstep(-0.6, 0.4, l - se) + 0.3 * sstep(0.4, 1.4, l - se) - 0.32;
  const forms: Form[] = [
    // 0 · hero: nuvola sparsa, che si apre mentre si lascia la prima schermata
    { side: 'h', q: Q(0, 0, 0), k: 1.12, dense: 1, fn(i, t, o, P) {
      const r = R[i], u = P.u, sp = 1 + u * 0.3;
      o.p.set((r.x * 3.0 + Math.sin(t * 0.23 + r.a * 6.28) * 0.14) * sp, (r.y * 2.9 + Math.cos(t * 0.19 + r.b * 6.28) * 0.16) * squash * sp, r.z * 1.3 + u * r.u * 1.4);
      E.set((r.a - 0.5) * 1.7 + Math.sin(t * 0.17 + r.c * 6.28) * 0.14 + u * (r.b - 0.5) * 2.2, (r.b - 0.5) * 2.1 + Math.sin(t * 0.13 + r.a * 6.28) * 0.18 + u * (r.a - 0.5) * 2.6, (r.c - 0.5) * 1.3);
      o.q.setFromEuler(E);
      o.s = i === TOK ? 0.56 : 0.38 + 0.3 * r.u; o.lit = 0; o.al = 1;
    } },
    // 1 · manifesto: solido = un blocco compatto; scalabile = il blocco si apre in una lastra 6 x 8; intelligente = un segnale la attraversa
    { side: 'r', q: Q(0.1, -0.48, 0.03), k: 1, dense: 1, fn(i, t, o, P) {
      const se = P.se, a = clamp(se, 0, 1), b = clamp(se - 1, 0, 1);
      const ph = (t / 2.6) % 1, front = ph * 9.5, fade = 1 - ph;
      if (i === TOK) {
        const pulse = b * Math.max(0, 1 - ph * 3.2);
        o.p.set(lerp(0, (TC - 2.5) * 0.6, easeIO(a)), lerp(0, (3.5 - TR) * 0.6, easeIO(a)), lerp(0.62, 0.34, a) + b * 0.2 + pulse * 0.14);
        o.q.copy(IDENT); o.s = lerp(0.64, 0.5, a) + pulse * 0.07; o.lit = 0; o.al = 1; return;
      }
      const c = i % 4, r = Math.floor(i / 4) % 3, l = Math.floor(i / 12), pc = i % 6, pr = Math.floor(i / 6);
      const ai = easeIO(clamp(a * 1.5 - l * 0.166, 0, 1));
      const dx = pc - TC, dy = pr - TR, dist = Math.sqrt(dx * dx + dy * dy), w = Math.exp(-(dist - front) * (dist - front) * 0.9) * fade * b;
      o.p.set(lerp((c - 1.5) * 0.7, (pc - 2.5) * 0.6, ai), lerp((1 - r) * 0.7, (3.5 - pr) * 0.6, ai), lerp((1.5 - l) * 0.26, 0, ai) + w * 0.42 + Math.sin(t * 0.8 + pc * 0.7 + pr * 0.4) * 0.035 * ai);
      E.set(w * 0.5 * (dy > 0 ? 1 : dy < 0 ? -1 : 0), -w * 0.5 * (dx > 0 ? 1 : dx < 0 ? -1 : 0), 0); o.q.setFromEuler(E);
      o.s = lerp(0.64, 0.5, ai); o.lit = w * 1.4; o.al = 1;
    } },
    // 2 · servizi: quattro moduli; quello attivo si solleva e si apre, la tessera colorata gli salta sopra
    { side: 'l', q: Q(0.52, 0.62, 0), k: 1.25, dense: 1, fn(i, t, o, P) {
      const se = P.se;
      if (i === TOK) {
        const ia = Math.min(Math.floor(se), 3), ib = Math.min(ia + 1, 3), fr = se - ia, hop = Math.sin(Math.PI * fr);
        o.p.set(lerp(MX[ia], MX[ib], fr), 1.34 + hop * 0.75 + Math.sin(t * 1.3) * 0.05, lerp(MZ[ia], MZ[ib], fr));
        TQ.setFromAxisAngle(YAX, se * Math.PI); o.q.copy(TQ).multiply(FLAT); o.s = 0.56; o.lit = 0; o.al = 1; return;
      }
      const c = Math.floor(i / 12), j = i % 12, l = Math.floor(j / 4), k = j % 4, act = easeIO(Math.max(0, 1 - Math.abs(se - c)));
      o.p.set(MX[c] + ((k % 2) - 0.5) * 0.54, (l - 1) * (0.3 + act * 0.3) + act * 0.62 - 0.35 + Math.sin(t * 0.8 + c * 1.7) * 0.03, MZ[c] + (Math.floor(k / 2) - 0.5) * 0.54);
      o.q.copy(FLAT); o.s = 0.5; o.lit = act * 0.9; o.al = 0.68 + 0.32 * act;
    } },
    // 3 · focus AI: due anelli attorno al testo, uno per il prodotto e uno per il processo; lo scroll li fa girare in senso opposto
    { side: 'c', q: Q(0.9, 0, 0.08), k: 1, dense: 1, fn(i, t, o, P) {
      const se = P.se, g = clamp(se, 0, 1), sel = clamp(se - 1, 0, 1), sep = 0.5 + g * 0.4, spin = t * 0.09 + P.s * 0.9 + P.e * 1.4;
      if (i === TOK) {
        const ta = t * 0.2 + P.s * 1.7 + 1.1;
        o.p.set(Math.cos(ta) * 2.4, g * (0.5 - sel) * sep, Math.sin(ta) * 2.4);
        o.q.setFromAxisAngle(YAX, Math.PI / 2 - ta); o.s = 0.5; o.lit = 0; o.al = 1; return;
      }
      const ring = Math.floor(i / 24), j = i % 24, a = (j / 24) * TAU + spin * (ring ? -1 : 1), act = ring ? sel : 1 - sel;
      o.p.set(Math.cos(a) * 1.9, (0.5 - ring) * sep, Math.sin(a) * 1.9);
      o.q.setFromAxisAngle(YAX, Math.PI / 2 - a); o.s = 0.46; o.lit = g * act * 0.8; o.al = 1 - g * (1 - act) * 0.55;
    } },
    // 4 · percorso: una scala che si costruisce un gradino per battuta; la tessera colorata sale con te
    { side: 'r', q: Q(0.42, -0.72, 0), k: 1.02, dense: 1, fn(i, t, o, P) {
      if (i === TOK) {
        const st = P.se + 1, ja = Math.floor(st), fr = st - ja, jj = ja + fr, hop = Math.sin(Math.PI * fr);
        o.p.set(0, -2.1 + jj * 0.5 + 0.5 + 0.24 + hop * 0.5 + Math.sin(t * 1.4) * 0.03, 1.75 - jj * 0.5);
        TQ.setFromAxisAngle(XAX, -fr * Math.PI); o.q.copy(TQ).multiply(FLAT); o.s = 0.5; o.lit = 0; o.al = 1; return;
      }
      const j = Math.floor(i / 6), k = i % 6, riser = k > 2, up = sstep(j - 1.95, j - 1.3, P.s);
      const x = ((k % 3) - 1) * 0.56, y = -2.1 + j * 0.5 - (1 - up) * 1.2, z = 1.75 - j * 0.5;
      if (riser) { o.p.set(x, y + 0.25, z + 0.26); o.q.copy(IDENT); }
      else { o.p.set(x, y + 0.5, z); o.q.copy(FLAT); }
      o.s = 0.26 + 0.24 * up; o.lit = Math.max(0, 1 - Math.abs(P.se + 1 - j)) * 0.8; o.al = up;
    } },
    // 5 · stack: sei strati che scendono e si posano dal basso verso l'alto; quello attivo si stacca dagli altri
    { side: 'l', q: Q(0.5, 0.72, 0), k: 1.22, dense: 1, fn(i, t, o, P) {
      const s = P.s, se = P.se;
      if (i === TOK) {
        o.p.set(1.42, layerY(se, se) + Math.sin(t * 1.3) * 0.03, 0);
        o.q.copy(FLAT); o.s = 0.5; o.lit = 0; o.al = 1; return;
      }
      const l = Math.floor(i / 8), k = i % 8, placed = sstep(l - 1.05, l - 0.4, s), act = easeIO(Math.max(0, 1 - Math.abs(se - l))), fan = 1 - placed;
      TQ.setFromAxisAngle(YAX, fan * 0.7 * (l % 2 ? 1 : -1));
      o.p.set(((k % 4) - 1.5) * 0.56, 0, (Math.floor(k / 4) - 0.5) * 0.56).applyQuaternion(TQ);
      o.p.y = layerY(l, se) + fan * 0.62 + Math.sin(t * 0.6 + l * 0.9) * 0.02;
      o.q.copy(TQ).multiply(FLAT); o.s = 0.5; o.lit = act * 0.9; o.al = lerp(0.13, 0.5 + 0.5 * act, placed);
    } },
    // 6 · progetti: quattro pannelli su un tamburo che ruota insieme alla lista; davanti c'è il progetto a fuoco
    { side: 'r', q: Q(0.02, -0.2, 0), k: 1, dense: 1, fn(i, t, o, P) {
      const s = P.s;
      if (i === TOK) {
        o.p.set(1.12, 0.94 + Math.sin(t * 1.2) * 0.03, 0.45);
        TQ.setFromAxisAngle(YAX, s * Math.PI); o.q.copy(TQ); o.s = 0.3; o.lit = 0; o.al = 1; return;
      }
      // i pannelli sono quattro (12 tessere l'uno): con più progetti il tamburo li ricicla, così ogni progetto ha il suo.
      // Un pannello cambia giro solo quando sta a due posti dal fuoco, dove è già sparito.
      let c = Math.floor(i / 12), wrap = 1;
      if (NP > 4) { c += 4 * Math.round((s - c) / 4); wrap = c > NP - 1 ? 0 : sstep(2, 1.55, Math.abs(c - s)); }
      const j = i % 12, col = j % 4, row = Math.floor(j / 4), th = (c - s) * 0.62, act = Math.max(0, 1 - Math.abs(c - s)), R1 = 2.7;
      o.q.setFromAxisAngle(XAX, th);
      o.p.set((col - 1.5) * 0.52, (1 - row) * 0.52, 0).applyQuaternion(o.q);
      o.p.y += -Math.sin(th) * R1; o.p.z += Math.cos(th) * R1 - R1 + act * 0.5;
      o.s = 0.48; o.lit = act * 0.5; o.al = (0.3 + 0.7 * act) * sstep(1.7, 1.0, Math.abs(th)) * wrap;
    } },
    // 7 · curriculum: tre fogli affiancati, appena aperti a ventaglio, che si scrivono riga per riga mentre la scena entra (P.e).
    //     Alla prima e all'ultima battuta si vedono tutti e tre; in quelle di mezzo il foglio del formato scelto lascia
    //     il ventaglio, si raddrizza e diventa grande quanto l'anteprima della pagina che gli sta sopra.
    //     La tessera colorata lo segue nell'angolo, come un timbro; a ogni download (P.u, da 1 a 0) cade e torna su.
    { side: 'r', q: Q(0.04, -0.14, 0), k: 1.15, dense: 1, fn(i, t, o, P) {
      const se = P.se, mid = (NCV - 1) / 2, PIV = 9, FAN = 0.165, TS = 0.3;
      // con il movimento ridotto non ci sono anteprime: restano i tre fogli
      const sel = reduce ? 0 : clamp(se, 0, 1) * clamp(NCV + 1 - se, 0, 1), a = clamp(se - 1, 0, NCV - 1);
      const open = sstep(0.35, 0.8, P.e), dl = Math.sin(Math.PI * clamp(1 - P.u, 0, 1));
      if (i === TOK) {
        const es = easeIO(sel), fr = a - Math.floor(a), hop = Math.sin(Math.PI * fr) * sel;
        o.p.set(lerp(0, cv.x + cv.w / 2 - 0.08, es), lerp(-1.55, cv.y - cv.h / 2 + 0.08, es) + hop * 0.45 - dl * 0.5 + Math.sin(t * 1.3) * 0.03, 0.9 + hop * 0.4);
        TQ.setFromAxisAngle(YAX, (se + dl) * Math.PI); o.q.copy(TQ); o.s = lerp(0.36, 0.52, es); o.lit = 0; o.al = 1; return;
      }
      const j = Math.floor(i / 16), m = i % 16, col = m % 4, row = Math.floor(m / 4);
      if (j >= NCV) { o.p.set(0, 0, -1.2); o.q.copy(IDENT); o.s = 0.3; o.lit = 0; o.al = 0; return; }
      const act = Math.max(0, 1 - Math.abs(j - a)) * sel, e = easeIO(act), back = sel * (1 - act);
      const wr = sstep(0.2 + row * 0.1, 0.42 + row * 0.1, P.e); // la riga è già scritta?
      const th = -(j - mid) * FAN * open * (1 - e);
      const x = lerp((col - 1.5) * (TS + 0.015), cv.x + (col - 1.5) * cv.w / 4, e);
      const r = lerp((1.5 - row) * 0.47 - (1 - wr) * 0.3, cv.y + (1.5 - row) * cv.h / 4, e) + PIV - back * 0.12 + Math.sin(t * 0.7 + j * 1.9) * 0.02 * (1 - e);
      o.p.set(x * Math.cos(th) - r * Math.sin(th), x * Math.sin(th) + r * Math.cos(th) - PIV, e * 0.3 - back * 0.5 + j * 0.04);
      o.q.setFromAxisAngle(ZAX, th);
      o.s = lerp(TS, (cv.w / 4) * 0.97, e) * (0.55 + 0.45 * wr);
      // la prima riga è l'intestazione del foglio: resta un po' più accesa. Al download una luce scorre dall'alto in basso.
      const wave = P.u > 0 && (sel < 0.5 || act > 0.5) ? 0.9 * sstep(0.5, 0, Math.abs(row / 3 - (1 - P.u) * 1.4)) : 0;
      o.lit = (row === 0 ? 0.3 : 0.1) * (1 - back) + e * (row === 0 ? 0.5 : 0.2) + wave;
      o.al = wr * lerp(0.92, 0.36, back);
    } },
    // 8 · contatti: una fisarmonica che si chiude in un blocco solo, con la tessera colorata sul fronte
    { side: 't', q: Q(0.3, 0.66, 0), k: 1, dense: 0.3, fn(i, _t, o, P) {
      const close = sstep(0, 0.9, P.u), gap = 0.046 + (1 - close) * 0.05;
      if (i === TOK) {
        o.p.set(0, 0, (N0 / 2) * gap + 0.12 + (1 - close) * 0.5);
        o.q.copy(IDENT); o.s = lerp(0.5, 0.78, close); o.lit = 0; o.al = 1; return;
      }
      o.p.set(0, 0, (i - (N0 - 1) / 2) * gap);
      o.q.setFromAxisAngle(XAX, (1 - close) * Math.sin(i * 0.9) * 0.12); o.s = 1.72; o.lit = 0; o.al = 1;
    } },
  ];
  const LAST = forms.length - 1;
  function evalForm(k: number, i: number, t: number, o: Pose, prm: FormState) {
    const F = forms[k];
    F.fn(i, t, o, prm);
    o.p.applyQuaternion(F.q);
    o.q.premultiply(F.q);
  }

  const A: Pose = { p: new Vector3(), q: new Quaternion(), s: 1, lit: 0, al: 1 };
  const B: Pose = { p: new Vector3(), q: new Quaternion(), s: 1, lit: 0, al: 1 };
  const dummy = new Object3D(), STAG = 0.7;
  let px = 0, py = 0, ptx = 0, pty = 0, intro = reduce ? 1 : 0, t = 0, tilt = 0, lastY = -1, vh = window.innerHeight;
  const axes = R.map((r) => new Vector3(r.a - 0.5, r.b - 0.5, r.c - 0.5).normalize());
  const anchors: Record<Side, { x: number; y: number; k: number }> = {
    h: { x: 0, y: 0, k: 1 }, r: { x: 0, y: 0, k: 1 }, l: { x: 0, y: 0, k: 1 }, c: { x: 0, y: 0, k: 1 }, t: { x: 0, y: 0, k: 1 },
  };
  const heroCol = document.querySelector<HTMLElement>('.hero .col');
  // ancoraggio finale di ogni formazione: centro (in unità della scena) e scala complessiva
  const AF = forms.map(() => ({ x: 0, y: 0, k: 1 }));
  const AFb: { x: number; y: number; k: number }[][] = forms.map(() => []);
  const AQ = { x: 0, y: 0, k: 1 }, AR = { x: 0, y: 0, k: 1 };
  // ancoraggio della formazione k alla battuta corrente (continua)
  function anchorOf(k: number, out: { x: number; y: number; k: number }) {
    const arr = AFb[k];
    if (arr.length < 2) { Object.assign(out, arr[0] || AF[k]); return out; }
    const s = clamp(P[k].s, 0, arr.length - 1), i = Math.min(Math.floor(s), arr.length - 2), fr = easeIO(s - i), p0 = arr[i], p1 = arr[i + 1];
    out.x = lerp(p0.x, p1.x, fr); out.y = lerp(p0.y, p1.y, fr); out.k = lerp(p0.k, p1.k, fr);
    return out;
  }
  let mobile = false, arcK = 0.9, cw = 0, ch = 0, cpr = 0;

  /* su mobile ogni formazione occupa tutto lo spazio libero sopra il testo della sua scena:
     si misura l'ingombro reale della formazione su tutte le battute e la si adatta a quella fascia */
  const tmpP: FormState = { s: 0, se: 0, u: 0, e: 0, o: 0 };
  function bbox(k: number, from: number, to: number, single: boolean) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const n = 8;
    for (let j = 0; j <= n; j++) {
      const v = from + ((to - from) * j) / n;
      tmpP.s = v; tmpP.se = v; tmpP.u = single ? j / n : 1; tmpP.e = 1; tmpP.o = j / n;
      for (let i = 0; i < N; i++) {
        evalForm(k, i, 0, A, tmpP);
        if (A.al < 0.05) continue;
        const r = A.s * 0.6;
        x0 = Math.min(x0, A.p.x - r); x1 = Math.max(x1, A.p.x + r);
        y0 = Math.min(y0, A.p.y - r); y1 = Math.max(y1, A.p.y + r);
      }
    }
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(0.5, x1 - x0), h: Math.max(0.5, y1 - y0) };
  }
  // dove finisce lo spazio libero in ogni sezione: il bordo alto del testo nella scena fissata
  function textTop(k: number, h: number): number {
    const sec = document.querySelector<HTMLElement>('[data-sec][data-form="' + k + '"].scene');
    if (sec) {
      const pin = sec.querySelector<HTMLElement>('.pin'), pane = sec.querySelector<HTMLElement>('.pane');
      if (pin && pane) return pane.getBoundingClientRect().top - pin.getBoundingClientRect().top;
    }
    if (k === LAST) {
      const kick = document.querySelector<HTMLElement>('#contatti .kicker');
      if (kick) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        return clamp(absTop(kick) - max, h * 0.3, h * 0.6);
      }
    }
    return h * 0.5; // sezioni libere: le tessere fanno da sfondo nella metà alta
  }

  // dove sta la composizione in ogni scena: a destra, a sinistra, al centro attorno al testo, in alto. Su mobile sempre in alto.
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    vh = window.innerHeight;
    if (!w || !h) return;
    const pr = Math.min(window.devicePixelRatio || 1, w < 900 ? 1.6 : 2);
    // ridimensionare la tela la svuota: su mobile la barra del browser che compare e sparisce non deve costare un fotogramma
    if (w !== cw || h !== ch || pr !== cpr) {
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      cw = w; ch = h; cpr = pr;
    }
    mobile = w < 900;
    arcK = mobile ? 0.4 : 0.9;
    const viewW = VIEW_H * camera.aspect, U = h / VIEW_H;
    const set = (key: Side, cx: number, cy: number, k: number) => { const an = anchors[key]; an.x = (cx / w - 0.5) * viewW; an.y = (0.5 - cy / h) * VIEW_H; an.k = k; };
    if (w >= 900) {
      const gut = 24, wrapW = Math.min(1240, w) - 2 * gut, wrapL = (w - wrapW) / 2, stW = ((wrapW - 11 * gut) / 12) * 5 + gut * 4;
      const top = 114, bot = h - 64, cy = (top + bot) / 2, fitS = clamp(Math.min(stW / U / 4.9, (bot - top) / U / 5.5), 0.42, 1.12);
      set('r', wrapL + wrapW - stW / 2, cy, fitS);
      set('h', wrapL + wrapW - stW / 2, cy, fitS);
      set('l', wrapL + stW / 2, cy, fitS);
      set('c', w / 2, h / 2 + 30, Math.min((w * 0.74) / U / 4.3, (h * 0.86) / U / 4.5));
      set('t', w / 2, h * 0.27, Math.min(1.05, (h * 0.3) / U / 2.6));
      forms[6].k = stW / U / 2.2 / fitS; // i pannelli dei progetti sono grandi quanto l'anteprima che ci sta sopra
      squash = 1;
    } else {
      const st = parseFloat(getComputedStyle(root).getPropertyValue('--stage')) || 0.34;
      const stH = h * st, cyM = 74 + 10 + stH / 2, fitM = clamp(Math.min((w - 32) / U / 4.9, stH / U / 5.5), 0.3, 1.12);
      set('r', w / 2, cyM, fitM); set('l', w / 2, cyM, fitM); set('c', w / 2, cyM, fitM * 1.05); set('t', w / 2, cyM, fitM * 1.3);
      forms[6].k = 1;
      // nella prima schermata le tessere stanno nella fascia sopra il testo, senza passargli davanti
      const hTop = heroCol ? absTop(heroCol) : cyM + stH / 2, band = Math.max(60, hTop - 112);
      set('h', w / 2, 94 + band / 2, fitM);
      squash = clamp(band / 2 / (2.9 * 1.12 * fitM * U), 0.22, 0.6);
    }
    forms.forEach((F, k) => { const an = anchors[F.side]; AF[k].x = an.x; AF[k].y = an.y; AF[k].k = F.k * an.k; });
    // curriculum: il foglio scelto va dietro l'anteprima della pagina, un filo più grande, così le tessere le fanno da cornice
    cv.x = 0; cv.y = 0; cv.w = 1.9; cv.h = 2.69;
    const pvBox = document.querySelector<HTMLElement>('.cv-pv'), pvFig = pvBox?.querySelector<HTMLElement>('figure'), pvPin = pvBox?.closest<HTMLElement>('.pin');
    if (!mobile && pvBox && pvFig && pvPin && pvFig.offsetWidth) {
      const rb = pvBox.getBoundingClientRect(), rp = pvPin.getBoundingClientRect(), ku = U * AF[7].k;
      cv.w = (pvFig.offsetWidth / ku) * 1.06; cv.h = (pvFig.offsetHeight / ku) * 1.04;
      cv.x = (((rb.left + rb.width / 2) / w - 0.5) * viewW - AF[7].x) / AF[7].k;
      cv.y = ((0.5 - (rb.top - rp.top + rb.height / 2) / h) * VIEW_H - AF[7].y) / AF[7].k;
    }
    AFb.forEach((arr, k) => { arr.length = 0; arr.push(AF[k]); });
    if (mobile) {
      const nProj = document.querySelectorAll('.proj, .proj-group').length || 4;
      for (let k = 1; k <= LAST; k++) {
        const sec = document.querySelector<HTMLElement>('[data-form="' + k + '"][data-steps]');
        const steps = k === 6 ? nProj : k === LAST ? 1 : +(sec?.getAttribute('data-steps') || 1), span = steps - 1;
        const top = 76, bot = Math.max(top + 120, textTop(k, h) + (k < 6 ? 36 : 0)), bw = w - 24, bh = bot - top;
        const fit = (bb: ReturnType<typeof bbox>, kMax: number) => {
          const K = Math.min(clamp(Math.min(bw / U / bb.w, bh / U / bb.h) * (k === LAST ? 0.85 : 0.95), 0.3, 1.5), kMax);
          return { k: K, x: -K * bb.cx, y: (0.5 - (top + bot) / 2 / h) * VIEW_H - K * bb.cy };
        };
        // inquadratura d'insieme, poi una per battuta: la camera segue la parte della formazione che si sta muovendo
        const all = fit(bbox(k, 0, span, steps === 1), 9);
        Object.assign(AF[k], all);
        const arr = AFb[k];
        arr.length = 0;
        if (steps === 1) arr.push(AF[k]);
        else for (let b = 0; b < steps; b++) arr.push(fit(bbox(k, Math.max(0, b - 0.3), Math.min(span, b + 0.3), false), all.k * 1.3));
      }
    }
  }
  window.addEventListener('pointermove', (e) => { ptx = (e.clientX / window.innerWidth) * 2 - 1; pty = (e.clientY / window.innerHeight) * 2 - 1; }, { passive: true });

  /* mobile: la tessera colorata lascia la formazione e si aggancia al testo attivo (parola, anno, nome del progetto).
     tok(k, out) dà il punto sullo schermo, in px, per la formazione k alla battuta corrente. */
  const TA = { x: 0, y: 0, size: 0 }, TB = { x: 0, y: 0, size: 0 }, TV = new Vector3(), GQ = new Quaternion(), DQ = new Quaternion();
  let dock = 0;
  function render(dt: number, f: number, y: number, veil = 0, tok?: Tok) {
    if (!reduce) t += dt;
    if (intro < 1) intro = Math.min(1, intro + dt / 1.7);
    const io = easeOut(intro);
    // un accenno di inerzia: la composizione si inclina con la velocità dello scroll e torna a posto da sola
    const vel = lastY < 0 || dt <= 0 ? 0 : (y - lastY) / dt / Math.max(1, vh);
    lastY = y;
    tilt += (clamp(vel, -2.4, 2.4) - tilt) * (1 - Math.exp(-dt * 9));
    if (reduce) tilt = 0;
    const a = clamp(Math.floor(f), 0, LAST), b = Math.min(a + 1, LAST), tt = clamp(f - a, 0, 1), te = easeIO(tt);

    const Aa = anchorOf(a, AQ), Ab = anchorOf(b, AR);
    const gk = lerp(Aa.k, Ab.k, te) * (0.6 + 0.4 * io);
    group.position.set(lerp(Aa.x, Ab.x, te), lerp(Aa.y, Ab.y, te), 0);
    group.scale.setScalar(gk);
    uniforms.uDense.value = lerp(forms[a].dense, forms[b].dense, te);
    uniforms.uOpacity.value = io;
    px += (ptx - px) * 0.05;
    py += (pty - py) * 0.05;
    // orbita: la composizione ruota di qualche grado mentre si attraversa la scena
    const orbit = (lerp(P[a].o, P[b].o, te) - 0.5) * 0.5;
    group.rotation.set(py * 0.12 + tilt * 0.07 + (reduce ? 0 : Math.sin(t * 0.31) * 0.03), px * 0.2 + orbit + (reduce ? 0 : Math.sin(t * 0.23) * 0.06), 0);
    group.updateMatrixWorld();

    // dove va la tessera colorata su mobile: tra due formazioni passa da un testo all'altro
    let want = 0;
    if (mobile && tok && !reduce) {
      const ha = a > 0 && tok(a, TA), hb = b === a ? ha : b > 0 && tok(b, TB);
      if (b === a) Object.assign(TB, TA);
      if (ha && hb) { TA.x = lerp(TA.x, TB.x, te); TA.y = lerp(TA.y, TB.y, te); TA.size = lerp(TA.size, TB.size, te); want = 1; }
      else if (ha) want = 1 - te;
      else if (hb) { Object.assign(TA, TB); want = te; }
    }
    dock += (want - dock) * (1 - Math.exp(-dt * 10));
    if (Math.abs(want - dock) < 0.002) dock = want;
    // su mobile, quando il testo di una sezione libera passa sopra le tessere, queste si fanno da parte senza sparire
    const dim = 1 - 0.66 * veil;

    for (let i = 0; i < N; i++) {
      evalForm(a, i, t, A, P[a]);
      let lit = A.lit, al = A.al;
      if (b !== a && tt > 0) {
        evalForm(b, i, t, B, P[b]);
        const ti = easeIO(clamp(tt * (1 + STAG) - STAG * rank[i], 0, 1));
        const arc = Math.sin(Math.PI * ti);
        dummy.position.lerpVectors(A.p, B.p, ti);
        dummy.position.x += R[i].x * arc * arcK;
        dummy.position.y += R[i].y * arc * arcK;
        dummy.position.z += (R[i].z + 0.7) * arc * 0.9;
        dummy.quaternion.copy(A.q).slerp(B.q, ti);
        if (!reduce) { TQ.setFromAxisAngle(axes[i], arc * 1.5 * (R[i].u > 0.5 ? 1 : -1)); dummy.quaternion.multiply(TQ); }
        dummy.scale.setScalar(A.s + (B.s - A.s) * ti);
        lit = lerp(A.lit, B.lit, ti);
        al = lerp(A.al, B.al, ti);
      } else {
        dummy.position.copy(A.p);
        dummy.quaternion.copy(A.q);
        dummy.scale.setScalar(A.s);
      }
      if (i === TOK && dock > 0) {
        // dal punto sullo schermo al piano della scena, poi dentro il gruppo
                TV.set((TA.x / ch - 0.5 * cw / ch) * VIEW_H, (0.5 - TA.y / ch) * VIEW_H, 0);
        group.worldToLocal(TV);
        dummy.position.lerp(TV, dock);
        dummy.scale.setScalar(lerp(dummy.scale.x, (TA.size / ch) * VIEW_H / Math.max(0.01, gk), dock));
        // di tre quarti, e gira su sé stessa al cambio di battuta
        E.set(-0.38, 0.55 + Math.sin(t * 0.9) * 0.08 + (P[a].se % 1) * Math.PI, 0.1);
        DQ.setFromEuler(E);
        GQ.copy(group.quaternion).invert().multiply(DQ);
        dummy.quaternion.slerp(GQ, dock);
        al = lerp(al * dim, 1, dock);
      } else al *= dim;
      lits[i] = lit;
      alphas[i] = al;
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    litAttr.needsUpdate = true;
    alphaAttr.needsUpdate = true;
    renderer.render(scene, camera);
  }

  return { layout, render, paint };
}
