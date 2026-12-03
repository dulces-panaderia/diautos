/**
 * Servidor local para probar la API sin desplegar en Vercel.
 * Uso:  npm run api   (queda escuchando en http://localhost:3001)
 */
import http from 'node:http';
import handler from '../api/diagnose';

try {
  process.loadEnvFile('.env');
} catch {
  /* sin .env */
}
process.env.SUPABASE_URL ??= process.env.EXPO_PUBLIC_SUPABASE_URL;
process.env.SUPABASE_ANON_KEY ??= process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const PORT = Number(process.env.API_PORT || 3001);

http
  .createServer((rawReq, rawRes) => {
    const chunks: Buffer[] = [];
    rawReq.on('data', (c) => chunks.push(c));
    rawReq.on('end', async () => {
      const req: any = rawReq;
      const res: any = rawRes;
      res.status = (code: number) => {
        rawRes.statusCode = code;
        return res;
      };
      res.json = (obj: unknown) => {
        rawRes.setHeader('content-type', 'application/json');
        rawRes.end(JSON.stringify(obj));
        return res;
      };
      if (!rawReq.url?.startsWith('/api/diagnose')) {
        rawRes.statusCode = 404;
        return rawRes.end('Not found');
      }
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        req.body = text ? JSON.parse(text) : {};
      } catch {
        req.body = {};
      }
      try {
        await handler(req, res);
      } catch (e) {
        console.error(e);
        rawRes.statusCode = 500;
        rawRes.end('Error interno');
      }
    });
  })
  .listen(PORT, () => console.log(`API local lista en http://localhost:${PORT}/api/diagnose`));
