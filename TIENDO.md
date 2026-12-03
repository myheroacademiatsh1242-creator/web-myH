# Tiến độ web myH

Mỗi lần làm xong thì thêm một mục mới **lên đầu**. Lần sau chỉ cần đọc mục trên cùng.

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
