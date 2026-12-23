// Construye archivos estáticos con Node.js, sin instalar paquetes ni llamar a servicios externos.
import { access, copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const base = dominio ? new URL('https://' + dominio).origin : '';
const cargar = ruta => readFile(ruta, 'utf8');

let html = await cargar('index.html');
const estilos = await cargar('estilos.css');
const subtitulos = await cargar('media/video/avance.vtt');
if (!subtitulos.startsWith('WEBVTT') || !subtitulos.includes(' --> ')) {
  throw new Error('Revisa el formato de media/video/avance.vtt');
}
// La pista integrada sirve para el tráiler, el cancionero y la vista local.
html = html.replace(/data:text\/vtt;charset=utf-8,[^"]+/, 'data:text/vtt;charset=utf-8,' + encodeURIComponent(subtitulos));
const archivos = new Set([...(html + estilos).matchAll(/\bmedia\/[a-z-]+\/[a-zA-Z0-9._-]+/g)].map(m => m[0]));
for (const archivo of archivos) {
  try { await access(archivo); }
  catch { throw new Error('Falta un archivo del sitio. Revisa ' + archivo); }
}

await mkdir('public', { recursive: true });
for (const nombre of ['estilos.css', 'escena.js', '404.html']) {
  await copyFile(nombre, 'public/' + nombre);
}
await cp('media', 'public/media', {
  recursive: true,
  filter: ruta => !ruta.split('/').some(parte => parte.startsWith('.'))
});

let robots = 'User-agent: *\nAllow: /\n';
if (base) {
  html = html.replace('content="media/arte/afiche.jpg"', 'content="' + base + '/media/arte/afiche.jpg"')
    .replace('</head>', '  <link rel="canonical" href="' + base + '/">\n  <meta property="og:url" content="' + base + '/">\n</head>');
  robots += 'Sitemap: ' + base + '/sitemap.xml\n';
  await writeFile('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + base + '/</loc></url></urlset>\n');
}
await writeFile('public/index.html', html);
await writeFile('public/robots.txt', robots);
console.log('Sitio listo en public/. Recursos comprobados:', archivos.size);
