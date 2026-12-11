# Extreme Copy

Landing de servicios tecnológicos en Next.js con exportación estática.

## Desarrollo

Requiere Node.js 20.9 o posterior.

```sh
npm ci
npm run dev
```

Abre http://localhost:3000.

## Editar la landing

En `content/site.json` puedes editar la marca, la paleta, el idioma, los metadatos,
los textos, los servicios, la imagen y los datos de contacto. Guarda los
recursos locales en `public/` y escribe su ruta desde la raíz en el JSON.
Los iconos de servicio disponibles son `hard-drive`, `database` y `phone`.
Indica en `number` el número internacional de WhatsApp con dígitos únicamente
y el número de llamada con el prefijo internacional, incluido el signo `+`.

## Compilar

Ejecuta `npm run build` después de editar el JSON. La carpeta `out/`
contiene el sitio listo para un alojamiento estático en la raíz de un dominio.

## Catálogo

Los títulos y las rutas de las portadas están en `content/catalog.json`.
En `content/site.json`, la sección `catalog` controla los textos, la ruta
del PDF y la cantidad de resultados por página.

Las portadas optimizadas y el PDF se guardan en `public/catalog/`. Esta
carpeta se mantiene local mientras se revisa el material que se publicará.
Para regenerar el PDF tras editar el catálogo, instala Chromium y ejecuta
`node scripts/catalog-pdf.mjs` desde la carpeta del proyecto.
