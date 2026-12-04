"""Chế độ sửa web ngay trên trình duyệt: thay ảnh, sửa chữ, hoàn tác. Chỉ dùng trên máy mình.

Chạy:  python tools/sua-web.py        rồi mở http://localhost:4200/?sua   (tắt: ?sua=0)
Thử:   python tools/sua-web.py --test
"""
import base64, io, json, re, shutil, sys, tempfile, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'frontend/src'
PUBLIC = ROOT / 'frontend/public'
BACKUP = ROOT / 'sao-luu/sua-web'
PORT = 4300
SITE = 'http://localhost:4200'


def sources():
    files = [SRC / 'index.html', *SRC.glob('app/**/*.html'), *SRC.glob('app/**/*.ts'), *SRC.glob('app/**/*.css')]
    return [f for f in files if not f.name.endswith('.spec.ts')]


def read(f):
    return f.read_bytes().decode('utf-8')


# --- chữ ---------------------------------------------------------------------

def escape(text, suffix):
    if suffix == '.html':
        # { } @ are Angular template syntax.
        for a, b in (('&', '&amp;'), ('<', '&lt;'), ('>', '&gt;'), ('{', '&#123;'), ('}', '&#125;'), ('@', '&#64;')):
            text = text.replace(a, b)
        return text
    # Safe inside any of the three kinds of JavaScript string.
    return re.sub(r'([\\\'"`])', r'\\\1', text).replace('${', '\\${')


def find_text(old, files):
    """(file, start, end) of every place where `old` is a whole text node or a whole string, never part of a longer one."""
    hits = []
    for f in files:
        if f.suffix == '.css':
            continue
        body = read(f)
        forms = {escape(old, f.suffix), old, old.replace('&', '&amp;') if f.suffix == '.html' else old.replace("'", "\\'")}
        for form in forms:
            words = r'\s+'.join(map(re.escape, form.split()))
            for m in re.finditer(r'(?<=[>\'"`])(\s*)(' + words + r')(?=\s*[<\'"`])', body):
                hit = (f, m.start(2), m.end(2))
                if hit not in hits:
                    hits.append(hit)
    return hits


class Choose(Exception):
    """The words are in several places: the person on the page says which one."""


def where(hit):
    f, start, _ = hit
    body = read(f)
    line = body.count('\n', 0, start) + 1
    return f'{f.name}:{line}  {body.splitlines()[line - 1].strip()[:70]}'


def change_text(old, new, english, files=None, pick=None):
    old, new = old.strip(), ' '.join(new.split())
    if not old or not new:
        raise ValueError('Chữ cũ và chữ mới không được để trống.')
    hits = find_text(old, files or sources())
    if len(hits) > 1:
        # The same words often sit in both languages: keep the ones for the page being looked at.
        hits = [h for h in hits if bool(re.search(r'-en\.', h[0].name)) == english] or hits
    if not hits:
        raise ValueError('Không tìm thấy nguyên đoạn này trong code (có thể là chữ ghép từ nhiều mảnh). Nhờ Claude sửa.')
    if len(hits) > 1 and pick is None:
        raise Choose([where(h) for h in hits])
    f, start, end = hits[pick or 0]
    body = read(f)
    backup([f])
    f.write_bytes((body[:start] + escape(new, f.suffix) + body[end:]).encode('utf-8'))
    return f.name


# --- ảnh ---------------------------------------------------------------------

def image_file(path):
    path = path.split('?')[0].lstrip('/')
    f = (PUBLIC / path).resolve()
    if not (f.is_relative_to(PUBLIC / 'img') and f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp') and f.is_file()):
        raise ValueError('Chỉ thay được ảnh jpg, png, webp trong thư mục img.')
    return f, f.relative_to(PUBLIC).as_posix()


def used_in(path):
    return sorted({f.name for f in sources() if path in read(f)})


def strip_frame(im):
    """Cuts the HUNGHAU footer strip and paints out the myH corner logo, only when the footer is there."""
    a = np.array(im.convert('RGB')).astype(int)
    h, w = a.shape[:2]

    def blue(y):
        r, _, b = a[y, int(w * .96)]
        return b - r > 60

    r, g, b = a[h - 4, int(w * .03)]
    if not (g - r > 40 and g - b > 20 and blue(h - 4)):
        return im, False
    top = h - 4
    while top > h * .85 and blue(top):
        top -= 1
    a = a[:max(1, top - int(h * .012))].astype(np.uint8)
    x, y = int(w * .80), int(h * .17)
    box = a[:y, x:].astype(int)
    # shortcut: finds the logo by its dark blue, so a dark blue wall behind it would smear; undo and crop by hand then.
    ink = ((box[..., 2] - box[..., 0] > 60) & (box[..., 0] < 130)).astype(np.uint8) * 255
    mask = np.zeros(a.shape[:2], np.uint8)
    size = max(5, w // 90) | 1
    mask[:y, x:] = cv2.dilate(ink, np.ones((size, size), np.uint8))
    return Image.fromarray(cv2.inpaint(a, mask, 7, cv2.INPAINT_TELEA)), True


def fit(im, ratio):
    """Centre crop to the shape of the picture being replaced, so the page layout does not move."""
    w, h = im.size
    if w / h > ratio:
        nw = round(h * ratio)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / ratio)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    if im.width > 1600:
        im = im.resize((1600, round(1600 / ratio)), Image.LANCZOS)
    return im


def change_image(path, data, strip):
    f, _ = image_file(path)
    with Image.open(f) as old:
        old_size = old.size
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
    cut = False
    if strip:
        im, cut = strip_frame(im)
    im = fit(im, old_size[0] / old_size[1])
    if f.suffix.lower() in ('.jpg', '.jpeg'):
        im = im.convert('RGB')
    backup([f])
    im.save(f, quality=90)
    note = ' Đã cắt dải chân và logo.' if cut else ''
    small = ' Ảnh mới nhỏ hơn ảnh cũ nên có thể bị mờ.' if im.width < old_size[0] * .8 else ''
    return f'Đã thay ({im.width}×{im.height}).{note}{small}'


def erase(path, areas, cut=(0, 0, 0, 0)):
    """Removes logos from a site picture, then trims the edges (left, top, right, bottom).
    "x0,y0,x1,y1" is a box, "o:" in front makes it an oval. With "@dx,dy" the area is covered by the
    picture that far away (clean on grass, curtains, ceilings); without, it is smoothed over (plain backgrounds)."""
    f, _ = image_file(path)
    a = np.array(Image.open(f).convert('RGB'))
    h, w = a.shape[:2]
    smooth = np.zeros((h, w), np.uint8)
    for area in areas:
        box, _, shift = area.removeprefix('o:').partition('@')
        x0, y0, x1, y1 = map(int, box.split(','))
        mask = np.zeros((h, w), np.uint8)
        if area.startswith('o:'):
            cv2.ellipse(mask, ((x0 + x1) // 2, (y0 + y1) // 2), ((x1 - x0) // 2, (y1 - y0) // 2), 0, 0, 360, 255, -1)
        else:
            mask[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = 255
        if not shift:
            smooth |= mask
            continue
        dx, dy = map(int, shift.split(','))
        moved = cv2.warpAffine(a, np.float32([[1, 0, -dx], [0, 1, -dy]]), (w, h), borderMode=cv2.BORDER_REFLECT)
        soft = cv2.GaussianBlur(cv2.dilate(mask, np.ones((9, 9), np.uint8)), (9, 9), 0)[..., None] / 255
        a = (a * (1 - soft) + moved * soft).round().astype(np.uint8)
    if smooth.any():
        a = cv2.inpaint(a, smooth, 6, cv2.INPAINT_TELEA)
    left, top, right, bottom = cut
    im = fit(Image.fromarray(a[top:h - bottom, left:w - right]), w / h)
    backup([f])
    im.save(f, quality=90)
    return f'Đã xóa {len(areas)} vùng, cắt mép {left},{top},{right},{bottom} ({im.width}×{im.height}).'


# --- sao lưu -----------------------------------------------------------------

def backup(files):
    folder = BACKUP / f'{time.time_ns()}'
    for f in files:
        to = folder / f.relative_to(ROOT)
        to.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, to)


def undo():
    folders = sorted(p for p in BACKUP.glob('*') if p.is_dir() and not p.name.endswith('-da-hoan-tac'))
    if not folders:
        raise ValueError('Không còn gì để hoàn tác.')
    names = []
    for copy in folders[-1].rglob('*'):
        if copy.is_file():
            shutil.copyfile(copy, ROOT / copy.relative_to(folders[-1]))  # new mtime, so the dev server notices
            names.append(copy.name)
    folders[-1].rename(folders[-1].with_name(folders[-1].name + '-da-hoan-tac'))
    return 'Đã hoàn tác: ' + ', '.join(names)


# --- máy chủ -----------------------------------------------------------------

class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body, kind='application/json'):
        data = body.encode() if isinstance(body, str) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header('Content-Type', kind + '; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', SITE)
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def local(self):
        return self.headers.get('Host') in (f'localhost:{PORT}', f'127.0.0.1:{PORT}')

    def do_GET(self):
        if self.local() and self.path.split('?')[0] == '/sua.js':
            return self.reply(200, read(ROOT / 'tools/sua-web.js'), 'text/javascript')
        self.reply(404, {'loi': 'Không có.'})

    def do_OPTIONS(self):
        self.reply(204, '')

    def do_POST(self):
        # This server writes files, so only the local site may ask: not another web page, not another machine.
        if not (self.local() and self.headers.get('Origin') == SITE and self.headers.get('Content-Type') == 'application/json'):
            return self.reply(403, {'loi': 'Chỉ nhận lệnh từ ' + SITE})
        try:
            size = int(self.headers.get('Content-Length', 0))
            if size > 40_000_000:
                raise ValueError('Ảnh quá lớn (tối đa khoảng 28 MB).')
            q = json.loads(self.rfile.read(size))
            if self.path == '/dung':
                result = {'files': used_in(image_file(q['path'])[1])}
            elif self.path == '/anh':
                result = {'ok': change_image(q['path'], base64.b64decode(q['data']), bool(q.get('strip')))}
            elif self.path == '/chu':
                pick = q.get('pick')
                result = {'ok': 'Đã sửa trong ' + change_text(q['old'], q['new'], bool(q.get('en')), pick=None if pick is None else int(pick))}
            elif self.path == '/hoan-tac':
                result = {'ok': undo()}
            else:
                return self.reply(404, {'loi': 'Không có.'})
            self.reply(200, result)
        except Choose as c:
            self.reply(200, {'chon': c.args[0]})
        except Exception as e:  # every failure is shown to the person on the page
            self.reply(400, {'loi': str(e)})


# --- dòng lệnh ---------------------------------------------------------------

def images():
    return sorted(f.relative_to(PUBLIC).as_posix() for f in (PUBLIC / 'img').rglob('*') if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'))


def pick_image(name):
    """The one picture whose path contains `name`."""
    found = [p for p in images() if p == name] or [p for p in images() if name in p]
    if len(found) != 1:
        raise ValueError(f'"{name}" khớp {len(found)} ảnh: ' + ', '.join(found[:8]))
    return found[0]


def newest_download(folder=None, minutes=30):
    folder = folder or Path.home() / 'Downloads'
    fresh = [f for f in folder.glob('*')
             if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp') and time.time() - f.stat().st_mtime < minutes * 60]
    if not fresh:
        raise ValueError(f'Không có ảnh nào tải về trong {minutes} phút gần đây ở {folder}.')
    return max(fresh, key=lambda f: f.stat().st_mtime)


def note(text):
    """Puts one entry at the top of TIENDO.md."""
    f = ROOT / 'TIENDO.md'
    body = read(f)
    nl = '\r\n' if '\r\n' in body else '\n'
    at = body.index('\n## ') + 1
    entry = f'## {time.strftime("%d/%m/%Y")} — sửa nội dung (CHƯA COMMIT){nl}{nl}- {text}{nl}{nl}'
    f.write_bytes((body[:at] + entry + body[at:]).encode('utf-8'))


HELP = """Lệnh:
  ds [lọc...]                 liệt kê ảnh, cỡ, file dùng nó
  anh <đích> <file|moi> [--giu-logo]   thay ảnh ("moi" = ảnh mới nhất trong Downloads)
  xoa <đích> [x0,y0,x1,y1[@dx,dy]]... [--cat trái,trên,phải,dưới]   xóa logo (o: đầu = bầu dục; @ = chép nền cách đó đè lên)
  chu "cũ" "mới" [--en] [--chon N]     sửa chữ
  hoan-tac                    hoàn tác lần sửa gần nhất
  ghi "nội dung"              thêm mục vào TIENDO.md
  --test                      tự kiểm
  (không có gì)               chạy máy chủ cho chế độ sửa trên trình duyệt"""


def command(args):
    flags = {a for a in args if a in ('--giu-logo', '--en')}
    args = [a for a in args if a not in flags]
    chosen = None
    if '--chon' in args:
        i = args.index('--chon')
        chosen = int(args[i + 1]) - 1
        del args[i:i + 2]
    cut = (0, 0, 0, 0)
    if '--cat' in args:
        i = args.index('--cat')
        cut = tuple(map(int, args[i + 1].split(',')))
        del args[i:i + 2]
    name, rest = args[0], args[1:]
    if name == 'ds':
        for path in images():
            line = f'{path}  <- {", ".join(used_in(path)) or "(không thấy ghi thẳng)"}'
            if all(word in line for word in rest):
                with Image.open(PUBLIC / path) as im:
                    print(f'{line}  [{im.width}x{im.height}]')
    elif name == 'anh' and len(rest) == 2:
        path = pick_image(rest[0])
        source = newest_download() if rest[1] == 'moi' else Path(rest[1])
        print(change_image(path, source.read_bytes(), '--giu-logo' not in flags))
        print(f'{path} <- {source.name} | dùng ở: {", ".join(used_in(path)) or "chỗ ghép tên động"}')
        preview = Path(tempfile.gettempdir()) / 'sua-web-xem.jpg'
        with Image.open(PUBLIC / path) as im:
            im.convert('RGB').resize((480, round(480 * im.height / im.width))).save(preview)
        print('Xem thử:', preview)
    elif name == 'xoa' and rest:
        print(rest[0], erase(pick_image(rest[0]), rest[1:], cut))
    elif name == 'chu' and len(rest) == 2:
        try:
            print('Đã sửa trong', change_text(rest[0], rest[1], '--en' in flags, pick=chosen))
        except Choose as c:
            print('Có nhiều chỗ, chạy lại với --chon N:')
            print('\n'.join(f'  {i + 1}. {line}' for i, line in enumerate(c.args[0])))
    elif name == 'hoan-tac':
        print(undo())
    elif name == 'ghi' and len(rest) == 1:
        note(rest[0])
        print('Đã ghi vào TIENDO.md')
    else:
        print(HELP)


# --- tự kiểm -----------------------------------------------------------------

def test():
    global ROOT, BACKUP, PUBLIC
    with tempfile.TemporaryDirectory() as tmp:
        ROOT = Path(tmp)
        BACKUP = ROOT / 'bk'
        (ROOT / 'TIENDO.md').write_bytes('# Tiến độ\r\n\r\n## cũ\r\n'.encode())
        note('mới')
        assert read(ROOT / 'TIENDO.md').index('- mới') < read(ROOT / 'TIENDO.md').index('## cũ')
        try:
            newest_download(ROOT)
            raise AssertionError('no picture there')
        except ValueError:
            pass
        vi, en, ts = ROOT / 'a.html', ROOT / 'a-en.html', ROOT / 'a.ts'
        vi.write_bytes(b'<h1>180K+</h1>\r\n<p>\r\n  Xin chao\r\n  ban &amp; toi\r\n</p><b>Xin chao nhieu</b>')
        en.write_bytes(b'<h1>180K+</h1>')
        ts.write_bytes(b"const x = { title: 'Cu' };")
        files = [vi, en, ts]
        assert change_text('Xin chao ban & toi', 'A <b> {x} @', False, files) == 'a.html'
        assert b'<p>\r\n  A &lt;b&gt; &#123;x&#125; &#64;\r\n</p><b>Xin chao nhieu</b>' in vi.read_bytes()
        assert change_text('180K+', '200K+', True, files) == 'a-en.html' and b'180K+' in vi.read_bytes()
        change_text('Cu', "O'Neil ${x}", False, files)
        assert ts.read_bytes() == b"const x = { title: 'O\\'Neil \\${x}' };"
        assert undo().endswith('a.ts') and ts.read_bytes() == b"const x = { title: 'Cu' };"
        try:
            change_text('Xin', 'y', False, files)
            raise AssertionError('part of a longer text must not match')
        except ValueError:
            pass
        vi.write_bytes(b'<a>Lap</a>\n<b>Lap</b>')
        try:
            change_text('Lap', 'y', False, files)
            raise AssertionError('two places must ask')
        except Choose as c:
            assert len(c.args[0]) == 2 and c.args[0][1].startswith('a.html:2')
        change_text('Lap', 'y', False, files, pick=1)
        assert vi.read_bytes() == b'<a>Lap</a>\n<b>y</b>'
    ROOT = Path(__file__).resolve().parent.parent
    for bad in ('img/../../src/index.html', '../tools/sua-web.py', 'img/khong-co.jpg'):
        try:
            image_file(bad)
            raise AssertionError(bad)
        except ValueError:
            pass
    assert fit(Image.new('RGB', (400, 400)), 2).size == (400, 200)
    assert pick_image('tam-nhin') == 'img/topics/tam-nhin.jpg'
    for vague in ('audience', 'khong-co'):
        try:
            pick_image(vague)
            raise AssertionError(vague)
        except ValueError:
            pass
    with tempfile.TemporaryDirectory() as tmp:  # xoa: a red mark covered by the clean picture 50px to its left
        keep, PUBLIC, ROOT, BACKUP = (PUBLIC, ROOT), Path(tmp), Path(tmp), Path(tmp) / 'bk'
        (PUBLIC / 'img').mkdir()
        dot = Image.new('RGB', (200, 100), 'white')
        dot.paste((255, 0, 0), (100, 40, 120, 60))
        dot.save(PUBLIC / 'img/a.png')
        erase('img/a.png', ['100,40,120,60@-50,0'], (20, 10, 20, 10))
        with Image.open(PUBLIC / 'img/a.png') as out:
            assert out.size == (160, 80) and np.array(out).min() > 250
        PUBLIC, ROOT = keep
    assert strip_frame(Image.new('RGB', (400, 300), 'white'))[1] is False
    framed = sorted((ROOT / 'anh-moi').glob('*.jpg'))
    plain = sorted((ROOT / 'anh-moi/da-cat').glob('*.jpg'))
    found = [f.name[:8] for f in framed if strip_frame(Image.open(f))[1]]
    wrong = [f.name[:8] for f in plain if strip_frame(Image.open(f))[1]]
    print(f'dai chan: nhan ra {len(found)}/{len(framed)} anh goc, nham {len(wrong)}/{len(plain)} anh da cat')
    assert not wrong
    print('OK')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
    if '--test' in sys.argv:
        test()
    elif len(sys.argv) > 1:
        try:
            command(sys.argv[1:])
        except (ValueError, OSError, IndexError) as e:
            sys.exit(f'Lỗi: {e}')
    else:
        print(f'Che do sua dang chay. Mo {SITE}/?sua   (Ctrl+C de dung)')
        ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
