# /public/data/geo — capas GeoJSON

- `costa_hom.geojson`: costa del Egeo y el Mediterráneo (Natural Earth 50m, dominio público), base del pergamino. Se carga desde `coastUrl` en `src/config.ts`.
- `territorios_hom.geojson`: 27 territorios esquemáticos de trazado propio (propiedades `NAME`, `obras` y `status`). Se enlazan en `GEOJSON_BY_PERIOD` de `src/config.ts`; el nombre se lee de la propiedad indicada en `GEOJSON_NAME_PROP` (`NAME`).

Procedencia y licencias: ver `FUENTES_Y_LICENCIAS.md` en la raíz del repositorio.
