/** Le due lingue del sito: italiano (principale, alla radice) e inglese (su /en/). */
import * as it from './site';
import * as en from './en';

export type Lang = 'it' | 'en';
export const langs: Lang[] = ['it', 'en'];
export const defaultLang: Lang = 'it';

export type Content = typeof it;

/** Testi della lingua della pagina; per le pagine fuori da /en/ è l'italiano. */
export function getContent(locale: string | undefined): Content {
  return (locale === 'en' ? { ...it, ...en } : it) as Content;
}

/** Percorso della stessa pagina nell'altra lingua (oggi il sito ha una pagina sola). */
export const pathFor = (lang: Lang) => (lang === 'it' ? '/' : '/en/');
