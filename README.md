# El regreso de la Reina Isabel

![Afiche de la obra](media/arte/afiche.jpg)

Sitio estático de teatro y música en vivo. Incluye portada con paralaje, programa de mano, cancionero sincronizado, galería de 21 fotografías y afiches, ficha artística por función y archivo de presentaciones. Las fuentes, imágenes, el video y el sonido viven dentro de este repositorio.

## Publicar en Vercel desde GitHub

1. Descomprime **Reina-Isabel-Vercel.zip** en una carpeta vacía.
2. En [GitHub](https://github.com/new), crea un repositorio vacío. Arrastra **el contenido descomprimido** al área de carga, incluida la carpeta `media/`, y confirma los cambios. Al abrir el repositorio deben verse `index.html`, `vercel.json` y `preparar.mjs` en el primer nivel. [Guía de carga de GitHub](https://docs.github.com/es/repositories/working-with-files/managing-files/adding-a-file-to-a-repository).
3. En [Vercel](https://vercel.com/new), importa ese repositorio, conserva la raíz `./` y selecciona **Deploy**. Si aparece la selección de framework, usa **Other**. El archivo [vercel.json](vercel.json) define el resto. [Configuración de proyectos en Vercel](https://vercel.com/docs/project-configuration/vercel-json).

La publicación ejecuta `node preparar.mjs` y sirve únicamente `public/`. El proceso comprueba los recursos, incorpora los subtítulos y prepara los metadatos para compartir la portada. Funciona sin dependencias externas, cuentas de servicios multimedia, claves ni base de datos. Los cambios futuros se hacen en los archivos de la raíz y en `media/`.

Al publicar, el script usa el [dominio de producción de Vercel](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url) para la dirección canónica, la tarjeta de redes sociales y el mapa del sitio. Si conectas un dominio propio después del primer despliegue, vuelve a desplegar para actualizar esas direcciones.

## Probar en tu computador

Abre [index.html](index.html) directamente en el navegador. Para reproducir la preparación de Vercel, ejecuta estos dos comandos desde la carpeta del proyecto con Node.js 22 y Python 3 instalados.

```sh
node preparar.mjs
python3 -m http.server 4173 --bind 127.0.0.1 --directory public
```

Abre [la vista local](http://127.0.0.1:4173/). Con Ctrl+C se detiene el servidor. El directorio `public/` se genera durante la preparación y queda fuera de Git.

## Mantenimiento

- **Patreon** queda visible como «Próximamente». Cuando tengas el perfil, pega la URL completa entre las comillas de `const URL_PATREON = ''` al comienzo de [escena.js](escena.js). El botón se habilitará y la etiqueta desaparecerá.
- **Instagram** enlaza a [@reinaisabel.elregreso](https://www.instagram.com/reinaisabel.elregreso/). Para cambiarlo, busca `reinaisabel.elregreso` en [index.html](index.html), incluidos los metadatos.
- **Cartelera y equipo** se editan en las secciones `#funciones` y `#elenco` de [index.html](index.html). Las funciones de 2025 y 2026 se muestran como archivo. Las futuras se remiten a Instagram.
- **Subtítulos y cancionero** comparten [avance.vtt](media/video/avance.vtt). Corrige texto y tiempos en ese archivo. Al ejecutar `node preparar.mjs` o desplegar en Vercel, la copia generada de la página incorpora los cambios en ambos reproductores. La copia de la raíz conserva subtítulos integrados para la vista sin servidor.
- **Arte y estilos** se personalizan en [estilos.css](estilos.css) y [media/arte](media/arte/). El [registro de ilustraciones](ARTE.md) conserva las instrucciones de generación. Las licencias de Brygada 1918, Oswald e Italianno se incluyen en [media/fuentes](media/fuentes/).

## Material de la obra

El [video resumen](media/video/avance.mp4) conserva el montaje completo de 2 min 11 s en H.264 y AAC, optimizado para la web. El [MP3](media/sonido/la-salitrera.mp3) procede de ese mismo registro. El álbum de doce pistas se describe en el programa, pero sus archivos individuales no formaban parte del material entregado. Los subtítulos en español son una transcripción de oído, editable por la producción.

Las 21 imágenes suministradas tienen una versión ampliada en `media/fotos/` y otra para navegación en `media/miniaturas/`. El respaldo **Reina-Isabel-originales.zip** se guarda aparte para uso de producción. Contiene el video original, las fotografías y afiches sin recomprimir, las cuatro ilustraciones PNG y una tabla de correspondencias. Todo lo que necesita la web ya está en este repositorio.

## Fuentes de contenido

- [Sitio anterior de la producción](https://rose-biddy-3.tiiny.site/) y material audiovisual entregado por la compañía. La edición del disco distingue doce pistas.
- [Radio San Joaquín, entrevista por el estreno](https://radiosanjoaquin.cl/la-reina-isabel-regresa-en-una-obra-que-une-rancheras-teatro-y-literatura-chilena/). El repertorio del estreno se describe como once canciones.
- [Radio San Joaquín, crónica de la función con Hernán Rivera Letelier](https://radiosanjoaquin.cl/el-regreso-de-la-reina-isabel-teatro-y-musica-inspirados-en-la-novela-de-hernan-rivera-letelier/). Los créditos de cada presentación conservan los nombres publicados para esa fecha.
- [Vamoh, ficha de la función del 20 de noviembre](https://vamoh.cl/events/el-regreso-de-la-reina-isabel-en-teatro-bar-la-barrica-celta-20-de-noviembre-909e2/).
- [Universidad Católica del Maule, lectura de la novela](https://repositorio.ucm.cl/bitstream/handle/ucm/1284/gonz%C3%A1lez_r_hern%C3%A1n.pdf#page=14).
- [Servicio Nacional del Patrimonio Cultural, Humberstone y Santa Laura](https://www.sfgp.gob.cl/patrimonio-mundial-generos-y-territorios/humberstone-y-santa-laura).
