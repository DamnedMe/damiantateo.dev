# damiantateo.com

Portfolio di Damian Tateo. Sito statico in [Astro](https://astro.build), con una scena [Three.js](https://threejs.org) di 48 tessere di vetro che si ricompongono a ogni sezione e scroll ammorbidito da [Lenis](https://lenis.darkroom.engineering).

## Comandi

| Comando           | Cosa fa                                          |
| ----------------- | ------------------------------------------------ |
| `npm install`     | Installa le dipendenze (Node 22.23 o successivo) |
| `npm run dev`     | Server locale su `http://localhost:4321`         |
| `npm run build`   | Genera il sito statico in `dist/`                |
| `npm run preview` | Serve `dist/` in locale per una prova finale     |
| `npm run check`   | Controllo dei tipi di Astro e TypeScript         |

## Dove sta cosa

- `src/data/site.ts`: **tutti i testi** (servizi, percorso, stack, progetti, contatti). Per aggiornare un contenuto basta modificare questo file.
- `src/components/`: una sezione per file, nell'ordine della pagina.
- `src/styles/global.css`: il sistema di design (un solo carattere su tre larghezze, raggi 24/14/8, spaziatura a base 4, un accento: celeste nel tema chiaro, violetto nello scuro).
- `src/scripts/main.ts`: la regia dello scroll. Ogni movimento è funzione diretta della posizione; le scene fissate avanzano a battute.
- `src/scripts/tiles.ts`: la scena Three.js con le otto formazioni delle tessere. Viene scaricata a parte, dopo il primo disegno.
- `public/img/`: foto e anteprime dei progetti.

Gli anni di esperienza si calcolano dal 1 ottobre 2018 (`careerStart` in `site.ts`) e si aggiornano da soli.
Chi ha attivato "riduci movimento" nel sistema vede la pagina composta in colonna, senza scene fissate né animazioni.

## Pubblicazione

Pensato per Cloudflare Pages: comando di build `npm run build`, cartella di output `dist`. `public/_headers` imposta la cache lunga per i file con hash.
