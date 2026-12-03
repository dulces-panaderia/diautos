// Se ejecuta despues de `expo export -p web` (npm lo llama solo: "postbuild:web").
// Expo ignora app/+html.tsx en modo "single", asi que se retoca dist/index.html:
// fondo negro desde el primer instante (sin destello blanco), idioma es y controles del navegador en oscuro.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'dist/index.html';
let html = readFileSync(file, 'utf8');

if (html.includes('data-diautos-theme')) {
  console.log('index.html ya tenia el tema negro.');
  process.exit(0);
}

const head =
  '<meta name="theme-color" content="#000000" />' +
  '<meta name="color-scheme" content="dark" />' +
  '<style data-diautos-theme>html,body{background:#000000;color-scheme:dark}</style>';

const before = html;
html = html.replace('<html lang="en">', '<html lang="es">').replace('</head>', head + '</head>');

if (html === before) {
  // No romper el despliegue si Expo cambia su plantilla: solo avisar.
  console.warn('Aviso: no se pudo aplicar el tema negro a index.html (plantilla distinta a la esperada).');
} else {
  writeFileSync(file, html);
  console.log('index.html actualizado: fondo negro, idioma es.');
}
