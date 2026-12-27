// Usage:
//   node render.js --story snowman --timeline /build/snowman/timeline.json --stills 1.0,5.2,9 --outdir build/snowman/stills
//   node render.js --story snowman --timeline /build/snowman/timeline.json --video build/snowman/video.mp4 --workers 2
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const ENGINE = __dirname; const PROJECT = path.resolve(__dirname, '..');
const args = {}; for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  page.on('console', m => { const s = m.text(); if (!/GPU stall|GL Driver|PCFSoftShadowMap/.test(s)) console.log('PAGE:', s.slice(0, 300)); });
  await page.route('http://local/**', async route => {
    const u = new URL(route.request().url()); const p = decodeURIComponent(u.pathname);
    const f = p.startsWith('/build/') ? path.join(PROJECT, p) : path.join(ENGINE, p);
    try { await route.fulfill({ body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' }); }
    catch (e) { await route.fulfill({ status: 404, body: 'nf' }); }
  });
  const q = `story=${args.story}&timeline=${encodeURIComponent(args.timeline)}&fps=${args.fps || 24}&hq=${args.hq ?? 1}&ss=${args.ss || 1.5}`;
  await page.goto(`http://local/index.html?${q}`);
  await page.waitForFunction('window.ready === true || window.initError', null, { timeout: 120000 });
  const err = await page.evaluate('window.initError'); if (err) throw new Error(err);
  return page;
}
const launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

// The film is rendered in short pieces. A piece that is finished stays on disk, so a render that was interrupted goes on where it stopped.
async function renderPieces(queue, label) {
  let browser = null, page = null; const t0 = Date.now(); let n = 0;
  while (queue.length) {
    const [from, to, outFile] = queue.shift(); if (!page) { browser = await launch(); page = await openPage(browser); }
    const tmp = outFile + '.tmp.mp4', ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(args.fps || 24), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', String(args.crf || 16), '-pix_fmt', 'yuv420p', '-r', String(args.fps || 24), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = from; i < to; i++) {
      const d = await page.evaluate(i => window.renderFrame(i), i), buf = Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'); n++;
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.renameSync(tmp, outFile);
    console.log(`[${label}] ${from}-${to} done, ${((Date.now() - t0) / n).toFixed(0)} ms/f, ${queue.length} pieces left`);
  }
  if (browser) await browser.close();
}

(async () => {
  if (args.stills) {
    const browser = await launch(); const page = await openPage(browser);
    const info = await page.evaluate('window.__info'); console.log('duration', info.duration, 'frames', info.frames, 'shots', info.shots.length);
    if (args.listshots) console.log(JSON.stringify(info.shots));
    if (args.cues) fs.writeFileSync(args.cues, JSON.stringify(await page.evaluate('window.__cues'), null, 1));
    fs.mkdirSync(args.outdir, { recursive: true });
    // --only a,b filters shots by name; --fracs 0.2,0.8 renders several points per shot (fraction of its duration)
    const only = args.only ? String(args.only).split(',') : null, fracs = args.fracs ? String(args.fracs).split(',').map(Number) : null;
    const jobs = [];
    if (args.stills === 'shots') { for (const s of info.shots) { if (only && !only.includes(s.name)) continue;
        for (const f of (fracs || [null])) jobs.push({ t: +(s.t0 + (f === null ? Math.min(0.5, s.dur * 0.5) : s.dur * f)).toFixed(2), name: s.name }); } }
    else for (const t of args.stills.split(',').map(Number)) jobs.push({ t, name: '' });
    const times = jobs.map(j => j.t);
    for (const j of jobs) {
      const d = await page.evaluate(t => window.renderTime(t), j.t);
      fs.writeFileSync(path.join(args.outdir, `t_${j.t.toFixed(2).padStart(6, '0')}${j.name ? '_' + j.name : ''}.jpg`), Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
    }
    console.log('stills done', times.length); await browser.close(); return;
  }
  // full video
  const browser = await launch(); const page = await openPage(browser); const info = await page.evaluate('window.__info'); await browser.close();
  const N = info.frames, workers = Number(args.workers || 2);
  const from = Number(args.from || 0), to = Number(args.to || N);
  console.log('frames', N, 'rendering', from, '->', to, 'workers', workers);
  const seg = Number(args.seg || 72), dir = args.video + '.pieces', key = require('crypto').createHash('sha1').update(fs.readFileSync(path.join(ENGINE, 'src', `story_${args.story}.js`))).update(fs.readFileSync(path.join(PROJECT, args.timeline))).update(JSON.stringify([args.hq, args.ss, args.fps, args.crf])).digest('hex');
  fs.mkdirSync(dir, { recursive: true }); const kf = path.join(dir, 'key.txt');
  if (!fs.existsSync(kf) || fs.readFileSync(kf, 'utf8') !== key) { for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f)); fs.writeFileSync(kf, key); }
  const all = []; for (let a = from; a < to; a += seg) all.push([a, Math.min(to, a + seg), path.join(dir, `p_${String(a).padStart(5, '0')}_${String(Math.min(to, a + seg)).padStart(5, '0')}.mp4`)]);
  const queue = all.filter((p) => !fs.existsSync(p[2])); console.log('pieces', all.length, 'to do', queue.length);
  await Promise.all(Array.from({ length: workers }, (_, w) => renderPieces(queue, 'w' + w)));
  const list = path.join(dir, 'list.txt'); fs.writeFileSync(list, all.map(p => `file '${path.resolve(p[2])}'`).join('\n'));
  await new Promise(r => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', args.video], { stdio: 'inherit' }).on('close', r));
  console.log('video done', args.video);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
