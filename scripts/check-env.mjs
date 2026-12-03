// Se ejecuta antes de `npm run build:web`. En Vercel corta el build si faltan las claves de Supabase,
// así el error aparece en los logs del deploy y no recién al abrir la web.
const required = ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY'];
const missing = required.filter((k) => !process.env[k]?.trim());

if (missing.length && process.env.VERCEL) {
  console.error(`\nFaltan variables de entorno en Vercel: ${missing.join(', ')}`);
  console.error('Cargalas en Settings > Environment Variables (con Production marcado) y volvé a desplegar.\n');
  process.exit(1);
}
console.log(missing.length ? `Aviso: faltan ${missing.join(', ')} (build local)` : 'Variables de Supabase detectadas.');
