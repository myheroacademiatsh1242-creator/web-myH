# Nút chuyển theme "Đường chân trời" — creative brief

Ngày 04/12/2026. Trạng thái: chờ duyệt storyboard. Chưa code.

## Ý tưởng

Nút là một ô cửa nhìn ra **đường chân trời**. Đường chân trời đứng yên ở cả hai thế giới;
bầu trời quanh nó đổi. Khi bấm, mặt trời lặn xuống dưới đường đó và trăng mọc lên
(chiều ngược lại cũng vậy), rồi ánh sáng tràn từ ô cửa ra cả trang.

- Giữ nguyên theo ảnh đã chọn: dạng viên thuốc, mặt trời có tia bên trái, trăng lưỡi liềm bên phải,
  viền vàng (sáng), viền xanh tím (tối), cực quang và sao.
- Giữ kích thước nút hiện tại (72×36, điện thoại thu nhỏ) để header không xê dịch.

## Vòng lặp khi đứng yên

Mỗi lớp một chu kỳ riêng, lệch pha bằng `animation-delay` âm, nên không bao giờ lặp lại cùng lúc.
Chỉ dùng `transform` và `opacity`.

| Solar Realm | chu kỳ | Cosmic Realm | chu kỳ |
|---|---:|---|---:|
| Quầng mặt trời thở | 4,3s | Dải cực quang 1 trôi sang phải | 13s |
| Tia xoay chậm | 37s | Dải cực quang 2 trôi ngược | 19s |
| Tia dài ngắn | 5,9s | Quầng trăng thở | 5,3s |
| Vệt sáng trên trời | 11s | 4 ngôi sao lấp lánh | 2,9 / 3,7 / 4,7 / 6,1s |
| Phản chiếu viền vàng | 7,3s | Phản chiếu viền xanh | 9,7s |

## Khi bấm (tổng 2,5 giây)

| Thời gian | Sáng → Tối | Tối → Sáng |
|---|---|---|
| 0–350ms | Mặt trời rực lên, tia vươn dài, vài hạt sáng. Trang chưa đổi | Trăng sáng lên, viền phát sáng, sao tụ sáng. Trang chưa đổi |
| 350–1200ms | Vòng xanh tím lan từ tâm nút; theme đổi đúng một lần tại đây | Vòng vàng cam lan từ tâm nút |
| 1200–1750ms | Cực quang thoáng qua, khoảng 12 hạt | Tia nắng nhẹ, ánh amber và peach |
| 1750–2500ms | Tan dần, gỡ lớp phủ | Tan dần, gỡ lớp phủ |

Reduced motion: đổi theme ngay, không lan tỏa, không hạt, không vòng lặp.

## Prompt cho Nano Banana Pro (gửi tiếp trong cùng cuộc trò chuyện có ảnh 4 concept)

```text
Use concept number 2 (HORIZON, the second row) from the image you just made as the LOCKED, approved design. Do not redesign it. Same pill shape, same proportions (2:1), same gold rim by day and blue-violet rim by night, same golden sun with pointed rays sitting on the horizon on the LEFT in light mode, same silver crescent moon on the RIGHT in dark mode, same aurora and stars, same horizon line.

Now make a MOTION DESIGN STORYBOARD for this one component. It will be a reference sheet for rebuilding the motion by hand with CSS and small inline SVG in a website.

STORY: the button is a small window onto a horizon. The horizon never moves. When pressed, the sun sinks below it and the moon rises (or the reverse), and then the light pours out of the button and transforms the whole web page.

LAYOUT: landscape 16:9, three horizontal rows, thin dividers, consistent spacing.

ROW A - idle loops (2 large panels, button only, big):
1. SOLAR REALM idle: breathing sun halo, slowly rotating rays of slightly different lengths, a soft light band drifting across the sky, a highlight travelling along the gold rim.
2. COSMIC REALM idle: two aurora ribbons flowing in opposite directions, pulsing silver-blue moon halo, four stars twinkling out of phase, a highlight travelling along the blue rim.

ROW B - LIGHT to DARK (4 panels). Each panel is the same simple generic web page frame (plain header bar and blank content blocks, no text) with the button at the top right of the header:
3. SOLAR CHARGING, 0-350 ms: page still fully light; sun flares brighter, rays extend, gold rim glows, a few sparks gather.
4. COSMIC EXPANSION, 350-1200 ms: a soft-edged blue-violet circle of energy grows outward from the exact centre of the button; inside the circle the page is already dark, outside it is still light; sun sinking, moon rising.
5. COSMIC BLOOM, 1200-1750 ms: whole page dark; a brief aurora wash across the page and about a dozen small particles.
6. SETTLED: calm dark page, effects gone, only the button still alive.

ROW C - DARK to LIGHT (4 panels, same page frame, same button position):
7. LUNAR CHARGING, 0-350 ms: page dark; moon brightens, blue-violet rim glows, stars converge their light.
8. SOLAR EXPANSION, 350-1200 ms: a soft-edged golden-orange circle grows from the centre of the button; inside is light, outside still dark; moon setting, sun rising.
9. SOLAR BLOOM, 1200-1750 ms: whole page light; warm amber and peach glow with gentle light rays.
10. SETTLED: calm light page, effects gone.

MOTION NOTATION: use small, clean, thin arrows to show direction of movement (ray rotation, aurora drift, sun sinking, moon rising, circle expanding).

CONSISTENCY: every panel shows the SAME component with identical geometry. Never ten different buttons. Same palette throughout: navy #0B1B3F, blue #16469B, amber #FBB11C, orange #FF8A14, indigo, electric violet, cyan.

TEXT: only the panel numbers 1 to 10 in the corners. No other words, no logos, no watermarks, no devices, no hands.

Effects must stay achievable in CSS: gradients, soft glows, simple vector shapes, a handful of dots. No smoke, no fluid simulation, no photorealism.
```
