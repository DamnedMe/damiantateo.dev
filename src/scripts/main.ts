/*
 * Regia della pagina. Lo scroll è l'unica linea del tempo: Lenis ammorbidisce la rotella,
 * poi ogni movimento è funzione diretta della posizione, nello stesso fotogramma.
 * Le scene fissate avanzano a battute; le tessere 3D (tiles.ts) arrivano dopo il primo disegno.
 */
import Lenis from 'lenis';
import { $$, absTop, clamp, easeIO, easeOut, lerp, plate, sstep, type FormState } from './util';
import { site } from '../data/site';
import type { Tiles, Tok } from './tiles';

const HOLD = 0.35;
const NFORMS = 9, CVF = 7;
const KIND: Record<string, [number, number]> = { rise: [0.97, 0.3], read: [0.86, 0.5], clip: [0.95, 0.55], count: [0.92, 0.4], fill: [0.95, 0.6] };

type Beat = { el: HTMLElement; b: number; op: number; ty: string | null };
type Word = { el: HTMLElement; w: number; a: number };
type OdoCol = { strip: HTMLElement; idx: number[]; last: number };
type Scene = { el: HTMLElement; pin: HTMLElement; steps: number; form: number; top: number; range: number; s: number; idx: number; beats: Beat[]; words: Word[]; odos: OdoCol[][]; ticks: HTMLElement[] };
type Block = { el: HTMLElement; form: number; top: number; h: number; scene: Scene | null };
type Item = { el: HTMLElement; kind: string; top: number; h: number; last: string | null; to: number };
type CvRow = { el: HTMLElement; c: number; on: boolean };
type Proj = { el: HTMLElement; c: number; h: number; f: number; on: boolean };
type Band = { el: HTMLElement; dir: number; top: number; w: number; last: string | null };

/* contatore: una colonna per cifra, le cifre uguali di seguito non si muovono */
function buildOdo(el: HTMLElement): OdoCol[] {
  const vals = (el.getAttribute('data-odo') || '').split(',');
  const len = vals[0].length, cols: OdoCol[] = [];
  for (let c = 0; c < len; c++) {
    const col = document.createElement('span'), strip = document.createElement('span'), idx: number[] = [];
    let prev: string | null = null, n = -1;
    col.className = 'odo-col';
    strip.className = 'odo-strip';
    for (let b = 0; b < vals.length; b++) {
      const ch = vals[b].charAt(c);
      if (ch !== prev) {
        const d = document.createElement('span');
        d.textContent = ch;
        strip.appendChild(d);
        n++;
        prev = ch;
      }
      idx.push(n);
    }
    col.appendChild(strip);
    el.appendChild(col);
    cols.push({ strip, idx, last: -1 });
  }
  return cols;
}
function setOdo(cols: OdoCol[], se: number) {
  for (const col of cols) {
    const i = clamp(Math.floor(se), 0, col.idx.length - 1), j = Math.min(i + 1, col.idx.length - 1);
    const pos = col.idx[i] + (col.idx[j] - col.idx[i]) * (se - i);
    if (pos !== col.last) {
      col.strip.style.transform = 'translate3d(0,' + (-pos).toFixed(3) + 'em,0)';
      col.last = pos;
    }
  }
}

export function start() {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) root.classList.add('reduce');

  /* ---------- tema: segue il sistema finché il visitatore non sceglie, poi la scelta resta ---------- */
  const isDark = () => getComputedStyle(root).getPropertyValue('--is-dark').trim() === '1';
  const themeListeners: ((dark: boolean) => void)[] = [];
  const themeChanged = () => themeListeners.forEach((f) => f(isDark()));
  $$('.js-theme').forEach((b) =>
    b.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch { /* navigazione privata */ }
    }),
  );
  new MutationObserver(themeChanged).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', themeChanged);

  /* ---------- anni di esperienza: calcolati alla build e riallineati qui, così non invecchiano mai ---------- */
  {
    const now = new Date(), { year, month } = site.careerStart;
    const yrs = now.getFullYear() - year - (now.getMonth() + 1 < month ? 1 : 0);
    const YEAR_WORDS = (root.dataset.yw || '').split(',');
    if (yrs >= 1 && yrs < YEAR_WORDS.length) {
      $$('[data-anni]').forEach((el) => {
        const k = el.getAttribute('data-anni');
        if (k === 'n') { el.setAttribute('data-to', String(yrs)); el.textContent = String(yrs); }
        else { const w = YEAR_WORDS[yrs]; el.textContent = k === 'W' ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
      });
    }
  }

  /* ---------- scroll fluido ---------- */
  let lenis: Lenis | null = null;
  if (!reduce) {
    try { lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, autoRaf: false }); } catch { lenis = null; }
  }

  /* ---------- copia email ---------- */
  const copy = document.getElementById('copy');
  copy?.addEventListener('click', () => {
    const txt = document.getElementById('mail')?.textContent || '';
    const label = copy.dataset.label ?? (copy.dataset.label = copy.textContent || '');
    const done = (ok: boolean) => {
      copy.textContent = (ok ? copy.dataset.ok : copy.dataset.fail) || label;
      setTimeout(() => { copy.textContent = label; }, 2400);
    };
    try { navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); } catch { done(false); }
  });

  /* ---------- inventario ---------- */
  const blocks: Block[] = $$('[data-sec]').map((el) => ({ el, form: +(el.getAttribute('data-form') || 0), top: 0, h: 0, scene: null }));
  const scenes: Scene[] = $$('.scene').map((el) => {
    const steps = +(el.getAttribute('data-steps') || 1);
    el.style.setProperty('--beats', String(steps - 1 + HOLD * 2));
    const sc: Scene = {
      el, pin: el.querySelector<HTMLElement>('.pin')!, steps, form: +(el.getAttribute('data-form') || 0), top: 0, range: 1, s: -1, idx: -1,
      beats: $$('.beat', el).map((b) => ({ el: b, b: +(b.getAttribute('data-b') || 0), op: -1, ty: null })),
      words: $$('[data-w]', el).map((w) => ({ el: w, w: +(w.getAttribute('data-w') || 0), a: -1 })),
      odos: $$('[data-odo]', el).map(buildOdo),
      ticks: $$('.ticks i', el),
    };
    blocks.forEach((b) => { if (b.el === el) b.scene = sc; });
    return sc;
  });
  const items: Item[] = $$('[data-m]').map((el) => ({ el, kind: el.getAttribute('data-m') || 'rise', top: 0, h: 0, last: null, to: +(el.getAttribute('data-to') || 0) }));
  const projs: Proj[] = $$('.proj').map((el) => ({ el, c: 0, h: 1, f: -1, on: false }));
  // posti del tamburo delle tessere: ogni titolo di gruppo ha il suo pannello (vuoto), poi uno per progetto
  const slots: { el: HTMLElement; c: number }[] = $$('.proj-group, .proj').map((el) => ({ el, c: 0 }));
  const bands: Band[] = $$('.band-track').map((el) => ({ el, dir: +(el.getAttribute('data-band') || 1), top: 0, w: 0, last: null }));
  const cvRows: CvRow[] = $$('.cv-list li').map((el) => ({ el, c: 0, on: false }));
  let cvHover = -1, cvS = 0, cvT = -1, cvPickY = -1;
  const canHover = window.matchMedia('(hover: hover)').matches;
  cvRows.forEach((r, i) => {
    if (canHover) {
      r.el.addEventListener('pointerenter', () => { cvHover = i; });
      r.el.addEventListener('pointerleave', () => { if (cvHover === i) cvHover = -1; });
    }
    // download: il foglio scelto viene avanti e la tessera colorata cade e torna su
    r.el.addEventListener('click', (e) => {
      if (!(e.target as Element).closest('a[download]')) return;
      if (!canHover) { cvHover = i; cvPickY = window.scrollY; }
      if (!reduce) P[CVF].e = 1;
    });
  });
  const slides = $$('.pv-s');
  let lastPs = -1, lastPa = -1;
  const pvIn = document.querySelector<HTMLElement>('.pv-in');
  const dockEl = document.getElementById('dock')!;
  let dockOn = false, dAcc = 0, prevY = -1;
  const heroEl = document.getElementById('top')!;
  let heroU = -1;
  const progEl = document.getElementById('prog')!;
  const navLinks = $$('.nav a, .dots a');
  const P: FormState[] = [];
  for (let i = 0; i < NFORMS; i++) P.push({ s: 0, se: 0, u: 0, e: 0, o: 0 });

  // touch su layout mobile: nessuna rotella da ammorbidire, ma la regia deve scorrere morbida come su desktop.
  // Con il layout desktop (anche "sito desktop" dal telefono) tutto resta com’era.
  const touch = !reduce && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const flows: { el: HTMLElement; top: number; h: number }[] = blocks.filter((b) => b.el.classList.contains('flow'));
  // i contatti diventano testo da leggere dal titolo in giù: lì le tessere si attenuano come nelle sezioni libere
  const finK = document.querySelector<HTMLElement>('#contatti .kicker');
  const finV = finK ? { el: finK, top: 0, h: 1e6 } : null;
  if (finV) flows.push(finV);
  let vh = 1, vw = 1, maxScroll = 1;
  function measure() {
    const iw = window.innerWidth, ih = window.innerHeight;
    // su telefono la barra del browser cambia l'altezza a metà scroll: le battute non devono saltare per questo
    if (!touch || iw >= 900 || iw !== vw || Math.abs(ih - vh) > 160) vh = ih;
    vw = iw;
    maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    blocks.forEach((b) => { b.top = absTop(b.el); b.h = b.el.offsetHeight; });
    if (finV) finV.top = absTop(finV.el);
    scenes.forEach((sc) => { sc.top = absTop(sc.el); sc.range = Math.max(1, sc.el.offsetHeight - sc.pin.offsetHeight); });
    items.forEach((it) => { it.top = absTop(it.el); it.h = it.el.offsetHeight; });
    projs.forEach((p) => { p.h = p.el.offsetHeight; p.c = absTop(p.el) + p.h / 2; });
    slots.forEach((p) => { p.c = absTop(p.el) + p.el.offsetHeight / 2; });
    cvRows.forEach((r) => { r.c = absTop(r.el) + r.el.offsetHeight / 2; });
    bands.forEach((b) => { b.top = absTop(b.el.parentElement); b.w = b.el.offsetWidth; b.last = null; });
    const pv = document.querySelector<HTMLElement>('.pv');
    if (pv && pv.offsetHeight) root.style.setProperty('--pv-top', Math.round(vh / 2 + 25 - pv.offsetHeight / 2) + 'px');
  }

  /* ---------- mobile: i punti del testo a cui si aggancia la tessera colorata, uno per battuta ----------
     Si misurano a riposo (parola attiva già allargata, nessuna traslazione) e restano validi: nelle scene fissate
     il testo non si muove dentro la pin, nelle sezioni libere scorre con la pagina. */
  type Tgt = { sc: Scene | null; x: number; y: number; size: number; hop: boolean };
  const tgts: Tgt[][] = [];
  const DOCK_GAP = 10;
  function measureTargets() {
    tgts.length = 0;
    if (vw >= 900 || reduce) return;
    root.classList.add('measuring');
    const forced = [...$$('.wd'), ...$$('.proj'), ...$$('.cv-list li')];
    forced.forEach((e) => e.classList.add('on-m'));
    const sceneOf = (k: number) => scenes.find((sc) => sc.form === k) || null;
    // fine dell'ultima riga di un testo: la tessera ci si appoggia accanto, alta quanto le maiuscole
    const lineEnd = (el: Element | null, sc: Scene | null, k = 0.62): Tgt | null => {
      if (!el) return null;
      const r = document.createRange();
      r.selectNodeContents(el);
      const rs = r.getClientRects(), last = rs[rs.length - 1];
      if (!last) return null;
      const fs = parseFloat(getComputedStyle(el).fontSize) || 40, size = Math.min(56, Math.max(22, fs * k));
      const base = sc ? sc.pin.getBoundingClientRect().top : -window.scrollY;
      return { sc, x: Math.min(vw - 14 - size / 2, last.right + DOCK_GAP + size / 2), y: last.top + last.height * 0.52 - base, size, hop: false };
    };
    const push = (k: number, t: Tgt | null) => { if (t) (tgts[k] = tgts[k] || []).push(t); };
    const man = sceneOf(1);
    if (man) $$('.wd', man.el).forEach((w) => push(1, lineEnd(w, man)));
    const svc = sceneOf(2), of = svc?.el.querySelector('.svc-num .of'), num = svc?.el.querySelector('.svc-num .odo');
    if (svc && of && num) {
      const r = of.getBoundingClientRect(), n = num.getBoundingClientRect(), size = 30, top = svc.pin.getBoundingClientRect().top;
      for (let i = 0; i < svc.steps; i++) push(2, { sc: svc, x: r.left + size / 2 + 2, y: n.top + n.height * 0.2 - top, size, hop: true });
    }
    const ai = sceneOf(3);
    if (ai) $$('.beat > .ai-t', ai.el).forEach((h) => push(3, lineEnd(h, ai, 0.66)));
    const pc = sceneOf(4), yr = pc?.el.querySelector('.yr');
    if (pc && yr) {
      const r = yr.getBoundingClientRect(), fs = parseFloat(getComputedStyle(yr).fontSize), size = 22, top = r.top - pc.pin.getBoundingClientRect().top;
      // l'anno sale con il percorso: la tessera cammina sopra le cifre, un passo per lavoro
      for (let i = 0; i < pc.steps; i++) push(4, { sc: pc, x: r.left + size / 2 + (i / Math.max(1, pc.steps - 1)) * (r.width - size), y: top + fs * 0.12 - size * 0.55, size, hop: true });
    }
    const st = sceneOf(5);
    if (st) for (let i = 0; i < st.steps; i++) push(5, lineEnd(st.el.querySelector('.wd[data-w="' + i + '"]'), st, 0.6));
    slots.forEach((sl) => push(6, lineEnd(sl.el.querySelector('.proj-name, .proj-group-t span:last-child'), null, 0.5)));
    cvRows.forEach((r) => push(CVF, lineEnd(r.el.querySelector('h3'), null, 0.8)));
    push(NFORMS - 1, lineEnd(document.querySelector('.fin-t'), null, 0.5));
    forced.forEach((e) => e.classList.toggle('on-m', false));
    root.classList.toggle('measuring', false);
  }
  let rawY = 0;
  const tok: Tok = (k, out) => {
    const arr = tgts[k];
    if (!arr || !arr.length) return false;
    const se = clamp(P[k].se, 0, arr.length - 1), i = Math.min(Math.floor(se), arr.length - 1), j = Math.min(i + 1, arr.length - 1), fr = easeIO(se - i);
    const p0 = arr[i], p1 = arr[j], sc = p0.sc;
    // posizione della pin: ferma in cima mentre la scena scorre, altrimenti segue la pagina
    const base = sc ? (sc.top - rawY > 0 ? sc.top - rawY : Math.min(0, sc.top + sc.range - rawY)) : -rawY;
    out.x = lerp(p0.x, p1.x, fr);
    out.y = base + lerp(p0.y, p1.y, fr) - (p0.hop ? Math.sin(Math.PI * fr) * p0.size * 1.4 : 0);
    out.size = lerp(p0.size, p1.size, fr);
    return out.y > -80 && out.y < vh + 80;
  };

  /* ---------- ancore ---------- */
  function goTo(el: HTMLElement) {
    const isScene = el.classList.contains('scene') || el.id === 'top';
    let y = clamp(absTop(el) - (isScene ? 0 : 84), 0, maxScroll);
    if (el.id === 'contatti') y = maxScroll;
    if (lenis) lenis.scrollTo(y, { duration: 1.5 });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const t = document.querySelector<HTMLElement>(a.getAttribute('href') || '');
      if (t) { e.preventDefault(); goTo(t); if (a.closest('.dock')) a.blur(); }
    }),
  );

  /* ---------- cambio lingua: si riparte dalla sezione che si sta guardando ---------- */
  $$<HTMLAnchorElement>('.js-lang').forEach((a) => {
    const base = a.getAttribute('href') || '/';
    a.addEventListener('click', () => {
      const y = window.scrollY + window.innerHeight * 0.4;
      let id = '';
      blocks.forEach((b) => { if (b.el.id && absTop(b.el) <= y) id = b.el.id; });
      a.href = id && id !== 'top' ? base + '#' + id : base;
    });
  });

  /* ---------- in alto a sinistra: il nome della sezione in vista, che scorre come le cifre dei contatori ---------- */
  const brands = $$('.brand').map((a) => ({ t: a.querySelector<HTMLElement>('.brand-t'), labels: (a.getAttribute('data-labels') || '').split(',') }));
  let brandIdx = 0;
  function setBrand(i: number) {
    if (i === brandIdx) return;
    const dir = i > brandIdx ? 1 : -1;
    brandIdx = i;
    brands.forEach(({ t, labels }) => {
      if (!t || !labels[i]) return;
      const [n, label] = labels[i].includes('|') ? labels[i].split('|') : ['', labels[i]];
      const next = document.createElement('span');
      next.className = 'brand-s';
      if (n) { const k = document.createElement('span'); k.className = 'kn'; k.textContent = n; next.appendChild(k); }
      next.appendChild(document.createTextNode(label));
      const old = [...t.children] as HTMLElement[];
      if (reduce) { t.replaceChildren(next); return; }
      next.style.transform = `translate3d(0,${dir * 110}%,0)`;
      next.style.opacity = '0';
      t.appendChild(next);
      void next.offsetWidth;
      next.style.transform = '';
      next.style.opacity = '';
      old.forEach((o) => {
        o.style.transform = `translate3d(0,${-dir * 110}%,0)`;
        o.style.opacity = '0';
        setTimeout(() => { if (o.parentNode === t) t.removeChild(o); }, 520);
      });
    });
  }

  /* ---------- tutto ciò che nella pagina dipende dallo scroll: stessa posizione, stesso fotogramma ---------- */
  let activeIdx = -1;
  const setVar = (it: Item, name: string, v: string) => { if (it.last !== v) { it.el.style.setProperty(name, v); it.last = v; } };

  function updateDom(y: number): number {
    let i: number, p: number;
    // hero: il nome si apre e lascia la scena
    const u = clamp(y / (vh * 0.8), 0, 1);
    if (heroU !== u) { heroEl.style.setProperty('--u', u.toFixed(4)); heroU = u; }
    P[0].u = clamp(y / vh, 0, 1);
    P[0].o = P[0].u;

    // elementi delle sezioni libere
    if (!reduce) {
      for (i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.kind === 'par') {
          p = clamp((y + vh - it.top) / (vh + it.h), 0, 1);
          setVar(it, '--p', p.toFixed(4));
        } else {
          const k = KIND[it.kind] || KIND.rise;
          const top = Math.min(it.top, maxScroll + vh * (k[0] - k[1])); // tutto si completa anche a fine pagina
          p = clamp((y + vh * k[0] - top) / (vh * k[1]), 0, 1);
          if (it.kind === 'rise' || it.kind === 'clip' || it.kind === 'fill') p = easeOut(p);
          if (it.kind === 'count') {
            const n = String(Math.round(it.to * easeOut(p)));
            if (it.last !== n) { it.el.textContent = n; it.last = n; }
          } else {
            setVar(it, '--p', p.toFixed(3));
          }
        }
      }
    }

    // settori: due righe che scorrono in versi opposti e arrivano fino in fondo prima di uscire dallo schermo
    for (i = 0; i < bands.length; i++) {
      const bd = bands[i], bp = reduce ? 0 : clamp((y + vh * 0.95 - bd.top) / (vh * 0.8), 0, 1), range = Math.max(0, bd.w - vw);
      const bx = (-(bd.dir > 0 ? bp : 1 - bp) * range).toFixed(1);
      if (!reduce && bx !== bd.last) { bd.el.style.transform = 'translate3d(' + bx + 'px,0,0)'; bd.last = bx; }
    }

    // menù compatto: compare risalendo, si nasconde scendendo, in cima non serve
    const dy = prevY < 0 ? 0 : y - prevY;
    prevY = y;
    if (dy > 0) dAcc = Math.max(0, dAcc) + dy;
    else if (dy < 0) dAcc = Math.min(0, dAcc) + dy;
    let want = dockOn;
    if (y < vh * 0.5) want = false;
    else if (reduce) want = true;
    else if (dAcc < -36) want = true;
    else if (dAcc > 14) want = false;
    if (want !== dockOn) { dockOn = want; dockEl.classList.add('was'); dockEl.classList.toggle('show', want); }

    // scene fissate: s è la battuta corrente, continua
    for (i = 0; i < scenes.length; i++) {
      const sc = scenes[i], span = sc.steps - 1, prm = P[sc.form];
      const raw = ((y - sc.top) / sc.range) * (span + HOLD * 2) - HOLD;
      let s = clamp(raw, 0, span);
      if (reduce) s = Math.round(clamp((y + vh * 0.5 - sc.top) / Math.max(1, sc.el.offsetHeight), 0, 1) * span);
      prm.s = s;
      prm.se = plate(s);
      prm.o = s / span;
      prm.e = clamp((y + vh - sc.top) / vh, 0, 1);
      if (s === sc.s || reduce) continue;
      sc.s = s;
      const idx = Math.round(s);
      for (const bt of sc.beats) {
        const d = s - bt.b, ad = Math.abs(d);
        const op = ad >= 0.5 ? 0 : ad <= 0.3 ? 1 : 1 - easeIO((ad - 0.3) / 0.2);
        if (op !== bt.op) { bt.el.style.opacity = op.toFixed(3); bt.op = op; }
        if (op > 0 || bt.ty === null) {
          const ty = (-d * 46).toFixed(1);
          if (ty !== bt.ty) { bt.el.style.transform = 'translate3d(0,' + ty + 'px,0)'; bt.ty = ty; }
        }
      }
      for (const wd of sc.words) {
        const a = 1 - sstep(0.25, 0.8, Math.abs(s - wd.w));
        if (a !== wd.a) { wd.el.style.setProperty('--a', a.toFixed(3)); wd.a = a; }
      }
      for (const o of sc.odos) setOdo(o, prm.se);
      if (idx !== sc.idx) {
        sc.idx = idx;
        sc.beats.forEach((b) => b.el.classList.toggle('is-on', b.b === idx));
        sc.words.forEach((w) => w.el.classList.toggle('on', w.w === idx));
        sc.ticks.forEach((t, ti) => { t.classList.toggle('on', ti === idx); t.classList.toggle('done', ti < idx); });
      }
    }

    // progetti: è a fuoco quello più vicino al centro dello schermo
    const mid = y + vh * 0.5;
    let best = -1, bestD = 1e9;
    for (i = 0; i < projs.length; i++) {
      const pr = projs[i], dist = Math.abs(pr.c - mid);
      const f = reduce ? 1 : 1 - sstep(0.3, 0.95, dist / pr.h);
      if (dist < bestD) { bestD = dist; best = i; }
      if (f !== pr.f) { pr.el.style.setProperty('--f', f.toFixed(3)); pr.f = f; }
    }
    for (i = 0; i < projs.length; i++) {
      const on = i === best && bestD < projs[i].h;
      if (on !== projs[i].on) { projs[i].el.classList.toggle('is-on', on); projs[i].on = on; }
    }
    // l'anteprima compare solo quando a sinistra c'è un progetto: sui titoli dei gruppi la card resta vuota, solo vetro e tessere
    let pa = 0;
    for (i = 0; i < projs.length; i++) pa = Math.max(pa, 1 - sstep(0.5, 0.95, Math.abs(projs[i].c - mid) / projs[i].h));
    if (reduce) pa = 1;
    if (pvIn && Math.abs(pa - lastPa) > 0.002) { lastPa = pa; pvIn.style.setProperty('--pa', pa.toFixed(3)); }
    let ps = 0;
    if (projs.length > 1) {
      if (mid <= projs[0].c) ps = 0;
      else if (mid >= projs[projs.length - 1].c) ps = projs.length - 1;
      else for (i = 0; i < projs.length - 1; i++) if (mid < projs[i + 1].c) { ps = i + (mid - projs[i].c) / (projs[i + 1].c - projs[i].c); break; }
    }
    // il tamburo conta anche i titoli dei gruppi: sul titolo è a fuoco un pannello vuoto, poi ruota sul progetto
    let ds = 0;
    const ns = slots.length;
    if (ns > 1) {
      if (mid <= slots[0].c) ds = 0;
      else if (mid >= slots[ns - 1].c) ds = ns - 1;
      else for (i = 0; i < ns - 1; i++) if (mid < slots[i + 1].c) { ds = i + (mid - slots[i].c) / (slots[i + 1].c - slots[i].c); break; }
    }
    P[6].s = ds;
    P[6].se = ds;
    P[6].o = ds / Math.max(1, ns - 1);
    if (ps !== lastPs) {
      lastPs = ps;
      for (i = 0; i < slides.length; i++) slides[i].style.transform = 'translate3d(0,' + ((i - ps) * 104).toFixed(2) + '%,0)';
    }

    // curriculum: è a fuoco il formato più vicino al centro dello schermo, oppure quello sotto il puntatore.
    // Il foglio corrispondente viene avanti; il passaggio è ammorbidito nel tempo, perché il puntatore non segue lo scroll.
    if (cvRows.length) {
      // su touch il formato scelto resta a fuoco finché non si riprende a scorrere
      if (cvPickY >= 0 && Math.abs(y - cvPickY) > 70) { cvHover = -1; cvPickY = -1; }
      let cs = 0;
      const n = cvRows.length;
      if (cvHover >= 0) cs = cvHover;
      else if (mid >= cvRows[n - 1].c) cs = n - 1;
      else if (mid > cvRows[0].c) for (i = 0; i < n - 1; i++) if (mid < cvRows[i + 1].c) { cs = i + (mid - cvRows[i].c) / (cvRows[i + 1].c - cvRows[i].c); break; }
      const now = performance.now(), cdt = cvT < 0 ? 1 : Math.min((now - cvT) / 1000, 0.1);
      cvT = now;
      cvS = reduce ? Math.round(cs) : cvS + (cs - cvS) * (1 - Math.exp(-cdt * 9));
      if (Math.abs(cs - cvS) < 0.001) cvS = cs;
      const prm = P[CVF], near = Math.round(cvS);
      prm.s = cvS; prm.se = plate(cvS); prm.o = cvS / Math.max(1, n - 1);
      if (prm.e > 0) prm.e = Math.max(0, prm.e - cdt / 0.9);
      for (i = 0; i < n; i++) {
        const on = i === near;
        if (on !== cvRows[i].on) { cvRows[i].el.classList.toggle('is-on', on); cvRows[i].on = on; }
      }
    }

    // posizione continua tra le formazioni e progresso delle sezioni libere
    let fT = 0;
    for (i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (i > 0 && b.form !== blocks[i - 1].form) {
        // l'ultima formazione (contatti) parte più tardi e fa più in fretta: lascia al curriculum il tempo di farsi vedere
        const late = i === blocks.length - 1, at = late ? 0.62 : 0.9, len = late ? 0.5 : 0.75;
        const bt2 = Math.min(b.top, maxScroll + vh * (at - len));
        fT += clamp((y + vh * at - bt2) / (vh * len), 0, 1);
      }
      if (!b.scene) P[b.form].u = clamp((y + vh - b.top) / (b.h + vh), 0, 1);
    }
    const lastB = blocks[blocks.length - 1];
    P[NFORMS - 1].u = clamp((y + vh - lastB.top) / Math.max(1, maxScroll + vh - lastB.top), 0, 1);
    P[NFORMS - 1].o = P[NFORMS - 1].u;

    const act = Math.round(fT);
    if (act !== activeIdx) {
      activeIdx = act;
      navLinks.forEach((a) => a.classList.toggle('on', +(a.getAttribute('data-i') || -1) === act));
      setBrand(act);
    }
    progEl.style.transform = 'scaleX(' + (y / maxScroll).toFixed(4) + ')';

    // mobile: quanto della fascia delle tessere è coperta dal testo di una sezione libera
    veil = 0;
    if (vw < 900) {
      const a0 = y + vh * 0.08, a1 = y + vh * 0.55;
      for (i = 0; i < flows.length; i++) {
        const b = flows[i], ov = Math.min(a1, b.top + b.h) - Math.max(a0, b.top);
        if (ov > 0) veil = Math.max(veil, ov / (a1 - a0));
      }
      veil = sstep(0, 1, veil);
    }
    return fT;
  }
  let veil = 0;

  /* ---------- ciclo ---------- */
  let tiles: Tiles | null = null;
  let last = performance.now(), raf = 0;
  const scrollY = () => (lenis ? lenis.animatedScroll : window.scrollY || 0);
  let ys = -1;
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    lenis?.raf(now);
    let y = scrollY();
    rawY = y;
    if (touch && vw < 900) {
      // il dito sposta la pagina; la regia la insegue con una molla corta, come fa Lenis con la rotella
      ys = ys < 0 ? y : ys + (y - ys) * (1 - Math.exp(-dt * 8));
      if (Math.abs(y - ys) < 0.1) ys = y;
      y = ys;
    }
    const fT = updateDom(y);
    tiles?.render(dt, fT, y, veil, tok);
    raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  function relayout() { measure(); measureTargets(); tiles?.layout(); }
  window.addEventListener('resize', relayout);
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(document.body);
  document.fonts?.ready.then(relayout);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else run(); });
  relayout();
  updateDom(window.scrollY || 0);
  run();

  /* ---------- tessere 3D: Three.js si scarica a parte, quando il browser ha finito il lavoro urgente ---------- */
  const canvas = document.getElementById('scene') as HTMLCanvasElement | null;
  if (canvas) {
    const load = () =>
      import('./tiles')
        .then(({ createTiles }) => {
          tiles = createTiles({ canvas, P, reduce, isDark });
          if (!tiles) return;
          themeListeners.push(tiles.paint);
          tiles.layout();
        })
        .catch(() => { /* senza WebGL la pagina resta completa, solo senza tessere */ });
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 600 });
    else setTimeout(load, 120);
  }
}
