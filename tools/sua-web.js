// Chế độ sửa (chỉ chạy ở localhost, do tools/sua-web.py phục vụ).
(() => {
  const API = 'http://localhost:4300';
  let on = localStorage.getItem('suaBat') === '1';
  let hover = null;

  const bar = document.createElement('div');
  bar.id = 'sua-web';
  bar.innerHTML = `
    <style>
      #sua-web { position: fixed; left: 12px; bottom: 12px; z-index: 99999; max-width: 380px; padding: 10px 12px; border-radius: 12px; background: #111827; color: #fff; font: 13px/1.5 system-ui, sans-serif; box-shadow: 0 8px 24px #0006; }
      #sua-web button { margin-right: 6px; padding: 5px 10px; border: 0; border-radius: 8px; background: #374151; color: #fff; font: inherit; cursor: pointer; }
      #sua-web button.on { background: #fbb11c; color: #111827; font-weight: 700; }
      #sua-web label { display: flex; align-items: center; gap: 6px; margin: 6px 0 0; padding: 0; color: #fff; font: inherit; }
      #sua-web input { flex: none; width: 15px; height: 15px; min-height: 0; margin: 0; padding: 0; }
      #sua-web p { margin: 6px 0 0; }
      .sua-hover { outline: 3px solid #fbb11c !important; outline-offset: -3px; cursor: pointer !important; }
    </style>
    <button type="button" data-do="toggle"></button><button type="button" data-do="undo">Hoàn tác</button>
    <label><input type="checkbox" checked> Tự cắt dải HUNGHAU và logo</label>
    <p aria-live="polite"></p>`;
  document.body.append(bar);
  const toggle = bar.querySelector('[data-do=toggle]');
  const strip = bar.querySelector('input');
  const say = (text) => (bar.querySelector('p').textContent = text);
  // A saved change makes the dev server reload the page: keep the message for after it.
  const report = (text) => say((sessionStorage.suaTin = text));

  function draw() {
    toggle.textContent = on ? 'Đang SỬA (bấm để tắt)' : 'Bật sửa';
    toggle.className = on ? 'on' : '';
    say(on ? 'Bấm chữ để sửa. Bấm ảnh để chọn file, kéo thả file vào ảnh, hoặc rê lên ảnh rồi Ctrl+V.' : '');
    mark(null);
  }

  function mark(el) {
    hover?.classList.remove('sua-hover');
    hover = el;
    hover?.classList.add('sua-hover');
  }

  async function ask(path, body) {
    const res = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .catch(() => { throw new Error('Không nối được. tools/sua-web.py còn chạy không?'); });
    const data = await res.json();
    if (!res.ok) throw new Error(data.loi);
    return data;
  }

  // The text node actually under the pointer, not just the nearest one.
  function textAt(x, y) {
    const node = document.caretRangeFromPoint?.(x, y)?.startContainer;
    if (node?.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return null;
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) ? node : null;
  }

  const imageAt = (x, y) => document.elementsFromPoint(x, y).find((el) => el.tagName === 'IMG' && !bar.contains(el));
  const srcOf = (img) => new URL(img.currentSrc || img.src).pathname.slice(1);

  async function replace(img, file) {
    if (!file?.type.startsWith('image/')) return say('Đó không phải file ảnh.');
    const path = srcOf(img);
    try {
      const { files } = await ask('/dung', { path });
      if (!confirm(`Thay ảnh ${path}?\n\nẢnh này đang dùng trong: ${files.join(', ') || 'chỗ ghép tên động'}.\nMọi chỗ đó đều đổi theo.`)) return;
      say('Đang thay…');
      const data = await new Promise((done) => {
        const reader = new FileReader();
        reader.onload = () => done(reader.result.split(',')[1]);
        reader.readAsDataURL(file);
      });
      const { ok } = await ask('/anh', { path, data, strip: strip.checked });
      document.querySelectorAll('img').forEach((i) => srcOf(i) === path && (i.src = path + '?v=' + Date.now()));
      report(ok);
    } catch (e) {
      say(e.message);
    }
  }

  async function edit(node) {
    const old = node.textContent.trim();
    const next = prompt('Sửa chữ:', old);
    if (next === null || next.trim() === old) return;
    const body = { old, new: next, en: /^\/en(\/|$)/.test(location.pathname) };
    try {
      let result = await ask('/chu', body);
      if (result.chon) {
        const n = Number(prompt('Đoạn này có ở nhiều chỗ. Sửa chỗ số mấy?\n\n' + result.chon.map((c, i) => `${i + 1}. ${c}`).join('\n')));
        if (!result.chon[n - 1]) return say('Chưa sửa gì.');
        result = await ask('/chu', { ...body, pick: n - 1 });
      }
      report(result.ok);
    } catch (e) {
      say(e.message);
    }
  }

  bar.addEventListener('click', async (e) => {
    const action = e.target.dataset?.do;
    if (action === 'toggle') {
      on = !on;
      localStorage.setItem('suaBat', on ? '1' : '0');
      draw();
    } else if (action === 'undo') {
      try { report((await ask('/hoan-tac', {})).ok); } catch (err) { say(err.message); }
    }
  });

  // Capture phase: while editing, links and buttons of the page must not react.
  addEventListener('click', (e) => {
    if (!on || bar.contains(e.target) || e.target.matches('input[type=file]')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const text = textAt(e.clientX, e.clientY);
    if (text) return edit(text);
    const img = imageAt(e.clientX, e.clientY);
    if (!img) return say('Chỗ này không phải chữ hay ảnh (ảnh nền CSS thì nhờ Claude).');
    const pick = document.createElement('input');
    pick.type = 'file';
    pick.accept = 'image/*';
    pick.onchange = () => replace(img, pick.files[0]);
    pick.click();
  }, true);

  addEventListener('mousemove', (e) => {
    if (!on || bar.contains(e.target)) return mark(null);
    mark(textAt(e.clientX, e.clientY)?.parentElement ?? imageAt(e.clientX, e.clientY) ?? null);
  });
  addEventListener('paste', (e) => {
    const file = [...(e.clipboardData?.files ?? [])][0];
    if (on && file && hover?.tagName === 'IMG') replace(hover, file);
  });
  addEventListener('dragover', (e) => on && e.preventDefault());
  addEventListener('drop', (e) => {
    if (!on) return;
    e.preventDefault();
    const img = imageAt(e.clientX, e.clientY);
    if (img) replace(img, e.dataTransfer.files[0]);
  });

  draw();
  if (sessionStorage.suaTin) say(sessionStorage.suaTin);
  sessionStorage.removeItem('suaTin');
})();
