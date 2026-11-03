# Mundo Homérico (mapa-hom)

Mapa interactivo de la Ilíada y la Odisea que trata la geografía del Egeo y el Mediterráneo antiguo como un personaje más: 87 lugares con cita literal y verso, estatus (histórico, semi-legendario, mítico), rutas, modo relato y glosarios.

**En vivo:** https://mundohomerico-mapainteractivo.vercel.app

## Qué incluye
- Mapa Leaflet con base de pergamino vectorial (costa Natural Earth, dominio público).
- Pines de **doble canal** (forma = tipo de lugar, color y relleno = estatus), conforme a WCAG 1.4.1.
- Fichas con cita de Homero (canto.verso del texto griego, traducción de Segalá) y enlace a Pleiades.
- Rutas: movilización hacia Troya, viaje de Odiseo y Telemaquia.
- Modo relato: 20 escenas, con los viajes de Odiseo y Telémaco.
- Glosarios («El mar en Homero», «Los vientos en Homero»), índice, buscador y créditos.
- Producto en español; el inglés está dormido.

## Stack
React 19 · TypeScript · Vite · Leaflet. Sin backend: un JSON por lugar en `public/data/`. Despliegue automático en Vercel con cada push a `main`.

## Arranque
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b + vite build
npm run lint
```

## Estructura
- `src/config.ts` — parámetros del mapa y del corpus (pines, estatus, capas).
- `src/types/place.ts` — esquema de una ficha.
- `public/data/` — `index.json` y un JSON por lugar; `geo/` con costa y territorios.
- `src/content/` — escenas del relato, créditos, rutas, territorios.

El motor viene de `mapa-engine`, extraído de Mapa AT.

## Licencias y créditos
- **Código:** MIT ([`LICENSE`](LICENSE)). © 2026 Rebeca Martínez.
- **Textos propios** (fichas, relatos y glosarios): CC BY-NC-SA 4.0 ([`LICENSE-CONTENT.md`](LICENSE-CONTENT.md)). © 2026 Rebeca Martínez. Hay que citar la autoría, no se permite el uso comercial y las adaptaciones deben compartirse con la misma licencia.
- Citas de Homero: Luis Segalá y Estalella (dominio público). Numeración de versos según Perseus/Scaife (solo números).
- Lugares: [Pleiades](https://pleiades.stoa.org) (CC BY 3.0) y ToposText, con atribución.
- Costa: Natural Earth (dominio público). Tipografías Inter y Spectral (SIL OFL 1.1).
- Concepto, dirección de producto y edición: Rebeca Martínez. Desarrollo y redacción asistidos por IA (Claude, de Anthropic), bajo su dirección.

Detalle de fuentes y licencias de terceros: [`FUENTES_Y_LICENCIAS.md`](FUENTES_Y_LICENCIAS.md). La lista completa también está en la sección «Créditos» del propio mapa.

## Historial
Este repositorio empezó en limpio el 2026-11-03, con un solo commit. El historial anterior se conserva en un repositorio privado.
