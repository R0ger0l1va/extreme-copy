# Extreme Copy

Landing de servicios tecnológicos en Next.js con exportación estática.

## Desarrollo

Requiere Node.js 20.9 o posterior.

```sh
npm install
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
