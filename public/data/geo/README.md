# /public/data/geo — capas GeoJSON de territorio

Coloca aquí un `.geojson` por período y mapéalos en `src/config.ts` →
`GEOJSON_BY_PERIOD`. Cada feature debe tener una propiedad con el nombre del
territorio (por defecto `NAME`; configúrala en `GEOJSON_NAME_PROP`).

Vacío por defecto: el motor simplemente no dibuja territorios hasta que añadas
archivos y su mapeo.
