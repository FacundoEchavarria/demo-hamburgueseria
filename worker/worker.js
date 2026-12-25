// Worker de Cloudflare que sirve la preview desde la rama "publicado" de este repo.
// Se publica como "demo-hamburgueseria" (plan gratis de Workers).
const ORIGEN = 'https://raw.githubusercontent.com/FacundoEchavarria/demo-hamburgueseria/publicado';
const TIPOS = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  ico: 'image/x-icon',
  json: 'application/json',
  txt: 'text/plain; charset=utf-8',
};

function traer(ruta) {
  return fetch(ORIGEN + ruta, { cf: { cacheEverything: true, cacheTtl: 300 } });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Método no permitido', { status: 405, headers: { allow: 'GET, HEAD' } });
    }
    let ruta;
    try {
      ruta = decodeURIComponent(url.pathname);
    } catch {
      ruta = '/404';
    }
    if (ruta.includes('..') || ruta.includes('\\')) ruta = '/404';
    const ultima = ruta.split('/').pop();
    if (!ultima.includes('.')) {
      if (!ruta.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
      ruta += 'index.html';
    }
    let res = await traer(ruta);
    let estado = 200;
    if (res.status === 404) {
      res = await traer('/404.html');
      estado = 404;
      ruta = '/404.html';
    }
    if (!res.ok) return new Response('No se pudo cargar la página', { status: 502 });
    const ext = ruta.split('.').pop().toLowerCase();
    const h = new Headers({
      'content-type': TIPOS[ext] || 'application/octet-stream',
      'cache-control': ruta.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-robots-tag': 'noindex',
    });
    return new Response(request.method === 'HEAD' ? null : res.body, { status: estado, headers: h });
  },
};
