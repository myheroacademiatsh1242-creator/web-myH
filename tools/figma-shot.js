// usage: node shot.js <height> <name:x,y[;x,y]> ...  — opens the prototype, clicks each point, screenshots.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const dir = __dirname, sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const START = 'https://www.figma.com/proto/wrej28ee8hI2kRIQY4zbX4/Untitled?node-id=203-10087&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A3227&hide-ui=1';
(async () => {
  const [height, ...jobs] = process.argv.slice(2);
  const proc = spawn(chrome, ['--headless=new', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--no-first-run', '--window-size=1500,950', '--remote-debugging-port=9333', '--user-data-dir=' + path.join(dir, 'profile'), 'about:blank']);
  try {
    let page;
    for (let i = 0; i < 40 && !page; i++) { await sleep(500); try { page = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(t => t.type === 'page'); } catch {} }
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const wait = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); wait.get(m.id)?.(m); };
    const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const size = h => send('Emulation.setDeviceMetricsOverride', { width: 1440, height: h, deviceScaleFactor: +(process.env.SCALE || 1), mobile: false });
    for (const job of jobs) {
      const [name, pts] = job.split(':');
      await size(900); await send('Page.navigate', { url: START }); await sleep(14000);
      for (const p of (pts ? pts.split(';') : [])) {
        const [x, y] = p.split(',').map(Number);
        for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
        await sleep(8000);
      }
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 300 }); await size(+height); await sleep(6000);
      if (process.env.HOVER) { const [x, y] = process.env.HOVER.split(',').map(Number); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(4000); }
      let h = 0; for (const pt of (process.env.HOVERS ? process.env.HOVERS.split(';') : [])) { const [x, y] = pt.split(',').map(Number); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(4000); const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(dir, name + '-h' + (h++) + '.png'), Buffer.from(s.result.data, 'base64')); }
      for (let n = 0; n < +(process.env.SHOTS || 1); n++) {
        if (n) await sleep(+(process.env.GAP || 7000));
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(dir, name + (n ? '-t' + n : '') + '.png'), Buffer.from(shot.result.data, 'base64'));
        const url = (await send('Runtime.evaluate', { expression: 'location.href' })).result.result.value;
        console.log(name, n, (url.match(/node-id=([\d-]+)/) || [])[1]);
      }
    }
  } finally { proc.kill(); }
})();
