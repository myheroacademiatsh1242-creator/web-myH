# Tiến độ web myH

Mỗi lần làm xong thì thêm một mục mới **lên đầu**. Lần sau chỉ cần đọc mục trên cùng.

---

## 20/12/2026 — xoay trang + VFX 4 nhịp (đã push)

- Khi đồng hồ hiện: trang lấy đà rồi quay 1 vòng theo chiều kim đồng hồ (`SPIN` 1.4s, `theme-spin` trong `theme-toggle.css`), đập quá đà rồi nảy về; thay cho vòng tròn lan. Số trên cùng mặt số là 12.
- `shared/theme-burst.ts` (WebGL toàn màn hình): bụi hút vào, vệt xoay, chớp + vòng sóng + mặt số khổng lồ + bánh răng + tia lửa, sao băng/chòm sao (tối) hoặc tia nắng/bụi (sáng). Nhịp lấy từ lúc trang bắt đầu quay (`sync()`).
- Test 44/44. Chrome máy tính + giả lập điện thoại: khoảng 35–45 khung/giây. Chưa thử điện thoại thật; Safari chỉ thấy hiệu ứng sau khi trang quay xong.

## 20/12/2026 — đồng hồ bỏ túi 3D đã xong (commit + push cùng các mục 19/12)

- Bấm nút: đồng hồ vàng bay từ nút ra giữa màn hình, kim quay tới 12h (tối) / 6h (sáng), theme mới lan từ tâm mặt số, đồng hồ bay về nút. Code `frontend/src/app/shared/theme-watch.ts` (nạp lười lúc rảnh; bỏ qua khi giảm chuyển động / Save-Data / không WebGL).
- Model: `public/models/kim.glb` là kim Tripo đã nén (59 KB); `dong-ho.glb` (396 KB) dựng lại mượt theo số đo model Tripo, bỏ nắp mở. Script dựng ở `thiet-ke/3d-goc/script/build-*.mjs` (chỉ trên máy này).
- Khi đồng hồ hiện thì bỏ dải kính khúc xạ (`dialled` trong `theme-toggle.ts`) cho đỡ giật.
- Test 44/44, build OK; xem lại trên Chrome máy tính + giả lập điện thoại.
- CHƯA thử trên iPhone/Safari thật (bản WebKit giả lập không vẽ lớp sống nên CSS dùng ảnh tĩnh cho WebKit) và điện thoại Android thật. Lúc theme đang lan máy này được khoảng 28 khung/giây.

## 19/12/2026 — đồng hồ bỏ túi 3D cho nút sáng/tối (đã xong, xem mục trên)

- Ý tưởng: bấm nút sáng/tối thì hiện đồng hồ bỏ túi vàng 3D, kim giờ quay tới 0h = tối, 6h = sáng.
- Đã xuất 2 file từ Tripo (tài khoản trả phí của người dùng) về `thiet-ke/3d-goc/` (đã cho vào .gitignore vì 86 MB và 180 MB): `dong-ho-tripo.glb` (4 góc nhìn dính nhau, 2 triệu mặt) và `kim-tripo.glb` (4 cây kim, 5 triệu mặt).
- Đã tách đồng hồ mặt trước (góc trên-trái, x<0, y>0.075) và nén còn 26 nghìn mặt, 460 KB (meshopt + webp 1024): `thiet-ke/3d-goc/dong-ho-nen-460k.glb`. Mặt số bị méo khi giảm mặt → kế hoạch: dựng mặt số navy + vạch vàng + trăng/mặt trời bằng code đặt đè lên. Texture Tripo gần trắng bạc → nhuộm vàng ấm trong code.
- Kim: model có 4 cây (2 cặp lệch theo chiều sâu z). Đang tách theo x và z (`split-kim.mjs`) thì dừng. Nếu kim Tripo xấu thì dựng kim Breguet bằng code.
- Script xử lý model (split.mjs, split-kim.mjs, view.html, shot.cjs) ở `thiet-ke/3d-goc/script/`; cần `npm i @gltf-transform/cli@4 meshoptimizer` trong một thư mục tạm và junction `three` để chạy view.html.
- ĐANG CHỜ NGƯỜI DÙNG CHỌN: kim vẽ bằng code (Claude khuyên) hay dùng kim Tripo.
- Việc tiếp: tách kim → gắn đồng hồ vào nút (hiện dưới nút, kim quay ~0.7s, vòng tròn đổi theme lan từ tâm đồng hồ) → test → commit + push (người dùng đã yêu cầu push).

## 19/12/2026 — chống spam nút sáng/tối (CHƯA commit)

- Người dùng spam nút thì web lag. Giờ mỗi lần đổi xong nút nghỉ 10 giây (`COOLDOWN` trong `shared/theme-toggle.ts`): nút mờ, `aria-disabled`, con trỏ "cấm"; bấm trong lúc nghỉ chỉ hiện bong bóng dưới nút "Vui lòng đợi N giây nữa để đổi chế độ." / "Please wait Ns before switching again." (2,5 giây, `role="status"`), không đổi theme, không chạy hiệu ứng.
- Bong bóng là phần tử gắn thẳng vào `body` (header có lớp chuyển cảnh riêng đè lên). Bấm giữa lúc đang đổi thì bong bóng chờ đổi xong mới hiện, vì lúc đó cả trang được vẽ thành ảnh chụp.
- Test 41/41 (thay test "bấm giữa lúc hậu quang"; thêm test nghỉ 10 giây + bong bóng chờ). Đã spam 15 lần trên Chrome máy tính + giả lập Pixel 7: theme đứng yên, không sót lớp, sau 10 giây đổi lại được.
- Lưu ý cho test Playwright: nút có `aria-disabled="true"` nên Playwright tự chờ; phải bấm `force: true`.

## 19/12/2026 — hiệu ứng đổi sáng/tối làm lại, ghép từ 5 subagent (CHƯA commit)

- 5 subagent làm 5 hướng trong bản sao riêng (`scratchpad/fx/v1..v5`): v1 shader Three.js, v2 CSS+SVG filter, v3 hạt canvas, v4 thế giới của nút trào ra trang, v5 dàn nhịp + độ bền. Chọn: **nền v5** + **lớp hậu quang v4**.
- Từ v5: `shared/theme-wave.ts` (+spec): header/thẻ/chân trang đổi muộn hơn nền vài chục ms, chữ và ảnh đổi khi sóng tới; mép sóng 3 tầng (lõi sáng mảnh, bóng đuôi, hạt phim) + dải kính khúc xạ; bộ dừng khi ẩn tab/chuyển trang/bấm dồn; tự bỏ dải kính nếu máy chậm; điện thoại dùng bản nhẹ.
- Từ v4: `shared/theme-layers.ts`: sang tối = dải hoàng hôn chìm, 3 lớp sao, 2 dải cực quang; sang sáng = 2 quạt tia nắng, sương (đã giảm độ đục), vệt lóa ống kính, quầng ấm. Texture vẽ trong lúc nút đang "nạp".
- Không lấy: mép khói của v1/v2 (quá đậm, lộ), vệt cam-tím của v3.
- Sương giảm tiếp (.16/.12, quầng .6): độ tương phản chữ lúc 600ms từ 86% lên 89% so với lúc xong.
- Texture vẽ sẵn lúc trình duyệt rảnh (`requestIdleCallback`): lần bấm đầu trên điện thoại giả lập chậm 4x từ p95 63ms còn 21ms.
- Máy từng bị chậm (bộ theo dõi khung hình) hoặc điện thoại: hậu quang bản gọn (`fillBloom(..., lean)`: bỏ quạt tia thứ 2 và sương dưới, ít sao, 1 cực quang, 3 vệt lóa).
- Đã thử: Chrome trên card thật (Intel UHD, D3D11) p95 28–35ms; Firefox, WebKit, giả lập iPhone/Pixel: theme đúng, không sót lớp, bấm dồn đổi đúng 1 lần, không lỗi. Firefox/WebKit của Playwright trên Windows vẽ bằng CPU (p95 90–190ms, sẵn 33–42ms khi tắt hết hiệu ứng) nên chưa đại diện cho Safari/Firefox thật.
- Test 40/40, build OK. CHƯA thử trên điện thoại thật.

## 19/12/2026 — nút sáng/tối bằng Three.js (CHƯA commit)

- React Bits không có nút đổi theme nên tự làm: `frontend/src/app/shared/theme-scene.ts` (Three.js, nạp lười) vẽ trong nút 72×36: bầu trời (đêm có 2 dải cực quang), mặt trời (cầu + tia lửa xoay chậm), trăng lưỡi liềm, sao nhấp nháy, đường chân trời cát/biển phía trước. Bấm: mặt trời lặn, trăng mọc (850ms, cùng nhịp với vòng tròn đổi theme); chuột nghiêng camera nhẹ, các lớp trượt lệch nhau.
- Giữ nguyên `theme-toggle.ts` (CHARGE/REVEAL/AFTERGLOW/IDLE, aria, lưu theme). SVG cũ vẫn là dự phòng (không WebGL, giảm chuyển động, jsdom) và vẫn vẽ viền nút. Chỉ vẽ khi có thay đổi/đang `live` (≤5s) nên không tốn GPU lúc rảnh.
- Test 36/36, build OK; chưa kiểm trên GPU/điện thoại thật.

## 19/12/2026 — spotlight toàn trang (CHƯA commit)

- Spotlight: bản đầu (vầng vàng trong thẻ) bị chê gradient "AI slop"; thử kính soi viền+chấm thì chê lộ liễu; người dùng chốt: dựa trên spotlight ban đầu. Bản hiện tại: vầng sáng vàng ấm rất nhạt (alpha .11 → .045 → 0, bán kính 560px) theo chuột trên mọi thẻ/khối nội dung (danh sách `SPOT` trong `shared/effects.ts`; CSS `html [data-spot]` trong `styles.css`; `--spot-a` do GSAP làm mờ vào/ra). Không còn dải gloss và kính soi.

## 19/12/2026 — hiệu ứng kiểu React Bits, đợt 1 + 2 + 3 (đã push)

- `shared/effects.ts` (GSAP, viết lại cho Angular, không chép code React Bits): tiêu đề h1/h2 hiện từng từ từ vệt mờ (SplitText); đoạn dài ở Giới thiệu rõ dần từng từ khi cuộn (ScrollTrigger); thẻ có vệt sáng theo chuột + gloss quét qua (CSS `[data-spot]` trong `styles.css`); nút hút nhẹ theo chuột, tia lửa vàng khi bấm; ánh bóng chạy qua chữ vàng ở hero (`home.css`).
- Bỏ qua tiêu đề ở trang chi tiết/chủ đề/đối tượng vì Angular ghi đè chữ tại chỗ. Chỉ chạy khi không bật giảm chuyển động; hiệu ứng chuột chỉ cho máy có chuột.
- Đợt 2: tin Trang chủ lật 3D từ sau ra + chồng thẻ (`h-slide`); quy trình 3 bước chia bài từ giữa ra (`data-3d="deal"`); số liệu vòng quay cuốn từng chữ số (`orbit.ts` `chars()`, `.reel`); ảnh đối tượng ở Giải pháp xám, rê chuột thì lên màu (`pages.css`).
- Đợt 3: `shared/aurora.ts` nền cực quang WebGL cho `.pg-sec.night` (lấy màu nền của khối nên đúng cả sáng/tối); `pixelWipe` trong `effects.ts` thay hiệu ứng mờ khi đổi trang (gọi từ `app.config.ts`, CSS `html.fx`).
- Chưa thử trên GPU/điện thoại thật.

## 19/12/2026 — 3D mức 2 (đã push)

- Đã push mức 1 (`7748cdd`: Lenis, GSAP, Three.js, hero, orbit, banner, trụ cột, vòng logo). Mức 2 thêm bằng CSS cuộn trong `styles.css`: quy trình 4 bước Giải pháp bay vào lần lượt (`data-3d="path"`), 4 con số + giá trị cốt lõi ở Giới thiệu và 3 thẻ số liệu ở Lĩnh vực "đứng dậy" (`data-3d="rise"`), sóng chân trang nằm xuống rồi dựng lên.
- Chỉ chạy trên màn rộng (>760px), chưa tắt khi giảm chuyển động thì giữ như cũ. Chưa thử trên máy GPU thật.

## 19/12/2026 — 3D: cuộn mượt, thẻ nghiêng, cảnh Three.js đầu trang chủ (CHƯA commit)

- Làm tiếp theo kế hoạch mức 1: (1) banner các trang con: ảnh nghiêng theo chuột + huy hiệu nổi, banner nghiêng lùi khi cuộn (`styles.css`); (2) `orbit-scene.ts`: vòng số liệu trang chủ thành các lớp 3D bằng Three.js, chỉ tạo khi gần màn hình; (3) 4 trụ cột Lĩnh vực xoay phẳng khi cuộn (`data-3d="arc"`, `pages.css`); (4) vòng logo đối tác 3D ở trang chủ (`.h-brands`, CSS, 14 thẻ) — logo chỉ có ở trang chủ nên làm ở đó. Mức 2 làm ở lượt sau (xem mục trên cùng).

- Cài `lenis`, `gsap`, `three`, `@types/three`, `@playwright/test` (frontend). `shared/motion.ts`: Lenis cuộn mượt toàn web + thẻ nghiêng 3D theo chuột (chỉ chuột, tắt khi giảm chuyển động).
- `features/home/hero-scene.ts`: cảnh WebGL thay bức tường 8 ảnh đầu trang chủ (VI + EN), cùng ảnh/logo/chữ cũ, bay vào lưới theo thanh cuộn, camera nghiêng theo chuột. Không có WebGL/giảm chuyển động thì giữ bức tường CSS cũ (`.stage.gl` ẩn `.wall`).
- Three.js tải riêng khi vào trang chủ (~156 KB gzip). Test 36/36, build OK. Chưa thử trên GPU thật, chỉ SwiftShader.

## 14/12/2026 — canh form liên hệ (commit `74ef9dc`)

- `GET /api/contact/health`: đọc thử bảng `contacts` trên Supabase (không ghi). Web thật trả `{"ok":true,"store":"supabase"}`.
- `.github/workflows/ci.yml`: mỗi push chạy test backend + frontend; 8h sáng mỗi ngày gọi health trên myh-corporation.vercel.app, hỏng thì GitHub gửi email. Lần đọc hằng ngày cũng giữ Supabase miễn phí khỏi bị tạm dừng.
- Lưu ý: GitHub tự tắt lịch chạy hằng ngày nếu repo 60 ngày không có commit — khi đó bật lại ở tab Actions.

## 05/12/2026 — hoàn thiện bản điện thoại

- Hai Sonnet rà 20+ trang ở 390/360px (báo cáo trong scratchpad, không lưu repo): không trang nào cuộn ngang. Đã sửa: chân trang tràn bản đồ; cụm nút nổi trên điện thoại gộp vào 1 nút cam bấm mới bung Zalo/Messenger/Gọi; Liên hệ (huy hiệu, thẻ địa chỉ, ô nội dung 120px); chỉ số 3 cột Dự án/Giải pháp; dấu ● trang Lĩnh vực; thẻ dự án nhỏ ở trang chủ ẩn mô tả; ảnh "Dự án khác" không cắt dải; link Quay lại/Đọc tiếp dễ bấm; "Details →" không gãy dòng.
- Cụm nút nổi: sửa lệch giữa ở màn hẹp (quy tắc `nav` chung), nút lên đầu trang hiện đúng sau khi tải lại.
- Chân trang màn rộng (>1440px): sóng trái tách SVG riêng `.waves-left`, luôn chạy tới mép khung.
- Chờ quyết: hiệu ứng cuộn dài trang chủ trên điện thoại (`.h-cine` 330vh, vòng số liệu 300vh) — rút ngắn/tắt không? Nút header (ba gạch 32px, EN/VI, sáng/tối) hơi nhỏ nhưng hết chỗ ở 360px.

## 05/12/2026 — 7 trang chi tiết dự án ở Trang chủ (đã commit `2e138fe` và push cùng `d23ffe1`)

- Lưới "Dự án của chúng tôi" (VI + EN) nay có 7 thẻ, thêm "Kết nối và hợp tác"; mỗi thẻ là ảnh sạch + chữ HTML, bấm mở `/du-an/<slug>` (và `/en/du-an/<slug>`). Nút "Quay lại danh sách dự án" về `/#du-an`.
- Dữ liệu chung ở `features/detail/projects.ts` (chữ VI chép nguyên từ Figma, đã đối chiếu; EN do Gemini dịch, Figma không có EN). Trang: `project-detail.html`, CSS `.pd-*` trong `pages.css`, đã chạy lại `gen-dark.py`.
- Ảnh `img/home/project-1..7.jpg` là ảnh Figma đã cắt logo/dải HUNGHAU (mất ~10% phía trên); ảnh cũ có chữ in sẵn lưu ở `sao-luu/anh-du-an-cu/`. Báo cáo Figma: `sao-luu/figma-du-an/BAOCAO.md`.
- Thẻ 7 có nhãn "Hoạt động myH", không thuộc nút lọc nào nên chỉ hiện ở "Tất cả".
- Test 36/36, build OK. Cách làm: Sonnet đọc Figma, Gemini (agy) viết trang trên bản sao, Haiku soát chữ, Opus soát và ghép.
- Trang Dự án, 9 thẻ đối tác (VI + EN): nút "Chi tiết →" mở link của đối tác ở tab mới (trường `url` trong `basePartners`), bỏ hộp thoại cũ. Chữ thẻ viết lại theo đúng nội dung trang được link: bỏ hết số liệu tự đặt (300+, $100,000, 30%, 2+2…) và câu "hợp tác ngay tại MYH"; NIC nay "trực thuộc Bộ Tài chính". Ghi chép đối chiếu: không lưu trong repo (bản nháp ở scratchpad).
- Cảnh báo: vnic.nic.gov.vn có các mục "Về NIC" trỏ sang tên miền lạ (nghi bị chèn link). Web chỉ link trang chủ của NIC.
- Cụm nút nổi góc phải mọi trang (`app.html`, CSS `.fab` trong `styles.css`): lên đầu trang (chỉ hiện khi đã cuộn quá 600px), Zalo `zalo.me/pc` (người dùng chọn, tạm thời), Messenger `m.me/myh.vn` (suy từ trang Facebook, chưa xác nhận), gọi `0703909333`.
- Chờ quyết: chữ thẻ MSFT/ADBE/NIC vẫn nhỏ hơn (quy tắc cũ trong `pages.css`, chỉnh theo độ dài chữ cũ) — cho đều không?

## 05/12/2026 — BÀN GIAO sang phiên mới (mục cũ, việc dự án ở trên đã làm)

**Đang làm: dự án ở Trang chủ ("Dự án của chúng tôi")**
Yêu cầu: sửa lưới thẻ theo Figma; 7 thẻ bấm mở trang chi tiết riêng; dùng thêm subagent và Gemini (CLI `agy`) hỗ trợ. **Chưa sửa code nào.**

Kế hoạch đã trình người dùng:
1. Lấy chữ, ảnh, bố cục lưới và 7 khung chi tiết từ Figma (subagent chạy dở, CHƯA trả báo cáo).
2. Gemini viết dữ liệu + trang chi tiết VI/EN (một mẫu chung, theo `features/detail`): `agy -p` trên bản sao `frontend/src`, `--mode accept-edits --sandbox --add-dir`, dặn không chạy lệnh shell. Figma không có EN thì Gemini dịch.
3. Sửa lưới `home.html` / `home.ts` / `home-en.ts`: thẻ thứ 7 "Hoạt động myH — Kết nối và hợp tác", ảnh sạch + chữ HTML thay chữ in trên ảnh, thẻ bấm được.
4. Claude soát, sửa `home.spec.ts` (đang đếm 6 ảnh), test, build, chụp kiểm tra.
5. Người dùng xem rồi mới commit.

Khung Figma (file `wrej28ee8hI2kRIQY4zbX4`; Trang chủ `203-8370`), "Chi tiết · …":
`1270-5597` Chuyển đổi số và ứng dụng AI · `1270-5620` Hệ thống camera an ninh · `1270-5643` Ngày hội sinh viên VHU · `1270-5666` Giải pháp văn phòng số · `1270-5689` Nền tảng thương mại điện tử · `1270-5712` Giải pháp giải trí số · `1291-5783` Kết nối và hợp tác.
Ảnh chụp dở dang: `sao-luu/figma-du-an/` (chưa soát). Ảnh `img/home/project-2..6.jpg` hiện có chữ in sẵn, chưa dùng lại làm ảnh sạch được.
Rà Figma theo tên khung: ngoài 7 trang này chỉ còn 3 màn Đăng nhập (`203-10583/10805/10837`) và khung điện thoại là chưa dựng.

**Trạng thái web**
- Web thật: https://myh-corporation.vercel.app — CHƯA PUSH commit `d23ffe1` nên còn bản cũ.
- Chưa commit: tiêu đề tab đổi thành "myH Corporation" (`app.routes.ts`, `index.html`), TIENDO.md.
- Máy chủ localhost:4200 và link cloudflared bật trong phiên cũ, có thể đã tắt. Chạy lại: `cd frontend && npx ng serve`; `cloudflared tunnel --url http://localhost:4200 --http-host-header localhost:4200` (địa chỉ mới mỗi lần).

**Chờ người dùng quyết**
- Push lên Vercel chưa?
- Đăng nhập: làm thật (cần tài khoản), chỉ giao diện, hay bỏ?
- Đổi hết "MYH Academy" thành "myH Corporation" không (logo cần file mới)?
- Gỡ địa chỉ `myh-academy.vercel.app` không?
- Việc cũ còn dở: xem mục "04/12/2026 — BÀN GIAO" bên dưới (link TikTok/YouTube, chữ trang Lab AI, khóa Supabase…).

## 05/12/2026 — địa chỉ web mới

- Web thật: https://myh-corporation.vercel.app (dự án Vercel `frontend`); myh-academy.vercel.app và frontend-kohl-gamma-31.vercel.app vẫn mở được. Domain backend giữ nguyên.
- Commit `d23ffe1` CHƯA PUSH, web thật còn bản cũ.

## 04/12/2026 — bỏ nền xanh đậm ở giao diện sáng

- Trang chủ (3 thẻ quy trình, Đánh giá hiện trạng, Gia nhập MYH), Lĩnh vực, Giải pháp, Dự án và các trang chủ đề: khối nền xanh đậm đổi sang nền sáng. Quy tắc nằm trong frontend/src/light.css (chỉ áp giao diện sáng, gen-dark.py không đọc nên giao diện tối giữ nguyên).
- Dải logo đối tác dùng img/home/partners.webp (đã tách nền xanh); partners.jpg cũ không còn dùng.
- Còn giữ màu: banner đầu các trang, đầu trang Lab AI, khung ảnh "hoạt động mới nhất", chân trang.

## 04/12/2026 — gỡ chế độ sửa

- Đã xoá hẳn chế độ sửa theo yêu cầu: sua-web.bat, tools/sua-web.py, tools/sua-web.js và đoạn script cuối index.html. Các mục cũ nhắc tới chúng không còn dùng được. Bản sao lưu ảnh trong sao-luu/ vẫn giữ.

## 04/12/2026 — sửa nội dung

- Bỏ hộp thoại 'Chưa chạy công cụ sửa' ở localhost: chưa chạy sua-web.bat thì trang im lặng, chế độ sửa vẫn dùng như cũ.

## 04/12/2026 — sửa nội dung

- Trang Dự án: thẻ Phòng Lab AI ở giao diện sáng đổi từ nền xanh đậm sang nền trắng (cả bản tiếng Anh); đã chạy lại tools/gen-dark.py, giao diện tối nay dùng màu thẻ tối chung.

## 04/12/2026 — BÀN GIAO sang phiên mới (đọc mục này trước)

**Trạng thái:** toàn bộ việc ngày 04/12 đã commit và push (`623038e`), Vercel build thành công. Các mục dưới ghi "CHƯA COMMIT" là chữ cũ, thực ra đã lên web. Chỉ còn mục ghi chú này chưa commit. Test 34/34. Chưa mở web thật trên trình duyệt để soát từng trang.

**Máy chủ trên máy đã tắt hết:** web `cd frontend && npx ng serve`; chế độ sửa `sua-web.bat`; link tạm cloudflared chạy lại khi cần.

**Chờ người dùng quyết**
- Link kênh TikTok và YouTube của myH (chân trang đang trỏ trang chủ chung).
- Trang Lab AI (`/du-an/phong-lab-ai`) chép nguyên chữ Figma: "Chưa tìm thấy nguồn công khai xác nhận…", "trong bản thiết kế" — giữ, sửa hay bỏ? Thẻ ngoài lại ghi số như thật.
- Chữ thẻ thứ 3 (Giải pháp, quy trình) và thẻ 01 (Môi trường) nhỏ hơn thẻ bên cạnh do theo Figma — có cho đều không?
- Ảnh có thể lệch chữ: Đội ngũ (ảnh lớp toàn sinh viên), "Không gian sáng tạo" (bàn trưng bày basalte), thẻ "Đại học – Cao đẳng" (ảnh trường Trung cấp), ảnh Chất lượng ghi Đại học Văn Hiến.
- Chữ chú thích cũ chưa khớp ảnh mới: khối chữ ở ảnh đầu trang Dự án, thẻ Lab AI, dòng "Nội dung đề xuất · Ảnh minh họa" ở các trang chủ đề.
- Trang "Kết nối doanh nghiệp" và ảnh bài "Kết nối tri thức": có thay ảnh không?
- Khung Mobile trên Figma (chờ từ 30/11).

**Chưa làm**
- Hiệu ứng rê chuột nút Trang chủ (`.h-button`, `.h-all`, `.h-more`, `.h-actions a`).
- Nút "Tải Brochure PDF" và "Tìm hiểu thêm" ở Trang chủ chưa dẫn đi đâu.
- Xóa dòng "TEST Claude" trong Supabase và kiểm tra `ip_hash`; chữ sứ mệnh / giá trị cốt lõi đang lệch nhau.
- Chưa xem trên trình duyệt: bản tiếng Anh, giao diện tối, điện thoại cho các thay đổi cuối ngày.
- `features/home/home.css.orig` là file thừa, đừng commit.

---

## 04/12/2026 — sửa nội dung

- Nút Tìm hiểu thêm ở dự án Phòng Lab AI (trang Dự án) nay mở trang chi tiết /du-an/phong-lab-ai (và /en/...), làm theo khung Figma MYH-AILab · Chi tiết dự án; ảnh dùng chung với thẻ (lab.jpg).

## 04/12/2026 — sửa nội dung

- Chân trang: gắn link Facebook, TikTok, YouTube, LinkedIn (mở tab mới). TikTok và YouTube mới là trang chủ chung, chờ link kênh myH.

## 04/12/2026 — sửa nội dung

- Trang Môi trường: thay 3 ảnh thẻ (phòng máy, thư viện, bàn trưng bày) bằng ảnh thật đặt rời dưới khung Figma; ảnh trưng bày đã bỏ logo myH và dải HUNGHAU.

## 04/12/2026 — sửa nội dung

- Trang Đội ngũ và Môi trường: thay ảnh chính bằng ảnh thật đặt rời trên khung Figma (Môi trường dùng file mới img/topics/moi-truong.jpg). Trang chủ: 4 ô điểm nổi bật thành thẻ nổi, có dòng Xem chi tiết →, rê chuột nhấc lên (VI + EN).

## 04/12/2026 — sửa nội dung

- Trang Giải pháp: 4 thẻ quy trình bị chìm vì trùng màu nền khối — đổi sang nền trắng, bóng nhẹ (cả chế độ tối, đã chạy gen-dark.py).

## 04/12/2026 — sửa nội dung

- Trang Chất lượng hàng đầu: thay ảnh bằng ảnh trao chứng nhận kiểm định trong Figma (đã bỏ logo myH và viền bo góc), sửa alt hai ngôn ngữ.

## 04/12/2026 — sửa nội dung

- Trang Bài viết và sự kiện: cắt logo, watermark, dải HUNGHAU và khung viền khỏi 7 ảnh thẻ (news-2..8) và 8 ảnh trang chi tiết (story-1..8); bản gốc ở sao-luu/anh-truoc-cat-logo/. Lệnh xoa của tools/sua-web.py nay chép được nền đè lên logo (@dx,dy) và cắt 4 mép (--cat).

## 04/12/2026 — sửa nội dung

- Trang Dự án: ảnh khối đào tạo theo đơn đặt hàng (`img/pages/wil.jpg`, VI + EN) thay ảnh AI bằng ảnh thật 3 người bên laptop (bản gốc trong `anh-moi/da-cat/`).

## 04/12/2026 — sửa nội dung

- Trang Tầm nhìn dùng ảnh chụp từ trên cao đội hình chữ myH (`img/topics/tam-nhin.jpg`). Công cụ `tools/sua-web.py` có thêm lệnh dòng: `ds`, `anh`, `chu`, `hoan-tac`, `ghi` (xem `python tools/sua-web.py help`).

## 04/12/2026 — ảnh khối "Kết nối hợp tác"

- Trang chủ và `/hop-tac` (VI + EN) dùng `img/home/ket-noi-hop-tac.jpg` (nhóm sinh viên, ảnh rời Figma). `campus.jpg` giữ cho trang Môi trường. Đã hỏi: trang "Kết nối doanh nghiệp" có đổi theo không (chưa trả lời).

## 04/12/2026 — trang chi tiết dự án dùng chung ảnh với thẻ

- `features/detail/cases.ts` lấy `image` từ thẻ ở trang Lĩnh vực (`program-5/1/4.jpg`), thay một chỗ là đổi cả hai. Ảnh `case-*.jpg` cũ chuyển vào `sao-luu/anh-case-cu/`. (Các ghi chú trước nói trang chi tiết còn ảnh cũ: hết đúng.)

## 04/12/2026 — ảnh thẻ Song bằng trang Lĩnh vực

- `img/home/program-4.jpg` = ảnh nhóm sinh viên trong thư viện (ảnh rời trong Figma), 934×503. Cả 3 thẻ dự án đã là ảnh thật; 3 trang chi tiết vẫn dùng `case-*.jpg` cũ.

## 04/12/2026 — chế độ sửa web trên trình duyệt

- Mở `sua-web.bat` (hoặc `python tools/sua-web.py` + `http://localhost:4200/?sua`; tắt `?sua=0`); hoặc bấm Y 4 lần liền để hiện / ẩn. Bấm chữ để sửa; bấm ảnh / kéo thả / Ctrl+V để thay (tự cắt khung, cắt dải HUNGHAU và logo); nút Hoàn tác. Bản cũ lưu ở `sao-luu/sua-web/`.
- File: `tools/sua-web.py`, `tools/sua-web.js`, một đoạn script cuối `frontend/src/index.html` (chỉ chạy khi hostname là localhost). Tự kiểm: `python tools/sua-web.py --test`.
- Không sửa được: chữ ghép từ biến (MODULE 01, lời nhận xét trong ngoặc kép), ảnh nền CSS, thêm/bớt khối. Khoảng 8/10 đoạn chữ sửa thẳng, phần lặp nhiều chỗ thì hỏi chỗ nào.

## 04/12/2026 — ảnh thẻ Smart Campus trang Lĩnh vực

- `img/home/program-1.jpg` = ảnh phòng máy tính (ảnh rời trong Figma), 825×444. Trang chi tiết `linh-vuc/smart-campus` vẫn dùng `case-smart-campus.jpg` cũ.

## 04/12/2026 — ảnh thẻ AI-Vision trang Lĩnh vực

- `img/home/program-5.jpg` = ảnh đeo kính VR (ảnh rời trong Figma), đã xóa logo myH và dải HungHau. Trang chi tiết `linh-vuc/ai-vision` vẫn dùng `case-ai-vision.jpg` cũ: chưa hỏi.

## 04/12/2026 — 3 ảnh "Đối tượng áp dụng" trang Giải pháp

- `audience-1` = Trường Trung cấp Vạn Tường (theo người dùng; ảnh rời `image 117` trong Figma, đã xóa nút ✕ và logo góc). `audience-2`, `audience-3` = ảnh theo Figma (subagent chụp: sân khấu kỷ niệm, khu xem thiết bị). Đều là bản chụp màn hình. Test 34/34.
- Như vậy mục "ảnh thẻ đối tượng 2 và 3" ở phần rà Figma đã xong.

## 04/12/2026 — ảnh thẻ Phòng Lab AI trang Dự án

- `img/pages/lab.jpg` = ảnh bắt tay trong phòng học thông minh (ảnh rời mới trong Figma, cạnh khung Dự án), đã cắt logo và dải HungHau. Bản chụp 748×596, có file gốc thì thay.

## 04/12/2026 — rà toàn bộ Figma

- Khung trên Page 1 đã dựng đủ, trừ đăng nhập/đăng ký (đã bỏ theo quyết định) và nội dung khung Mobile (chờ quyết định từ 30/11). 2 trang Wireframe chỉ là phác thảo.
- Sửa lỗi do mình: thay `field-hero.jpg` làm đổi luôn ảnh trang Tầm nhìn; nay Tầm nhìn dùng `img/topics/tam-nhin.jpg` (ảnh cũ).
- Còn thiếu, chờ người dùng bảo làm: ảnh mới trong Figma ở thẻ đối tượng 2 và 3 (Giải pháp) và đầu trang Chất lượng hàng đầu; hover cho nút Trang chủ (`.h-button`, `.h-all`, `.h-more`, `.h-actions a`); 6 ảnh rời chưa dùng.

## 04/12/2026 — số ở đầu trang Giải pháp đếm tăng dần

- Gắn `appCount` (như trang Dự án) cho 99.4% / 180K+ / 65+, cả VI và EN. Test 34/34.

## 04/12/2026 (chiều, sau) — 14 khung mới trên Figma (xong, CHƯA COMMIT)

- Trang mới (VI + EN): `giai-phap/{vien-truong,to-chuc,doanh-nghiep}` (`features/audience`, **Gemini viết**, Claude soát), `su-kien/:slug` 8 bài và `linh-vuc/:slug` 3 dự án (`features/detail`). Mẫu "Tin nổi bật" = cột bên phải, rê chuột nền vàng nhạt.
- Lối vào: thẻ đối tượng ở Giải pháp, tiêu đề thẻ trang Sự kiện, link thẻ trang Tin tức, "Xem chi tiết" ở Lĩnh vực (thay hộp thoại cũ; đoạn đầy đủ của thẻ hiện dưới ảnh trang dự án).
- Ảnh `img/pages/story-*.jpg`, `case-*.jpg` cắt từ Figma chụp qua link prototype (đợi 26s mỗi khung). Chữ tiếng Anh do tự dịch (Figma chưa có).
- Gọi Gemini: chép `frontend/src` ra thư mục tạm, `agy -p ... --mode accept-edits --sandbox --add-dir`, dặn không chạy lệnh shell; chạy được tốt.
- Test 34/34, build thành công; xem Chrome, giao diện tối, khổ 360px không tràn ngang. Chưa push.
- Sau đó: ảnh đầu trang Giới thiệu phóng 1,15 (chỉ màn rộng, `about.css`); ảnh đầu trang Lĩnh vực thay bằng ảnh phỏng vấn thật `anh-moi/da-cat/76509a1c…` (ảnh đúng y khung Figma không có trên máy).
- Cập nhật: đã tìm thấy ảnh đúng trong Figma (ảnh rời trên trang thiết kế, `1126:5573`) và thay vào `field-hero.jpg`; `projects-hero.jpg` = gian hàng TV360 (`1125:5571`). Cả hai đã cắt logo và viền. Figma còn thêm ảnh rời mới (`1187:5579-5581`, `914248377…`) chưa được giao dùng vào đâu.

---

## 04/12/2026 (chiều) — số 01–03, dải logo

- Trang chủ khu quy trình: số 01–03 trả lại vàng `#fbb11c` (bản sửa theo Impeccable là báo nhầm, làm số chìm vào ô xanh đậm).
- Người dùng muốn 2 dải logo (hãng công nghệ, trường đối tác) chạy lại như cũ: đã khôi phục từ `sao-luu/truoc-sua-gu/`, rê chuột thì dừng. Chấp nhận chưa đạt hẳn WCAG 2.2.2; đừng đổi lại theo Impeccable.
- Vercel `frontend` từng 404 toàn trang: đã sửa bằng `outputDirectory` trong `vercel.json` (`34c74bf`). Sau mỗi lần triển khai nhớ mở thử trang chủ.
- Test 29/29, build thành công. Chưa push.

---

## 04/12/2026 (trưa) — chữ slide hero EN, nút Liên hệ, màn chờ; ĐÃ PUSH `8f5c4fd`

**Đã xong**
- Toàn bộ việc trước đó đã commit + push (`8f5c4fd`). Vercel tự triển khai; form liên hệ trên Vercel **sẽ báo lỗi** cho tới khi làm xong T1.
- Slide hero EN (người dùng chọn cách 3, không gửi ảnh đi đâu): `img/home/slide-{1,2,4}-en.jpg` là ảnh gốc đã xóa chữ (OpenCV inpaint cho slide 1, 4; nội suy mép khung cho slide 2), chữ Anh đặt bằng HTML `.h-cap` trong `home-en.html`, CSS ở `home.css` (đơn vị `cqw`, màu viết `rgb()` để `gen-dark.py` bỏ qua). Script tạo ảnh để ở thư mục tạm, không giữ. Logo nhỏ trong ảnh và chữ Việt trên bộ nhận diện ở slide 2 vẫn giữ.
- Nút "Liên hệ ngay": sáng 2 lượt (4s) rồi dừng (WCAG 2.2.2).
- Màn chờ: `src` của slogan đặt bằng script nên bản EN không tải `slogan.png` nữa (đã đo trên Chrome).
- T2 người dùng chốt: **giữ** "Lục Giác", **giữ** các số đối tác (khác loại), **giữ** ngày 30/10/2026. Đoạn cụt trang Lĩnh vực: đã viết nốt câu, thẻ hiện 3 dòng, đọc đủ ở hộp thoại "Xem chi tiết". Chưa commit phần này.

**T1 xong (chiều 04/12)**: biến `SUPABASE_URL`, `SUPABASE_SECRET_KEY` đã đặt ở Vercel `backend` (Production + Development), đã redeploy. `frontend/vercel.json` chuyển `/api/*` → `backend-zeta-one-63.vercel.app`. Gửi thử qua `frontend-kohl-gamma-31.vercel.app/api/contact` → 201, bảng `contacts` có dòng "TEST Claude" (xóa được). Supabase project `dqvlexxrafwvnkddovdr` (tổ chức myheroacademiatsh1242-creator). Một secret key đã bị dán vào chat: nên tạo khóa mới.

**Còn lại**
- T1: gửi thử từ 2 mạng khác nhau, so `ip_hash`.
- T2: Sứ mệnh, Giá trị cốt lõi khác nhau giữa Giới thiệu và trang con: chưa hỏi.
- `frontend/src/app/features/home/home.css.orig` là bản sao cũ, chưa commit, xóa được.

---

## 04/12/2026 (sáng) — logo tiếng Anh; ĐANG DỞ (đã xử lý ở mục trên): chữ trong slide hero

**Đã xong**
- Logo bản EN, slogan "Technology education - Guiding the future" (chữ Montserrat 600, màu `#1f4397`, căn phải như slogan Việt; biểu tượng và chữ myH giữ nguyên lớp gốc): `public/img/logo-en.png`, `public/img/logo-footer-en.png`, `public/img/splash/slogan-en.png`. Tạo bằng Chrome ẩn + PIL, nguồn HTML ở thư mục tạm (không giữ).
- Gắn vào: `app.html` (logo header và chân trang đổi theo `en()`), `home-en.html` (logo phần mở đầu và logo trong hình vẽ), `index.html` (script đổi slogan màn chờ khi đường dẫn bắt đầu bằng `/en`). Đã xem trên Chrome ở `/en`. Test 29/29, build thành công.
- Sửa thêm nút theme: hiệu ứng nở hiện ngay lúc đổi theme (trước đó trễ khoảng 1,2s). Đo trên Chrome: theme đổi và hiệu ứng nở xuất hiện cùng lúc ở 350ms, xong ở khoảng 2,03s.
- Dev server 4200 đã được khởi động lại (bản cũ không đọc `theme-toggle.css` mới thêm vào `angular.json`). Đổi `angular.json` thì phải chạy lại `ng serve`.

**Đang dở — người dùng phải chọn trước khi làm tiếp**
Slide hero 1, 2, 4 (`public/img/home/slide-*.jpg`, 1920×947) có chữ Việt in sẵn; slide 3 đã là tiếng Anh. Định làm bản `slide-N-en.jpg` bằng Nano Banana Pro trong AI Studio (chỉ thay chữ, giữ bố cục), rồi cho `home-en` dùng ảnh EN. Chữ dự kiến:
- 1: Together with myH / expanding potential / spreading value
- 2: A NEW LOOK, A NEW AMBITION; dòng mô tả "Renewing our brand, strengthening our identity, looking toward the future of technology education."; Modern / Refined / Dynamic; "Technology education - Guiding the future"
- 4: 2027 / PIONEERING STEADILY / AIMING HIGHER

Vướng: tải ảnh lên AI Studio phải đồng ý điều khoản (ảnh tải lên có thể được Google dùng). Claude đã bấm Hủy, **chưa gửi ảnh nào**. Đã hỏi người dùng 3 cách: (1) cho Claude bấm đồng ý, (2) người dùng tự bấm đồng ý rồi báo, (3) không gửi ảnh, phủ chữ Anh lên ảnh như `.baked` ở thẻ dự án. **Chưa có câu trả lời.**

**Ghi nhận, chưa làm**
- Ảnh tường mở đầu `img/wall/bo-nhiem.jpg` là ảnh sự kiện thật có phông chữ Việt: giữ nguyên.
- Ảnh tin 4, 5, 7, 8 và ảnh dự án vẫn có chữ Việt in sẵn.
- Màn chờ EN tải thừa `slogan.png` (khoảng 9 KB) trước khi đổi sang bản tiếng Anh.
- Nút "Liên hệ ngay" (`.cta::before`) nhấp nháy vô hạn, cũng vướng WCAG 2.2.2.
- Toàn bộ phần sau commit `039e9e7` vẫn chưa commit, chưa push. Phần Supabase / Vercel (T1) vẫn chờ người dùng như mục 03/12.

---

## 04/12/2026 — nút theme "Đường chân trời" (đã làm, CHƯA COMMIT)

Concept 2 do Nano Banana Pro vẽ, ảnh mẫu `thiet-ke/theme-toggle-horizon-concept.jpg` (đã cho vào `.gitignore`). Brief: `thiet-ke/chuyen-theme-brief.md`.
- Toàn bộ logic nằm trong `shared/theme-toggle.ts` (+ `.html` SVG, `.spec.ts` 9 test). `setTheme(đích)` là chỗ duy nhất đổi theme; bấm dồn bị bỏ qua (`aria-disabled`); có hạn chót để không kẹt khóa. Chuỗi hiệu ứng: tích 350ms → đổi theme, cùng lúc đó hiệu ứng nở (cực quang / tia nắng + 12 hạt, 1,6s) xuất hiện và lan theo vòng tròn 850ms (View Transition, mặt nạ mép mềm + vòng sáng). Xong sau khoảng 2s. Không có View Transition thì dùng lớp phủ. Reduced motion thì đổi ngay.
- Chuyển động tự chạy tối đa 5 giây (WCAG 2.2.2), chạy lại khi hover / focus / đổi theme.
- CSS ở `src/theme-toggle.css` (khai trong `angular.json`, **không** đi qua `gen-dark.py`). Luật `.theme` cũ đã xóa khỏi `styles.css`, đã chạy lại `gen-dark.py`.
- `index.html` đặt class `dark` trước khi vẽ; màn chờ có bản tối (trước đây luôn sáng nên bị chớp).
- Đã kiểm: 29/29 test, build; Chrome: bấm dồn, Enter/Space, không có View Transition, tải lại, khổ 340/360/390. Chưa kiểm Firefox, Safari, điện thoại thật, và chưa xem reduced motion trên trình duyệt (chỉ test đơn vị).
- Sao lưu trước khi sửa: `sao-luu/truoc-nut-chan-troi/`.

---

## 03/12/2026 (đêm, cuối) — nút sáng / tối mới

Người dùng chọn phương án **A "Nhật thực"** (72×36, thuần CSS: viên tròn hổ phách, sang tối bị che thành trăng). Sửa `app.html` và `styles.css`, chạy lại `gen-dark.py`. Bảng 3 phương án: `thiet-ke/nut-sang-toi.html` và `.png`. `img/sun.png`, `img/moon.png` **không còn dùng** (xóa được, khi đó khỏi cần ghi nguồn Flaticon — việc T4). **Chưa commit.** Test 20/20, build thành công.

---

## 03/12/2026 (đêm, sau nữa) — ảnh đầu trang Giới thiệu

Chữ Việt in trong `img/about/hero.jpg` làm bản EN hiện tiếng Việt: đã **xóa chữ khỏi ảnh** (và dải mờ sau chữ), đặt tiêu đề bằng HTML ở cả `about.html` và `about-en.html`. Ảnh cũ: `sao-luu/truoc-sua-hero/`. Còn vệt mờ nhẹ ở chỗ chữ cũ (lớp phủ tối che gần hết); có ảnh gốc không chữ thì thay. Nới nút VI / EN trên điện thoại nhỏ. **Chưa commit.** Còn chữ Việt in trong ảnh: slide Trang chủ 1, 2, 4 và ảnh tin 4, 5, 7, 8.

---

## 03/12/2026 (đêm, sau) — người dùng chốt sửa luôn các mục "gu"

**Chưa commit.** Bản trước đợt này: `sao-luu/truoc-sua-gu/src/`. Web giờ **khác Figma** ở: font Be Vietnam Pro (thay Montserrat), công tắc theme không nảy, 2 dải logo đứng yên, chữ khẩu hiệu mở đầu một màu vàng, logo mở đầu bỏ viền sáng xanh, 4 thẻ quy trình ở Giải pháp bỏ ô icon, `text-wrap` balance / pretty. Sửa kèm: tràn ngang 360px ở Giải pháp và Dự án (EN) do font mới. Quét Impeccable còn 3 mục (clip-path Trang chủ 2, dòng dài ở Dự án 1). Test 20/20, build thành công.

Gọi Gemini: `agy -p` chạy trên bản sao, qua một agent phụ của Claude để hiện trong Pixel Agents (Pixel Agents chỉ hỗ trợ Claude Code).

---

## 03/12/2026 (đêm) — quét bằng Impeccable

`npx impeccable detect <url>` (thêm `--viewport 390x844` cho điện thoại). **Chưa commit.** Đã sửa: số 01–03 khu quy trình Trang chủ (vàng trên xanh nhạt, 1,1:1) sang xanh đậm; chip "FPT" ở Dự án sang chữ đậm; tiêu đề nhảy h2 → h4 đổi thành `h3.sub` (kiểu chữ không đổi, đã so 80 tiêu đề); giãn dòng thẻ Sự kiện. Còn lại là chuyện gu theo Figma (font Montserrat, hiệu ứng nảy, dải logo chạy, chữ gradient, ô icon, ngắt dòng), chờ người dùng quyết.

---

## 03/12/2026 (khuya) — T0, T1 (phần code), T2

- **T0:** đã commit trên máy (`039e9e7`), **chưa push**. Kho nối sẵn 2 dự án Vercel (`frontend`, `backend`) nên push là tự triển khai.
- **T1, code xong, chưa commit:** form lưu vào Supabase qua hàm `submit_contact` (giới hạn 5 lần / 10 phút mỗi IP, chỉ lưu mã băm IP); không có biến môi trường thì máy cá nhân vẫn ghi file, trên Vercel thì báo lỗi. Sửa `vercel.json` (JSON hỏng, lý do khả nghi làm `frontend` triển khai thất bại). Backend 1 + 11 e2e, frontend 20 test, build thành công. **Chưa thử với Supabase thật.**
- **T1, còn lại:** (1) chạy `backend/supabase.sql` trong Supabase; (2) đặt `SUPABASE_URL`, `SUPABASE_SECRET_KEY` ở dự án Vercel `backend`; (3) thêm vào `vercel.json`, trước rewrite hiện có: `/api/:path*` → `https://<tên miền backend>/api/:path*`; (4) push; (5) gửi thử từ 2 mạng khác nhau, xem `ip_hash` có khác nhau không (chưa rõ backend nhận IP khách hay IP của proxy).
- **T2 xong** (Agy soát trên bản sao; chạy được với `--mode accept-edits --sandbox --add-dir` và dặn không chạy lệnh shell). Đã sửa 2 lỗi gõ ở `fields.ts`. Chờ người dùng quyết: 3 đoạn dự án trang Lĩnh vực bị cắt cụt (`fields.ts`); bài viết ghi "Lục Giác" thay vì myH (`stories.ts`); số đối tác lệch (200+ / 120+ / 100+ / 65+); Sứ mệnh, Giá trị cốt lõi khác nhau giữa Giới thiệu và trang con; trang Sự kiện để một ngày giả 30/10/2026.
- **99,9%:** Trang chủ bản Việt đã dùng dấu phẩy (`orbit.ts`). Chưa commit.
- **T5:** `npm audit fix` không giảm được lỗ hổng nào (frontend 11, backend 19, đều ở công cụ dev; gói production 0). Không dùng `--force`.

---

## 03/12/2026 (khuya) — đổi số điện thoại

Người dùng chốt số công ty là **070 390 9333**. Đã thay cả ba số cũ (096 810 3333, 096 446 0333, 028 1234 5678) ở chân trang, Trang chủ, Liên hệ, Lĩnh vực, Dự án, cả VI và EN. **Chưa commit.** Số điện thoại ghi ở các mục cũ bên dưới không còn đúng.

---

## 03/12/2026 (tối) — việc tiếp theo: đưa cả frontend và backend lên Vercel

Chưa làm gì, chờ người dùng bảo làm. Kế hoạch: một kho, hai dự án Vercel (Root Directory `frontend` và `backend`), khách chỉ dùng link frontend.
1. `contact.controller.ts`: lưu vào Supabase thay vì file (bật RLS, khóa bí mật chỉ đặt ở Vercel, không đưa lên git vì kho công khai).
2. Thêm giới hạn số lần gửi form.
3. `frontend/vercel.json`: thêm rewrite `/api/:path*` sang địa chỉ backend, đặt trước rewrite hiện có.
- Cần đối chiếu tài liệu Vercel cho NestJS. Còn mở: giữ NestJS hay thay bằng một hàm trong `frontend`; có cần email báo khi có liên hệ không.

---

## 03/12/2026 — chế độ tối và phối màu mới

**Chưa commit.** Bản trước khi đổi phối màu: `sao-luu/truoc-doi-theme/src/`.
- Công tắc sáng / tối cạnh nút VI / EN (`img/sun.png`, `img/moon.png`); chỉ hiện icon của chế độ đang bật. Nhớ lựa chọn trong `localStorage`.
- Người dùng chốt phối lại màu **cả bản sáng lẫn bản tối** cho tương phản tốt, nên bản sáng **không còn khớp màu Figma** (header trắng, chữ xanh đậm trên nút cam, nền phụ #f3f7fd).
- `frontend/src/dark.css` là file **sinh tự động**: đổi màu ở các CSS khác xong thì chạy `python tools/gen-dark.py`.
- Đã đo tương phản chữ trên 32 trang, cả hai bản: đạt WCAG AA (không đo chữ nằm trên ảnh và chữ trong SVG).
- Cùng ngày: sửa đuôi chữ "y" ở màn hình tải, chấm trắng và vòng sáng khu "Đánh giá hiện trạng" theo Figma, thay logo Mầm non Âu Lạc bằng ảnh gốc.
- Còn chờ: ghi nguồn cho 2 icon (Flaticon bắt buộc nếu dùng miễn phí).
- Link Figma prototype chặn Chrome ẩn: chạy `tools/figma-shot.js` phải thêm `--user-agent` của Chrome thường, nếu không ảnh trắng.

---

## 02/12/2026 — bản tiếng Anh cho toàn bộ trang

Nút VI / EN giờ chuyển được ở **mọi trang**: mỗi trang tiếng Việt có bản EN cùng đường dẫn dưới `/en` (`/en`, `/en/gioi-thieu`, `/en/du-an`, ..., 7 trang con). Bản EN là component con kế thừa bản VI (`*-en.ts` + `*-en.html`, cùng selector nên dùng chung CSS); trang con dùng `topics-en.ts`.
- Thêm trang hoặc sửa chữ ở bản VI thì **sửa luôn bản EN**; `app.spec.ts` có test báo nếu thiếu trang EN. Dữ liệu dùng lại giữa hai bản (mảng `base*` ở `solutions.ts`, `home.ts`, `about.ts`, `projects.ts`) vì TypeScript không cho đọc `this.x` khi ghi đè.
- `<html lang>` đổi theo trang; thông báo form theo `lang` đó. Tên ô form giữ tiếng Việt để tin nhắn gửi về cho nhân viên vẫn cùng một dạng, nguồn thêm "(EN)".
- Số "1,200+" kiểu Anh được hàm đếm `countAt` hiểu (dấu phẩy ngăn nghìn).
- Ảnh bản đồ EN: `img/map-en.png`.
- Lưới "Dự án của chúng tôi" ở Trang chủ EN: 5 thẻ nhỏ có chữ Việt nằm sẵn trong ảnh, nên bản EN phủ lớp tối (`.baked` trong `home.css`) và viết chữ Anh đè lên; nếu đổi ảnh hoặc cỡ thẻ phải xem lại để chữ Việt không lộ ra.
- Chưa dịch được: chữ nằm sẵn trong ảnh (slide trang chủ 1, 2, 4, ảnh đầu trang Giới thiệu, ảnh tin 4, 5, 7, 8) — cần ảnh tiếng Anh từ thiết kế. Chữ tiếng Anh do Claude dịch, chưa ai duyệt. Cỡ chữ riêng từng ô (`nth-child`) viết cho chữ Việt, chữ Anh dài/ngắn khác nên chưa tinh chỉnh từng ô.
- Frontend 20/20 test, build thành công; đã mở cả 16 trang EN: không lỗi, không còn chữ Việt.

## 01/12/2026 (tối) — địa chỉ 615 Âu Cơ, màu VI / EN giống nhau

Người dùng chốt: địa chỉ đúng là **615 Âu Cơ, Phường Tân Phú** (khung Mobile đúng, bản máy tính trên Figma ghi "736–738 Điện Biên Phủ" là cũ); **phối màu phải chung cho mọi bản**, không lấy màu riêng của khung EN.
Đã đổi chữ và link bản đồ ở chân trang, trang Liên hệ; thẻ "02" bản EN cũng nền trắng. Frontend 19/19 test, build thành công.
Hai ảnh `img/map.png`, `img/contact-map.png` đã dựng lại từ ô bản đồ OpenStreetMap. Bản đồ không có số 615 nên ghim đặt theo ước lượng (cạnh Bệnh viện Đa khoa Tân Phú 609–611, tọa độ 10.7839, 106.6418), **chờ người dùng xác nhận**.
Điện thoại 096 810 3333 và myh.vn giữ nguyên (người dùng chốt chỉ đổi địa chỉ).

## 01/12/2026 — đã sửa web theo Figma mới

- Lĩnh vực: thẻ "02 / Sáng tạo" nền trắng (chỉ bản VI; Figma bản EN vẫn đậm).
- Cỡ chữ và ngắt dòng theo Figma ở các trang chính, trang con, Sự kiện, chân trang. Cỡ chữ riêng từng ô nằm trong khối `@media (min-width: 761px)` của `pages.css`; **thêm hoặc đổi thứ tự thẻ thì phải sửa lại bộ chọn `nth-child`**.
- Điện thoại: nút đầu trang đổi thành "Liên hệ ngay", VI / EN nền cam.
- Rê chuột: tab lọc và 3 nút xanh/cam ở Dự án chuyển vàng, nút chính thêm viền cam.
- Danh sách khung: không có trang mới (4 mục `952:*` là nhóm thành phần). Figma chặn Chrome ẩn ở link thiết kế, phải xem qua tiện ích Chrome.
- Frontend 19/19 test, backend 7 e2e + 1, build thành công.

Còn chờ người dùng quyết: khung Mobile của Trang chủ, Giới thiệu, Tin tức, Liên hệ vẫn có chân trang cũ ("615 Âu Cơ"), Liên hệ Mobile vẫn "123 Nguyễn Văn Cừ"; web giữ nội dung máy tính. Bản EN trên Figma khác màu nền vài khối, chưa sửa.

## 30/11/2026 (chiều) — đưa lên GitHub

Kho **công khai**: https://github.com/myheroacademiatsh1242-creator/web-myH (nhánh `main`). Không đưa lên: `backend/data/`, `sao-luu/`, `anh-moi/`, `.claude/`. Lần sau lưu thay đổi: `git add -A`, `git commit`, `git push`.

## 30/11/2026 (chiều) — bản điện thoại

Đã làm theo khung Mobile: đầu trang (logo, nút "Đăng ký tư vấn", VI / EN nền xanh đậm, nút ba gạch). Menu mở ra do mình tự thiết kế (Figma chỉ có biểu tượng). Sửa lỗi tràn ngang trang Giải pháp ở màn 360px. Đã kiểm 13 trang ở 360 và 390px; 19/19 test. Bản trước: `sao-luu/truoc-dien-thoai-src/`.

**Chưa làm theo khung Mobile, chờ người dùng quyết:** khung Mobile của Trang chủ, Giới thiệu, Tin tức, Liên hệ và chân trang là bản nháp cũ, khác bản máy tính (Liên hệ ghi "123 Nguyễn Văn Cừ, 0123456789, contact@myh.edu.vn"; chân trang ghi "615 Âu Cơ, info@hexagon.xyz"; Giới thiệu nói về Trường Trung cấp Vạn Tường). Web đang giữ nội dung bản máy tính.

## 30/11/2026 (chiều) — vòng ảnh đội ngũ

Đã thử cho ảnh quay cùng vòng, sau đó người dùng chốt **làm giống Figma**: chỉ vòng mạch vàng xoay, ảnh đứng yên.

## 30/11/2026 (chiều) — cảnh mở đầu dùng toàn ảnh thật

5 ô ảnh AI người dùng khoanh trong cảnh mở đầu Trang chủ đã đổi sang ảnh thật (`frontend/public/img/wall/`, cắt từ `anh-moi/da-cat/`). Các ảnh AI đó vẫn còn ở trang Lĩnh vực, Giải pháp, Dự án.

## 30/11/2026 (chiều) — đã BỎ đăng nhập

Người dùng quyết định web không cần đăng nhập. Đã gỡ trang đăng nhập, đăng ký, quên và đặt lại mật khẩu, link trên menu, API `/api/auth`, và `backend/.env`. Các mục đăng nhập / Supabase bên dưới chỉ còn là lịch sử, không làm lại trừ khi được yêu cầu.

Frontend 18/18, backend 7 e2e + 1 test, build thành công. Bản còn đăng nhập: `sao-luu/truoc-bo-dang-nhap/`.
Trong Supabase chưa hoàn lại: dự án `dqvlexxrafwvnkddovdr` vẫn đặt Site URL localhost:4200 và một Redirect URL.

Còn lại: đợt 3 bản điện thoại.

## 30/11/2026 (chiều) — đăng nhập chuyển sang Supabase, có quên mật khẩu

- Dùng dự án Supabase trống có sẵn của người dùng (`dqvlexxrafwvnkddovdr`, Seoul). Cấu hình ở `backend/.env` (không đưa lên git): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`; `SITE_URL` tùy chọn (mặc định `http://localhost:4200`).
- Trong Supabase đã đổi: Site URL `http://localhost:4200`, Redirect URL `http://localhost:4200/dat-lai-mat-khau`. Giữ "Confirm email" bật và dịch vụ gửi mail mặc định.
- Backend gọi Auth REST của Supabase (`src/auth/supabase.ts`, không thêm thư viện); phiên ở 2 cookie `httpOnly`. Thêm `POST /api/auth/forgot`, `/api/auth/reset`. Gỡ phần lưu tài khoản bằng file.
- Trang mới `/quen-mat-khau`, `/dat-lai-mat-khau`; đăng ký xong hiện "Kiểm tra email của bạn".
- Backend 23 e2e + 1, frontend 26 test, build thành công. Thử thật: sai mật khẩu, link hỏng, quên mật khẩu với email không có. **Chưa thử đăng ký, thư xác nhận và đổi mật khẩu bằng tài khoản thật.**

Lỗi đã gặp: đăng ký trả 500 vì cơ sở dữ liệu Supabase thiếu cột `auth.one_time_tokens.expires_at`; khởi động lại dự án thì hết. Máy chủ nay ghi nhật ký khi Supabase trả lỗi 5xx.

Giới hạn: mail mặc định chỉ gửi tới email của thành viên dự án Supabase, khoảng 2 thư mỗi giờ, và không sửa được mẫu thư nếu chưa có SMTP riêng. Link trong thư trỏ về localhost.

Sao lưu trước đợt này: `sao-luu/truoc-supabase/`.

## 30/11/2026 (chiều) — 3 thẻ quy trình Trang chủ

- Khung 3 thẻ "Nhân rộng giá trị" làm theo Figma: viền cắt góc, góc xanh sáng, nét mạch, số trong khung bát giác (chỉ sửa `home.css`).

## 30/11/2026 (chiều) — đăng nhập, đăng ký thật (xong)

- Trang `/dang-nhap` (đăng nhập, sai mật khẩu, thành công, đăng xuất) và `/dang-ky`, theo khung Figma. Menu có link "Đăng nhập", khi đã đăng nhập hiện "Chào, <tên>".
- Backend `src/auth/`: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
  - Mật khẩu mã hóa bằng scrypt (Node có sẵn, không thêm thư viện). Phiên là cookie `httpOnly`, `SameSite=Lax`, 7 ngày; file chỉ lưu mã băm của phiên.
  - Sai mật khẩu 5 lần thì khóa email đó 15 phút. Không báo email có tồn tại hay không khi đăng nhập.
  - Tài khoản ở `backend/data/users.json`, phiên ở `backend/data/sessions.json` (thư mục `data/` không đưa lên git).
- Kiểm tra: backend 16 e2e + 1, frontend 22 test, build thành công; chạy thử cả luồng trên Chrome ẩn (tài khoản thử đã xóa).

Trước khi đưa lên mạng thật (bắt buộc):
- Chuyển tài khoản sang cơ sở dữ liệu (Supabase), chạy qua HTTPS để cookie có cờ `Secure`, thêm giới hạn theo IP.
- "Quên mật khẩu?" đang dẫn tới form Liên hệ: chưa có dịch vụ gửi email để tự đặt lại.
- Chưa có trang Điều khoản sử dụng, Chính sách bảo mật mà form đăng ký nhắc tới.
- Đăng nhập xong chưa mở thêm gì (chưa có trang dành riêng cho thành viên).

Còn lại: đợt 3, bản điện thoại (khoảng 19 khung).

## 30/11/2026 (chiều) — hiệu ứng và khung bật lên theo Figma (xong)

Người dùng chốt: **giữ cảnh 3D mở đầu**. Vòng ảnh đội ngũ làm theo Figma: vòng mạch vàng tự xoay, ảnh đứng yên (số liệu vẫn chạy theo cuộn).

Đã thêm:
- Khung bật lên (`shared/modal.ts`, dùng `<dialog>`; Esc, bấm ra ngoài hoặc nút Đóng đều đóng): "Chi tiết" module (Giải pháp), "Xem trước" dự án (Lĩnh vực, cả bản EN), "Chi tiết đối tác" (Dự án), 6 "Tiêu chí" ở sơ đồ Trang chủ (bấm hoặc Enter).
- Số đếm khi cuộn tới (`shared/count.ts`): 9 con số ở Dự án, 4 ở Giới thiệu.
- Tin tức Trang chủ trượt ngang khi chuyển bài.
- Rê chuột: thẻ nhấc lên, thẻ đối tác viền cam, thẻ trang con và bài viết viền xanh, ảnh phóng nhẹ trong khung, nút sáng lên, tab lọc đổi nền, tiêu đề Giới thiệu và chân trang đổi vàng, nút "Liên hệ ngay" chuyển vàng.
- Frontend 18/18 test, build thành công; thử thật trên Chrome ẩn (mở/đóng khung, phím, số đếm, vòng xoay), không lỗi console.

Sao lưu trước đợt này: `sao-luu/truoc-dot-hieu-ung-src/`.

Không làm: "Xem trước" của 6 bài viết cũ (trang Tin tức mới không còn các bài đó); nhóm "Sứ mệnh · Hover" có mục "Với người học / người dạy / cộng đồng" không có trong trang Sứ mệnh hiện tại.
Còn lại: đợt 3 bản điện thoại, đợt 4 đăng nhập và đăng ký.

## 30/11/2026 (chiều) — làm theo Figma, đợt 2 (xong)

Đã thêm:
- 7 trang con (`features/topic/`, nội dung ở `topics.ts`): `/chat-luong`, `/doi-ngu`, `/moi-truong`, `/ket-noi-doanh-nghiep`, `/tam-nhin`, `/su-menh`, `/gia-tri-cot-loi`.
- `/su-kien` (`features/events/`) và `/hop-tac` (`shared/connect`, dùng chung với Trang chủ).
- `/en/linh-vuc` (`fields-en.*`): sửa trang Lĩnh vực thì sửa cả bản này. Nút VI / EN chỉ bấm được ở hai trang đó.
- Liên kết: 4 ô nổi bật ở Trang chủ, 3 thẻ ở Giới thiệu, "Tìm hiểu thêm" và "Xem trang Sự kiện".
- Frontend 15/15 test, build thành công, thử bấm liên kết và khổ 390px trên Chrome ẩn.

Sao lưu trước đợt 2 (chỉ mã nguồn): `sao-luu/truoc-dot-2-src/`.

Cần hỏi người giao việc:
- Nút ở trang con dẫn đi đâu (mình tự chọn: form Liên hệ, `/hop-tac`, `/gioi-thieu`).
- Bản EN: nút "Liên hệ ngay" và chân trang vẫn tiếng Việt như Figma; màu theo bản VI mới (khung EN còn màu cũ).
- Ảnh các trang con là ảnh cắt từ Figma, nhiều ảnh ghi "ảnh minh họa".

Còn lại: đợt 3 bản điện thoại (khoảng 19 khung), đợt 4 đăng nhập, đăng ký. Figma còn có popup "Chi tiết", "Xem trước", "Tiêu chí" và hiệu ứng hover chưa làm.

## 30/11/2026 (chiều) — làm theo Figma, đợt 1 (xong)

Đã sửa:
- Màu nền toàn web theo Figma; tiêu đề Liên hệ, Tin tức in đậm.
- Tin tức: dựng lại, 8 bài (`frontend/src/app/shared/stories.ts`), bỏ tab lọc và phân trang.
- Trang chủ: dải 7 logo đối tác, tin tức chuyển bài bằng nút/chấm, mục "Kết nối hợp tác" (form gửi về /api/contact) thay mục "Chương trình đào tạo".
- Giải pháp: tiêu đề và tên file PDF mới.
- 4 ảnh đầu Trang chủ quay lại banner chữ như Figma. Các ảnh thật khác giữ nguyên.
- Frontend 12/12 test, backend 1/1, build thành công, so ảnh với Figma trên Chrome ẩn.

Sao lưu trước đợt này: `sao-luu/truoc-theo-figma-30-11/`. Bản ảnh thật đầu trang: cắt lại từ `anh-moi/da-cat/` hoặc lấy ở `sao-luu/truoc-theo-figma-30-11/public/img/home/`.

Còn lại:
- Đợt 2: trang con (Tầm nhìn, Sứ mệnh, ...), bản EN. Đợt 3: khung điện thoại. Đợt 4: đăng nhập, đăng ký (cần chốt chỉ giao diện hay đăng nhập thật).
- Chờ quyết định: cảnh 3D mở đầu (Figma không có), vòng ảnh xoay.
- Ảnh tin tức, logo, ảnh khuôn viên là ảnh cắt từ Figma chụp lại; nên xin file gốc.
- Nút "Xem trang Sự kiện", "Tìm hiểu thêm" chưa dẫn đi đâu.

## 30/11/2026 (chiều) — so Figma với web (chưa sửa code)

Figma khác web đang dựng, chờ người dùng chọn việc:
- Trang chủ: có dải logo đối tác chạy ngang dưới banner; tin tức có nút trái/phải và 8 chấm; thêm mục "Kết nối hợp tác với chúng tôi" (ảnh + form); không còn mục "Chương trình đào tạo".
- Tin tức: thiết kế mới, "Bài viết và sự kiện", 8 bài có ảnh thật, bỏ tab lọc và phân trang.
- Màu: phần đầu trang và các mảng đậm là xanh dương sáng hơn (web đang navy); nền nhiều mảng là xanh rất nhạt. Tiêu đề Tin tức, Liên hệ in đậm.
- Giải pháp: tiêu đề "Giải pháp công nghệ toàn diện", tên file PDF đổi theo.
- Chưa dựng: khoảng 19 khung điện thoại, 3 màn đăng nhập + đăng ký, các trang con (Tầm nhìn, Sứ mệnh, ...), bản EN của Lĩnh vực.

## 30/11/2026 (chiều) — thay ảnh thật

- Ảnh gốc người dùng đưa: `anh-moi/`. Bản đã cắt logo myH và dải "A member of HUNGHAU": `anh-moi/da-cat/`.
- Đã thay: `home/slide-1` đến `slide-4`, `home/project-1`, `home/news-main`, `pages/solution-hero`. Ảnh cũ: `sao-luu/anh-truoc-30-11/`.
- 4 banner slogan ở đầu Trang chủ không còn (ảnh thật thay vào).
- Chữ của thẻ dự án lớn chuyển sang HTML; trên điện thoại thẻ này rộng cả hàng. `project-2` đến `6` vẫn là chữ in trong ảnh.
- Frontend 10/10 test, build thành công, xem trên Chrome ẩn (máy tính và khổ điện thoại).
- Còn: các ảnh khác (nghi AI) chờ người dùng đưa thêm ảnh thật.

---

## 30/11/2026

### Bắt đầu phiên mới
Lúc ghi chú này, **backend, frontend và link đều đã tắt**. Chạy lại, mỗi lệnh một terminal:

```powershell
cd "d:\Web myH\backend";  npm run start:dev    # http://localhost:3000
cd "d:\Web myH\frontend"; npm start            # http://localhost:4200
cloudflared tunnel --url http://localhost:4200 --http-host-header localhost:4200   # link khách, mỗi lần một địa chỉ mới
```

Link đã gửi khách trước đó (`nutten-arm-bizarre-mariah.trycloudflare.com`) không còn dùng được.

### Đang chờ quyết định
- [ ] **Cảnh 3D ở Trang chủ giữ hay bỏ?** Người giao việc nhắn đã "làm 3d roll mất" các hiệu ứng trong Figma. Bản trước cảnh 3D: `sao-luu/home-truoc-3d-manh/` (bản này **chưa có** vòng ảnh xoay và các hiệu ứng ngày 30/11, nên đừng chép đè nguyên file).
- [ ] **Vòng ảnh đội ngũ:** đang xoay theo cuộn (ý mình), còn Figma tự xoay đường tròn và chấm vàng, ảnh đứng yên.
- [ ] Người giao việc xem lại Trang chủ sau khi thêm hiệu ứng.

### Đã làm
- Favicon đổi sang biểu tượng myH (`frontend/public/favicon.ico`).
- Người giao việc báo Trang chủ thiếu hiệu ứng so với Figma (có gửi video quay phần đánh giá; file không còn trong thư mục dự án). Đã thêm:
  - Thang đánh giá tự chạy 01 → 04, mỗi bậc 0,9 giây, vòng lục giác nở theo bậc, chấm trắng chạy trên đường nối.
  - Rê chuột: nhãn sơ đồ tô vàng, thẻ quy trình và ngành học nhấc lên, ảnh dự án phóng nhẹ (cả chữ trong ảnh cũng phóng).
  - Dải logo đối tác trượt ngang, rê chuột thì dừng.
- Giữ nguyên cảnh 3D (chờ quyết định ở trên).

### Kiểm tra
Frontend 10/10 test, build thành công, thử trên Chrome ẩn ở máy tính. Chưa thử điện thoại, Firefox, Safari.

### Việc tiếp theo
1. Chốt hai mục đang chờ quyết định.
2. So hover và hiệu ứng của **6 trang còn lại** với Figma (mới làm Trang chủ).
3. `git init` và commit (vẫn chưa có git).
4. Danh sách nội dung bản nháp cần xác nhận và việc trước khi deploy: mục 29/11, phần "Việc còn lại".

Cấu trúc thư mục và cách đọc Figma: mục 29/11. Đo hiệu ứng Figma: chạy `tools/figma-shot.js` ở chế độ ẩn, chụp nhiều lần cách nhau vài trăm ms rồi so các khung hình.

---

## 29/11/2026

### Chạy lại web
Mở 2 terminal:

```powershell
cd "d:\Web myH\backend";  npm run start:dev    # http://localhost:3000
cd "d:\Web myH\frontend"; npm start            # http://localhost:4200
```

Link tạm cho khách (terminal thứ 3, **mỗi lần chạy ra địa chỉ mới**):

```powershell
cloudflared tunnel --url http://localhost:4200 --http-host-header localhost:4200
```

Tắt máy, máy ngủ hoặc đóng terminal thì link chết. Hôm nay link được chạy trong phiên Claude Code.

### Cấu trúc
| Chỗ | Nội dung |
|---|---|
| `frontend/` | Angular 21. Trang ở `src/app/features/`, phần dùng chung ở `src/app/shared/` |
| `backend/` | NestJS 11. `POST /api/contact` lưu vào `data/contacts.jsonl` |
| `tools/figma-shot.js` | Script chụp prototype Figma bằng Chrome ẩn (chạy ảnh ra cùng thư mục) |
| `sao-luu/home-truoc-3d-manh/` | Code Trang chủ trước khi thêm cảnh mở đầu 3D (chưa có phần vòng ảnh xoay) |

Stack giống dự án lịch của mình (repo `web26a-357-project`). Supabase **chưa** dùng.

### Đã xong
- **7 trang:** `/`, `/gioi-thieu`, `/linh-vuc`, `/giai-phap`, `/du-an`, `/tin-tuc`, `/lien-he`.
- **3 form** (Liên hệ, Giải pháp, Dự án) gửi về backend.
- **Menu** có gạch cam trượt theo trang đang xem.
- **Chuyển trang** mờ dần (View Transitions), tải trang và ảnh theo kiểu lazy.
- **Màn hình chờ:** biểu tượng → chữ myH → khẩu hiệu, rồi logo bay lên góc menu (`index.html`, `main.ts`).
- **Cuộn trang:** nội dung hiện dần (`shared/reveal.ts`).
- **Trang chủ 3D:** cảnh 8 ảnh bay ghép tường, các khối phóng to và lật; vòng ảnh đội ngũ xoay 1 vòng, 4 số hiện lần lượt (`features/home/orbit.ts`).

### Kiểm tra
- Lần chạy gần nhất: frontend 9/9 test và build thành công. Backend 1 unit + 7 e2e qua (chạy trước đó, sau đó backend không đổi).
- Đã xem trên Chrome máy tính. **Chưa thử** điện thoại thật, Firefox, Safari, mạng chậm.

### Việc còn lại
**Cần xác nhận nội dung trước khi công khai** (chép nguyên từ Figma, có vẻ là bản nháp):
- [ ] Số `028 1234 5678` ở trang Lĩnh vực và Dự án.
- [ ] Trang chủ ghi hotline `096 446 0333`, chân trang và Liên hệ ghi `096 810 3333`.
- [ ] Tên đối tác (Samsung, Microsoft, Google…) và 3 lời nhận xét có tên người ở trang Dự án.
- [ ] Trang Giải pháp hứa gửi brochure PDF qua email nhưng chưa có file, chưa gửi mail.
- [ ] Chữ "Nội dung đề xuất" (Giới thiệu) và "Chờ duyệt nội dung" (Tin tức).
- [ ] `99,9%` và `99.9%` chưa thống nhất.

**Tính năng chưa làm**
- [ ] Trang con, Đăng nhập, bản tiếng Anh (nút VI / EN chưa chạy), thiết kế mobile và hiệu ứng hover trong Figma.
- [ ] Nút "Chi tiết", "Đọc tiếp", "Tải Brochure", phân trang tin tức chưa có đích.
- [ ] Ảnh đang cắt từ ảnh chụp Figma, nên thay bằng ảnh export gốc.

**Trước khi deploy thật**
- [ ] Chống spam cho form, chuyển dữ liệu sang Supabase, thông báo khi có tin nhắn mới.
- [ ] `backend/data/contacts.jsonl` đang có tin nhắn thử, xóa đi. Nếu khách đã gửi thật thì lọc trước khi xóa.
- [ ] Deploy: frontend (Cloudflare Pages / Vercel), backend (Render / Railway).
- [ ] `npm audit` ở backend từng báo 19 lỗ hổng mức trung bình, chưa xem.

**Nên làm đầu buổi sau**
- [ ] `git init` và commit. Thư mục chưa có git nên chưa quay lại bản cũ được.
- [ ] Lướt thử Trang chủ xem đoạn cuộn có dài quá không.

### Đọc Figma
File key `wrej28ee8hI2kRIQY4zbX4`, mở được không cần đăng nhập. Cách dùng script:

```powershell
cd tools
$env:SCALE='1.5'; node figma-shot.js 8000 about:433,48   # tên:toạ-độ-bấm
```

- Số đếm trong prototype chỉ hiện khi rê chuột: dùng `$env:HOVERS='x,y;x,y'`.
- Trang dài (Dự án) dùng `SCALE=1`.
- Chỉ chạy Chrome ẩn, không bật cửa sổ.
