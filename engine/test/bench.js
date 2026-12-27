const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('PAGE:', m.text())); p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.route('http://local/**', async route => { const u = new URL(route.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    const ext = path.extname(f); const types = {'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.png':'image/png'};
    try { await route.fulfill({ body: fs.readFileSync(f), contentType: types[ext]||'application/octet-stream' }); } catch(e) { await route.fulfill({status:404, body:'nf'}); } });
  await p.goto('http://local/test/bench.html'); await p.waitForFunction('window.ready === true', null, {timeout: 60000});
  const info = await p.evaluate(() => { const gl = document.getElementById('c').getContext('webgl2'); const d = gl.getExtension('WEBGL_debug_renderer_info'); return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'n/a'; });
  console.log('renderer:', info);
  let t0 = Date.now();
  for (let i=0;i<10;i++) await p.evaluate(t => window.renderAt(t), i/24);
  console.log('render only ms/frame:', (Date.now()-t0)/10);
  t0 = Date.now(); let bytes = 0;
  for (let i=0;i<10;i++) { const d = await p.evaluate(t => { window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, i/24); bytes += d.length; if (i==0) fs.writeFileSync(ROOT+'/test/bench.jpg', Buffer.from(d.split(',')[1], 'base64')); }
  console.log('render+jpeg ms/frame:', (Date.now()-t0)/10, 'avg KB', (bytes/10/1024*0.75).toFixed(0));
  await b.close();
})();
