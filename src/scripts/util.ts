export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIO = (x: number) => x * x * (3 - 2 * x);
export const sstep = (a: number, b: number, x: number) => {
  x = clamp((x - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
/** Battuta con pausa: il valore resta fermo sul numero intero e scatta al successivo nella parte centrale della battuta. */
export const plate = (s: number) => {
  const i = Math.floor(s), fr = s - i;
  return i + easeIO(clamp((fr - 0.3) / 0.4, 0, 1));
};
export const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) =>
  Array.from(ctx.querySelectorAll<T>(sel) as NodeListOf<T>);

/** Le scene fissate si misurano sempre dal contenitore: la posizione di un elemento sticky cambia mentre è agganciato. */
export function absTop(el: HTMLElement | null): number {
  let y = 0;
  while (el) {
    if (el.classList && el.classList.contains('pin')) {
      el = el.parentElement;
      continue;
    }
    y += el.offsetTop;
    el = el.offsetParent as HTMLElement | null;
  }
  return y;
}

/** Stato di ogni formazione: s battuta continua, se battuta con pausa, u progresso della sezione, e ingresso, o orbita. */
export type FormState = { s: number; se: number; u: number; e: number; o: number };
