/* ============================================================================
 * content/credits.ts — Créditos y licencias del producto.
 * ----------------------------------------------------------------------------
 * Una entrada por fuente. `l` y `d` son CLAVES i18n (cred_*); `links` son
 * nombres propios y URLs (no se traducen). Orden = orden de aparición en el
 * menú «El mapa → Créditos».
 *
 * Obligaciones de licencia que cubre este archivo:
 *  - Pleiades: CC BY 3.0 (atribución + enlace a la licencia).
 *  - ToposText: «uso con atribución» (topostext.org/TT-downloads).
 *  - Leaflet: BSD 2-Clause (aviso de copyright).
 *  - Inter / Spectral: SIL OFL 1.1.
 *  - Natural Earth: dominio público (cita opcional «Made with Natural Earth»).
 * Si cambia una fuente, actualiza aquí Y la clave cred_* en es.ts/en.ts.
 * ==========================================================================*/

export interface CreditLink { label: string; href: string }
export interface CreditItem { l: string; d: string; links?: CreditLink[] }

export const CREDITS: CreditItem[] = [
  {
    l: 'cred_text_l', d: 'cred_text_d',
    links: [
      { label: 'Wikisource', href: 'https://es.wikisource.org/wiki/La_Odisea_(Luis_Segal%C3%A1_y_Estalella)' },
      { label: 'Perseus', href: 'https://www.perseus.tufts.edu/' },
    ],
  },
  { l: 'cred_myth_l', d: 'cred_myth_d' },
  {
    l: 'cred_coords_l', d: 'cred_coords_d',
    links: [
      { label: 'Pleiades', href: 'https://pleiades.stoa.org/' },
      { label: 'CC BY 3.0', href: 'https://creativecommons.org/licenses/by/3.0/' },
      { label: 'ToposText', href: 'https://topostext.org/' },
    ],
  },
  {
    l: 'cred_geo_l', d: 'cred_geo_d',
    links: [{ label: 'Natural Earth', href: 'https://www.naturalearthdata.com/' }],
  },
  { l: 'cred_regions_l', d: 'cred_regions_d' },
  { l: 'cred_art_l', d: 'cred_art_d' },
  {
    l: 'cred_type_l', d: 'cred_type_d',
    links: [{ label: 'SIL OFL 1.1', href: 'https://openfontlicense.org/' }],
  },
  {
    l: 'cred_soft_l', d: 'cred_soft_d',
    links: [
      { label: 'Leaflet', href: 'https://leafletjs.com/' },
      { label: 'React', href: 'https://react.dev/' },
      { label: 'Vite', href: 'https://vite.dev/' },
    ],
  },
  { l: 'cred_author_l', d: 'cred_author_d' },
  {
    l: 'cred_license_l', d: 'cred_license_d',
    links: [{ label: 'CC BY-NC-SA 4.0', href: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es' }],
  },
]
