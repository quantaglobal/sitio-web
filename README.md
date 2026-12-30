# Sitio web de Quanta Global

Landing page estática en español (`index.html`) e inglés (`en/index.html`). No necesita compilación ni dependencias.

## Ver en local

```bash
python3 -m http.server 8080
```

Abre http://localhost:8080.

## Archivos

- `estilos.css`: estilos compartidos. Los colores de marca están en `:root`.
- `linea.js`: línea de tiempo interactiva de la portada.
- `analitica.js`: aviso de cookies y Google Analytics, mediante Google Tag Manager. No carga nada de Google sin consentimiento.
- `privacidad/` y `en/privacy/`: aviso de privacidad. Actualízalo si cambia lo que se mide.
- `assets/`: logotipo, recortes para la cabecera y tipografía Archivo (licencia OFL).

Los textos están en cada HTML: si cambias uno, actualiza también el otro idioma.

## Pendiente

- Formulario y datos de contacto
- Casos o proyectos
- Logotipo en SVG
