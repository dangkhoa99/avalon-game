# Thiết kế Avalon: bàn tròn

Màn hình là mặt bàn nhìn từ trên xuống. Tên nằm đúng chỗ ngồi, chọn ai là chạm vào chỗ người đó đang ngồi.

- **Bản vẽ:** mở [design/screens/index.html](design/screens/index.html) bằng trình duyệt (cần mạng để tải font). Thanh trên cùng đổi nhóm, nền, cỡ máy, ngôn ngữ, tên dài, cỡ chữ và mức chuyển động. Tên biến màu trong đó là tên dùng trong code.
- **Luật và chống lộ:** [PLAN.md](PLAN.md). Khi hai file khác nhau, PLAN đúng.
- Bản vẽ là nguồn cho kích thước và chuyển động. File này ghi quy tắc và lý do.

## 1. Nguyên tắc

1. **Một việc, một màn, một nút chính.** Nút chính luôn nằm dưới cùng và luôn nhìn thấy. Nếu danh sách dài thì chỉ danh sách cuộn, mép dưới mờ dần để báo còn nữa.
2. **Trả lời ngay ba câu hỏi:** đang làm gì (tiêu đề), ai cầm máy (tên cỡ 60 px ở màn che), đội trưởng là ai (tên và vương miện ở ghế).
3. **Bí mật thì nhỏ và đều.** Chữ công khai to, chữ bí mật cỡ 14-20 px. Vai nào cũng cùng bố cục, cùng số dòng, cùng nền. Không biểu tượng vai, không màu phe; phe chỉ là hai chữ thường, cùng chỗ và cùng kiểu.
4. **Sai thì sửa được.** Chạm lại để bỏ chọn, "Sửa phiếu" sau khi có kết quả, "Dừng, sửa đội" khi đang đếm, "Hoàn tác" sau khi xóa tên. Việc không lấy lại được thì hỏi trước, riêng lá bài thì phải giữ nửa giây.
5. **Không gì nhảy chỗ.** Chọn chỉ đổi màu hoặc vòng viền. Dòng nhắc có sẵn chỗ.

## 2. Nền tảng

### Màu

Khai báo ở `src/index.css`. Tên giống shadcn thì thay giá trị cũ, `--secret`, `--overlay`, `--side-good`, `--side-evil` là biến mới.

| Biến | Nền tối | Nền sáng | Dùng cho |
| --- | --- | --- | --- |
| `--background` | `#10201c` | `#e6ede3` | Nền màn hình |
| `--foreground` | `#edf3ea` | `#13261f` | Chữ chính, ô đặc, ghế từ chối |
| `--muted-foreground` | `#a3b9ae` | `#40594e` | Chữ phụ |
| `--card` | `#1d3b33` | `#cddccf` | Mặt bàn, bảng bí mật, lưng lá bài |
| `--card-foreground` | `#edf3ea` | `#13261f` | Chữ trên mặt bàn |
| `--border` | `#52766a` | `#7d9c8c` | Viền bàn, kẻ dòng, ô chưa tới |
| `--input` | `#6c9284` | `#5a7a6a` | Viền ghế, nút phụ, công tắc |
| `--primary` | `#eda066` | `#8f4210` | Nút chính, đang chọn |
| `--primary-foreground` | `#2a1306` | `#fff6ee` | Chữ trên nút chính |
| `--secondary` | `#17302a` | `#f5f8f2` | Nền ghế |
| `--secondary-foreground` | `#edf3ea` | `#13261f` | Chữ trong ghế |
| `--muted` | `#1d3b33` | `#cddccf` | Nền nút chính khi tắt |
| `--ring` | `#fff3c9` | `#0b3d91` | Viền focus |
| `--destructive` | `#ffb09a` | `#9c2512` | Lỗi, nút không lấy lại được |
| `--destructive-foreground` | `#3b0f05` | `#fff6f3` | Chữ trên nút đó |
| `--secret` | `#c3d2c8` | `#33493f` | Chữ bí mật |
| `--overlay` | `rgb(4 12 9 / .72)` | `rgb(19 38 31 / .55)` | Lớp phủ sau hộp thoại |
| `--side-good` | `#9fd0f2` | `#134f7c` | Phe Thiện, chỉ ở màn công khai |
| `--side-evil` | `#ffab98` | `#93240f` | Phe Ác, chỉ ở màn công khai |

Tương phản của các cặp đang dùng (chữ cần ít nhất 4,5):

| Cặp | Nền tối | Nền sáng |
| --- | --- | --- |
| `--foreground` trên `--background` | 14,9 | 13,3 |
| `--muted-foreground` trên `--background` | 8,1 | 6,4 |
| `--muted-foreground` trên `--muted` | 5,9 | 5,3 |
| `--secret` trên `--card` | 7,7 | 6,8 |
| `--primary-foreground` trên `--primary` | 8,2 | 6,7 |
| `--primary` trên `--background` | 7,9 | 6,0 |
| `--secondary-foreground` trên `--secondary` | 12,5 | 14,8 |
| `--destructive` trên `--background` | 9,6 | 6,5 |
| `--destructive-foreground` trên `--destructive` | 9,5 | 7,3 |
| `--side-good` trên `--background` | 10,3 | 7,2 |
| `--side-evil` trên `--background` | 9,3 | 7,0 |
| `--input` trên `--background` | 4,9 | 4,0 |
| `--border` trên `--background` | 3,3 | 2,5 |

`--input` là viền của vật bấm được nên cần ít nhất 3. `--border` chỉ để trang trí.

- `--side-good` và `--side-evil` chỉ dùng ở màn công khai: chọn vai, luật chơi, kết thúc. Luôn có tên phe bằng chữ bên cạnh. **Cấm ở màn xem vai, nộp lá và Tiên nữ hồ, và cấm cả biểu tượng phe ở đó**: một mảng màu hay một hình đọc được từ bên cạnh.
- Thành công là ô đặc có dấu tích, thất bại là ô viền nét đứt có dấu x. Không phân biệt chỉ bằng màu.
- `theme-color` là `--background` của nền đang dùng.

### Chữ

| Vai trò | Font | Gói Fontsource | Giấy phép |
| --- | --- | --- | --- |
| Tiêu đề, tên ở màn che, số lớn | Alegreya 500, 700, 800 | `@fontsource-variable/alegreya` | OFL 1.1 |
| Phần còn lại | Alegreya Sans 400, 500, 700, 800 | `@fontsource/alegreya-sans` (không có bản variable) | OFL 1.1 |

| Cỡ | Dùng cho |
| --- | --- |
| 14 `text-sm` | Chú thích, nhãn nhiệm vụ, mô tả vai, dòng lỗi |
| 16 `text-base` | Chữ thường, danh sách bí mật, nút phụ |
| 18 `text-lg` | Nút chính, tên trong danh sách |
| 20 `text-xl` | Tên vai khi giữ, tên trong ghế (cỡ lớn nhất) |
| 24 `text-2xl` | Tiêu đề màn (28 khi máy cao từ 760 px) |
| 30 `text-3xl` | Kết quả, phe thắng, số ở giữa bàn (44 khi máy cao từ 760 px) |
| 60 `text-6xl` | Tên ở màn che, số đếm 3-2-1 |

- Số dùng `lining-nums tabular-nums`, vì số mặc định của Alegreya cao thấp không đều.
- Không viết hoa toàn bộ. Nháy thẳng và gạch ngang thường trong câu chữ của app.
- **Cỡ chữ của máy (130%):** cỡ chữ theo `rem`, khoảng cách và kích thước nút theo `px`. Trong `@theme` đặt `--spacing: 4px`, nếu không thì mọi khoảng cách cũng phình theo và màn nhỏ sẽ tràn. Chữ trong ghế, hàng tên và màn che bị giới hạn theo bề ngang khung.

### Khoảng cách, bo góc, biểu tượng

- Bậc 4 px. Lề màn 12 ngang, 8 trên, 12 dưới, cộng `env(safe-area-inset-*)`. Giữa các khối 8 (12 khi máy cao từ 760 px).
- Bo góc: ghế 14, lá bài úp mở 12, lá chọn 20, bảng bí mật và hộp thoại 24, nút bo tròn hết.
- Biểu tượng: `lucide-react`, nét 2, cỡ 24 trong nút 44 x 44, cỡ 13 trong huy hiệu ghế. Dùng: `X`, `History`, `ArrowLeft`, `Crown`, `ThumbsUp`, `ThumbsDown`, `Droplets`, `Check`, `Plus`, `GripVertical`, `ArrowUp`, `ArrowDown`, `Info`, `TriangleAlert`, `Sun`, `Moon`, `Shield` (Thiện), `Skull` (Ác).

### Logo

Chữ A là một cổng vòm xây bằng bảy phiến đá. Trong vòm là bàn tròn nhìn từ trên xuống, bảy chỗ ngồi, một chỗ sáng. Bàn rộng bằng lòng vòm nên làm nét ngang của chữ A. Xem đủ các cỡ ở [design/logo/index.html](design/logo/index.html).

| File trong [design/logo/](design/logo/) | Dùng cho |
| --- | --- |
| `app-icon.svg` | Biểu tượng app từ 48 px: thành `public/icon.svg`, `bun run pwa:icons` tạo các file PNG từ đó. Nền kín khung, hình nằm trong vòng an toàn của icon maskable |
| `app-icon-small.svg` | Từ 32 px trở xuống: thành `public/favicon.svg`. Bản vẽ riêng, ba phiến đá và một vòng tròn |
| `symbol.svg`, `symbol-on-light.svg` | Chỉ hình, trên nền tối và nền sáng |
| `horizontal.svg`, `stacked.svg`, và bản `-on-light` | Hình kèm chữ "Avalon", nằm ngang và xếp chồng. Chữ là nét vẽ, không cần font |
| `symbol-one-color.svg`, `horizontal-one-color.svg`, `stacked-one-color.svg` | In một màu, dùng `currentColor` |

- **Trong app** logo vẽ thẳng bằng SVG với biến màu, để đổi theo nền: đá và mặt bàn `--foreground`, ghế `--muted-foreground`, ghế sáng `--primary`. Là hình trang trí (`aria-hidden`), vì tên app đã là chữ ngay bên dưới.
- **Khoảng trống** quanh logo ít nhất bằng bán kính mặt bàn, tức khoảng 1/7 chiều cao hình.
- **Ở trang chủ** hình nằm trong khung vuông 180 px (màn lớn: 180 x `--k`), co lại khi máy thấp, cách tên app 14 px.
- **Nhỏ nhất:** hình đầy đủ cao 40 px, bản kèm chữ cao 32 px (nằm ngang) và 72 px (xếp chồng). Nhỏ hơn thì dùng `app-icon-small.svg`, tới 16 px.
- **Không làm:** đổi màu ghế sáng theo phe, thay số phiến đá hay số ghế theo ván, xoay, kéo méo, thêm bóng hay viền, đặt trên ảnh, bịt kín lòng vòm (trông thành tên lửa), đổi bàn thành một chấm màu cam (giống logo khác).

### Khung màn hình

Mỗi màn là lưới ba phần: `top`, `body`, `acts`.

| Máy | Cách xếp |
| --- | --- |
| Điện thoại dọc | Ba phần chồng nhau, `body` lấy hết chỗ còn lại. Rộng tối đa 480, cao tối đa 900, nằm giữa |
| Điện thoại ngang (`wide`): ngang, cao tới 520 px **và** rộng từ 560 px | `top` và `acts` ở cột trái, `body` ở cột phải |
| Điện thoại dọc đang mở bàn phím (`low`): cao tới 460 px và hẹp hơn 560 px | Vẫn một cột như điện thoại dọc. Màn Người chơi bớt vài thứ, xem mục 5 |
| Màn lớn: rộng từ 700 px **và** cao trên 520 px | Xem mục dưới |
| Điện thoại, cao tới 600 px (kể cả điện thoại ngang rộng từ 700 px, cao tới 520 px) | Nút giữ 92 px, nút chính 48 px |
| Điện thoại, cao từ 760 px | Chữ, ghế, ô nhiệm vụ và lá bài lớn hơn |

Dùng container query theo khung màn, không theo cửa sổ.

**Bàn phím không bao giờ đổi số cột trên điện thoại.** Một số trình duyệt (Brave trên iPhone) thu khung khi bàn phím mở, nên điện thoại dọc thành rộng hơn cao; Safari thì giữ nguyên khung. Vì vậy `wide` cần thêm bề rộng từ 560 px, không chỉ nhìn hướng khung. Chưa giải quyết: máy tính bảng dọc đang mở bàn phím vẫn có thể thành hai cột.

### Màn lớn (máy tính bảng, máy tính)

Một luật cho mọi màn: `@container phone (width >= 700px) and (height > 520px)`. Nó không bao giờ trùng với `wide`, và không để hở khoảng nào: khung ngang cao 521 px đã là màn lớn. Khung hẹp hơn 700 px mà cao trên 520 px, hoặc hẹp hơn 560 px ở mọi chiều cao, dùng một cột như điện thoại dọc.

| Hình khung | Cách xếp |
| --- | --- |
| Cao hơn rộng (hoặc vuông) | Thứ tự như điện thoại, một cột rộng tối đa 680 px (840 px từ cỡ 900 x 1200) |
| Rộng hơn cao | Hai cột `minmax(300px, 5fr)` và `8fr`, rộng tối đa 1680 px. Trái: `top` ở trên, `acts` ở đáy, khoảng giữa để trống. Phải: `body` cao hết khung. **Riêng trang chủ không chia cột**, xem mục 5, Trang chủ |

- Không kéo dãn hàng hay nút để lấp chỗ trống. Danh sách và luật chơi rộng tối đa 720 px, nằm giữa cột.
- **Một hệ số `--k`** nhân cho chữ chung, ghế, ô nhiệm vụ, lá kết quả, logo trang chủ. Nút chính cao 52 x `--k`, tối đa 84. Dòng sau thắng dòng trước:

| Khung, từ cỡ | `--k` | Chữ chung nhỏ nhất |
| --- | --- | --- |
| Màn lớn bất kỳ | 1,15 | 18 px |
| Dọc, 700 x 820 | 1,35 | 18 px |
| Dọc, 900 x 1200 | 1,6 | 20 px |
| Ngang, 1200 x 700 | 1,35 | 18 px |
| Ngang, 1400 x 860 | 1,6 | 20 px |
| Ngang, 1700 x 1000 | 2 | 20 px |

- **Chữ cho cả bàn** dùng `--k`: tiêu đề, NV và ô nhiệm vụ, đội trưởng, số lần bác bỏ, tên ghế, số ở giữa bàn, kết quả, bảng cuối ván, lịch sử, luật chơi, chọn vai. Chữ nhỏ nhất tính ở cỡ chữ 100%, tăng theo cỡ chữ của người dùng. Ngoại lệ: dấu "2x", chữ lỗi dưới tên từ 15 px, và nút chuyển máy dưới nút giữ từ 18 px. Chưa thử đọc ở khoảng cách nào trên máy thật.
- **Chữ cho người đang cầm máy** giữ cỡ điện thoại (`--k: 1`): bảng bí mật, hai lá bài và lời nhắc bên cạnh, nút giữ, hộp hỏi lại.
- **Bí mật không phóng to.** Bảng tối đa 420 x 460, dòng mô tả dưới tên vai 16 px, cùng chỗ và cùng cỡ cho mọi vai và mọi độ dài tên. Hai lá bài nằm trong 420 px. Khung ngang: cả màn che và màn chọn lá rộng tối đa 1080 px, nằm giữa, nên bảng ở ngay cạnh nút giữ.

**Đổi cỡ cửa sổ, xoay máy giữa ván:** chỉ CSS đổi, không dựng lại màn, nên đội đang chọn, tên đang gõ và chỗ cuộn còn nguyên. Đang giữ để xem bí mật thì **che ngay** và phải nhấn lại từ đầu, vì nút đã rời khỏi tay. Đang giữ lá bài thì hủy, chưa nộp gì. Dùng `ResizeObserver` trên khung màn, đọc cỡ ban đầu ngay khi gắn. Luật này cho cả điện thoại.

### Chuột và bàn phím

- **Rê chuột** chỉ trong `@media (hover: hover) and (pointer: fine)`, đổi ngay, không chuyển động: nút chính và nút giữ pha 14% `--foreground`; nút viền và ghế đổi viền sang `--foreground`; nút biểu tượng có nền tròn `--card`; hàng công tắc có nền `--muted`. Không thông tin nào chỉ hiện khi rê chuột. Hai lá bài nhiệm vụ không đổi gì, để không làm nổi lá nào.
- **Focus** bằng bàn phím: viền 3 px `--ring`, cách 2 px. Ô tên dùng gạch dưới.
- **Giữ bằng chuột:** chỉ nút trái. **Giữ bằng Space hoặc Enter:** chặn hành động mặc định ở mọi `keydown`, kể cả `repeat`, để trang không cuộn; chỉ lần không `repeat` mới mở.
- **Che ngay** khi: thả, trượt khỏi nút, bấm Tab, bấm thêm một nút chuột khác, cửa sổ mất focus (`blur` của `window`, vì có trình duyệt không focus nút khi bấm chuột), trang bị ẩn, khung đổi cỡ. Dù đang giữ bằng chuột, ngón tay hay phím cũng vậy, và phải nhấn lại từ đầu mới mở. Với lá bài nhiệm vụ, cùng các việc đó hủy lần giữ, chưa nộp gì; bảng đầy đủ ở mục 5, Nộp lá.

## 3. Thành phần

Mỗi tên là một thư mục trong `src/components/`, trừ nơi ghi khác.

| Thành phần | Kích thước | Trạng thái |
| --- | --- | --- |
| `screen-frame` | Lưới `top`, `body`, `acts` ở trên | - |
| `app-header` | Cao 44. Nút trái, `h1` ở giữa, nút phải | Trái: rời ván hoặc quay lại. Phải: lịch sử hoặc để trống |
| `quest-track` | 5 ô tròn 36 (44 khi máy cao), nhãn dưới | Thành công: đặc, dấu tích. Thất bại: nét đứt, dấu x. Đang chơi: vòng `--primary`. Chưa tới: số người. Nhiệm vụ cần 2 lá Thất bại: nhãn "2x" ở góc, có chữ cho trình đọc màn hình. Ván đã xong: không ô nào đang chơi |
| `rejection-track` | Một dòng, 5 chấm 11 | 0-3: chữ nhạt. **4: dải đảo màu hết bề ngang, biểu tượng cảnh báo, câu "Thêm lần nữa, phe Ác thắng", và mặt bàn nứt.** 5: đủ chấm, bàn vỡ đôi |
| `seat-table` | Xem mục 4 | Giữa bàn là số đếm hoặc câu nhắc, `role="status"` |
| `seat` | Rộng 31,5% bàn, cao 44-66 | Thường. Đã chọn: nền `--primary`. Trong đội (khi bỏ phiếu): viền `--primary`. Từ chối: đảo màu. Không chọn được: nền trong, nét đứt, có dòng lý do, vẫn chạm được để nghe lý do |
| Huy hiệu ghế (trong `seat`) | Tròn 20, lệch lên trên 12 px | Trái: vương miện của đội trưởng. Phải: phiếu hoặc Tiên nữ. Có huy hiệu thì tên lùi xuống 8 px, không bao giờ chạm tên |
| `hold-cover` | Tên người, hình bàn, nút tròn 108 (92 hoặc 124), nút chuyển 44 | Che, đang giữ, đã xem (nút chuyển bật lên). Dùng cho xem vai, xem lại vai và Tiên nữ |
| `secret-panel` | Nền `--card`, bo 24, cao tối đa 380 (480 khi máy cao) | Một kiểu duy nhất cho mọi vai |
| `table-prompt` | Tiêu đề, một câu, hình bàn, nút chính | "Đặt máy giữa bàn", sau mỗi lần chuyền máy |
| `quest-card` | Lá để nộp: cao 120-220, hoa văn ngôi sao và chữ giống hệt nhau. Lá lật: rộng tối đa 68 (76), tỷ lệ 2:3 | Lá để nộp: chỉ một hình, đang giữ cũng không đổi. Lá lật: úp, thành công, thất bại |
| `hold-progress` | Vạch 6 px hết bề ngang, nằm dưới hai lá, trên dòng nhắc | Trống, đang chạy. Chạy từ giữa ra hai bên nên không chỉ về lá nào |
| `side-seal` | Dấu tròn 26, nền màu phe, biểu tượng 16 màu `--background`. Một cỡ cho cả hai phe, mọi ngôn ngữ và cỡ chữ | Thiện: `Shield`. Ác: `Skull`. Chỉ có biểu tượng, tên phe luôn là chữ thường đứng ngoài, cách 8. Chỉ ở màn công khai |
| `back-to-top` | Tròn 48, `ArrowUp`, góc dưới phải vùng cuộn, cách đáy 10 | Ẩn khi cuộn xuống, hiện khi cuộn lên, luôn ẩn khi `scrollTop` <= 400. Ẩn bằng `visibility: hidden` nên Tab bỏ qua. Luật đầy đủ ở mục 5, Luật chơi |
| `name-bar` | Một hàng cố định cao 44 trên nút chính: trạng thái bên trái, "+ Thêm" bên phải | Xem mục 5, Người chơi |
| `round-table` | Hình bàn ở màn che, mỗi người chuyền máy một chỗ ngồi | Chỗ đã xong tô `--muted-foreground`, xem mục 5 |
| `bottom-actions` | Nút phụ bên trái, nút chính lấy phần còn lại, cao 52 | - |
| `segmented` | Cao 44, một viên `--foreground` bo 22, hai lớp nhãn | Một mục đang chọn, không mục nào (viên ẩn), đang nhấn (viên thu vào 3 px mỗi cạnh), đang kéo. Xem "Kéo viên chọn" bên dưới. Lần đầu và khi đổi font, ngôn ngữ, cỡ máy: đo lại, đặt ngay, không chạy |
| `list-row` | Hàng tên cao 56, công tắc 56, kẻ trên 1 px | Sửa tên, đang gõ, có lỗi, đang gõ và có lỗi, đang kéo, công tắc |
| `rule-section` | `h2` 24, cách trên 22 | Danh sách vai, các bước, bảng, gạch đầu dòng |
| `dialog` | Rộng tối đa 380, lề 16, hai nút | `alertdialog`, mở ra thì focus vào nút an toàn, Esc là hủy |
| `components/ui/button` | - | `default`, `outline`, `destructive`; khi tắt: nền `--muted`, chữ `--muted-foreground` |

Quy tắc riêng:

- Tên trong ghế và màn che tính cỡ theo **độ dài dòng dài nhất**, không theo nấc. Ghế: `min(20px, (cao ghế - 8px) / 2.25, (rộng ghế - 9px) / (số ký tự x 0.53))`, tên được tách hai dòng ở dấu cách; ghế có huy hiệu thì trừ 12px thay cho 8px. Màn che: `min(60px, rộng / (số ký tự x 0.55))`.
- Viền focus 3 px `--ring`, cách 2 px. Riêng ô nhập tên dùng gạch dưới, xem mục 5.
- **Chạm hai lần không được bỏ qua một bước.** Mọi nút rời màn hoặc mở hộp thoại đều bỏ qua lần nhấn bắt đầu khi nút hiện ra chưa đủ 500 ms, kể cả nút quay lại, nút x, Lịch sử và các nút trong hộp thoại. Nút đổi ngôn ngữ ở trang chủ và phím Enter trong ô tên cũng theo 500 ms này.
  - Tính lúc nhấn xuống, không tính lúc thả: nhấn sớm rồi thả muộn vẫn bị bỏ qua. Áp dụng cho chạm, chuột, Enter và Space; phím đang giữ (`repeat`) không bấm nút. Nút không đổi hình, không trông như đang tắt.
  - **Ngoại lệ, 240 ms:** nút chuyển dưới nút giữ ("Chuyển cho", "Tiếp tục", "Trao Tiên nữ") và "Mở lá bài". Chúng được bấm rất nhiều lần, và bấm sớm không mất gì. 240 ms chỉ tính cho chạm và chuột; phím nhận ngay, trừ `repeat`.
  - Nút xác nhận của hộp thoại chỉ chạy một lần, dù bấm thêm lúc hộp thoại đang đóng.
  - **Không áp dụng** cho nút giữ, hai lá bài để nộp, và những gì chỉ đổi trong màn của nó: ghế, công tắc, tab, "Thêm", hoàn tác, đổi nền. Chấp nhận: vừa đóng hộp thoại, lần chạm thứ hai có thể bật tắt thứ đang thấy ở bên dưới.

### Kéo viên chọn

Một thành phần dùng cho cả ba chỗ: ngôn ngữ, Tên và Chỗ ngồi, Gợi ý và Cơ bản.

**Vị trí là hai motion value, `x` và `width`.** Mọi thứ khác suy ra từ chúng. Chữ nằm trên viên là một lớp nhãn thứ hai màu `--background`, `aria-hidden`, không nhận chạm, có `clip-path: inset(...)` tính từ `x` và `width` bằng `useTransform`. Nhờ vậy chữ đọc được ở mọi vị trí, kể cả khi viên nằm giữa hai mục. Lớp nhãn dưới là các nút thật, luôn màu `--muted-foreground`.

| Lúc | Hành vi |
| --- | --- |
| Nhấn xuống | Viên thu vào 3 px. Chưa chọn gì |
| Di chuyển ngang dưới 6 px rồi thả | Là một lần chạm, chọn như thường |
| Từ 6 px | Bắt đầu kéo: giữ con trỏ bằng `setPointerCapture`. Mép trái viên đi theo ngón tay 1:1, không ra khỏi khung |
| Bắt đầu trên viên | Giữ nguyên khoảng cách từ ngón tay tới mép viên |
| Bắt đầu trên nhãn khác | Viên lướt tới dưới ngón tay trong 160 ms, rồi bám theo |
| Chưa có mục nào (bộ vai tự chỉnh) | Viên hiện ra ngay dưới ngón tay |
| Hai mục rộng khác nhau | Bề rộng nội suy theo vị trí của viên giữa hai mục |
| Đang kéo | `aria-pressed`, nội dung và ngôn ngữ **không đổi** |
| Thả | Chọn mục có tâm gần tâm viên nhất, tính theo chỗ ngón tay đặt viên. Gọi `onChange` đúng một lần, viên đi tiếp từ chỗ đang đứng. Vẫn là mục cũ: viên về chỗ, không gọi gì |
| Sau khi kéo | Nuốt `click` theo sau, để không chọn hai lần |
| `pointercancel`, mất capture, Escape, ngón tay thứ hai | Về mục cũ, không chọn. Bộ tự chỉnh thì viên ẩn lại |
| Vuốt dọc | Trang cuộn: `touch-action: pan-y`. Khi đã kéo thì chặn `touchmove` bằng listener `{ passive: false }`, nếu không trình duyệt có thể đổi sang cuộn giữa chừng |
| Bàn phím | Không đổi |
| Giảm chuyển động | Vẫn bám ngón tay, khi thả thì tới chỗ ngay |

**Mất capture phải xét `event.target`.** Với ngón tay, trình duyệt tự giao con trỏ cho phần tử nằm dưới nó (chữ bên trong nút). Khi khung gọi `setPointerCapture`, chữ đó nhận `lostpointercapture` và sự kiện nổi lên khung. Chỉ xử lý khi `event.target === event.currentTarget`. Cùng quy tắc cho nút giữ xem vai và lá bài, nếu không ngón tay nhích nhẹ là màn bị che hoặc lần giữ bị hủy.

## 4. Quy tắc xếp ghế, 5-10 người

Một quy tắc cho mọi số người, ghế đi theo chiều kim đồng hồ bắt đầu từ trên bên phải:

1. Số hàng `rows = ceil(n / 2)`. Mỗi hàng hai ghế: bên phải đi xuống, rồi bên trái đi lên. Số lẻ thì người ở hàng cuối ngồi một mình, chính giữa.
2. Hàng chia đều chiều cao bàn: `top = (cao bàn - cao ghế) x row / (rows - 1)`.
3. Ngang theo hình bầu dục: `x = 16.7% + 17.5% x sqrt(1 - u²)`, với `u = 2 x row / (rows - 1) - 1`, tính từ tâm theo bề rộng bàn.
4. Cao ghế `clamp(44px, cao bàn / rows - 12px, 60px)` (66 khi máy cao). Ít người thì ghế cao hơn, nên 5 người không bị trống.
5. Bàn cao tối đa `min(112% bề rộng, 440px)`.

Ghế đứng yên suốt ván, không xoay theo đội trưởng, để người chơi nhớ vị trí.

## 5. Từng màn

### Trang chủ

Logo ở giữa, tên app bằng chữ bên dưới. Chưa có ván: một nút "Ván mới". Có ván lưu: "Chơi tiếp" là nút chính, kèm số người và nhiệm vụ; "Ván mới" và "Luật chơi" là hai nút phụ nằm cạnh nhau. Chưa có ván thì "Luật chơi" nằm dưới "Ván mới". Ván cũ chỉ mất khi bấm "Chia vai", và app hỏi trước. Ngôn ngữ và nền ở thanh trên. Đổi nền bằng hình tròn lan từ nút, xem mục 7.

Màn lớn, rộng hơn cao: một nhóm ở giữa màn, không chia cột. Từ trên xuống: logo, "Avalon", dòng giới thiệu, rồi các nút ngay bên dưới.

- Nút ngôn ngữ và nút nền ở hai góc trên của khung màn: `top` rộng hết khung, không giới hạn 1680 px.
- Lưới một cột, năm hàng: `auto minmax(0, 1fr) auto auto minmax(0, 1.3fr)`. `top` ở hàng 1, `body` hàng 3, `acts` hàng 4. Hai hàng trống đẩy nhóm vào giữa.
- Logo cao `min(180px * --k, 50cqh - 136px)`, `cqh` tính theo khung màn.
- Cột nút rộng `min(340px * --k, 520px)`, cách dòng giới thiệu 20 px x `--k`. Cách xếp nút bên trong như điện thoại.
- Có ván lưu hay không thì chỉ cột nút đổi.

### Luật chơi

Mở từ trang chủ, nút quay lại về trang chủ. Cả trang cuộn dưới tiêu đề. Thứ tự: lời mở đầu, các vai (theo phe), một nhiệm vụ theo bốn bước, bảng số người, thắng thua, Tiên nữ hồ, mẹo. Bảng lấy số từ `PlayerCountRules`; ô cần 2 lá Thất bại (`failsNeeded`) mang đúng nhãn "2x" của ô nhiệm vụ. Hai cột phe ghi bằng chữ "Thiện", "Ác". Mọi ô ở cột đó chừa sẵn chỗ cho nhãn để số thẳng hàng.

Nút `back-to-top` dùng ở đây và ở Lịch sử:

- Cuộn xuống: ẩn. Cuộn lên: hiện. `scrollTop` <= 400: luôn ẩn. Mở màn đã cuộn sẵn: ẩn.
- Đi chưa tới 8 px so với vị trí đã tính gần nhất thì bỏ qua.
- Bấm: ẩn ngay, cuộn mượt về đầu (giảm chuyển động: nhảy ngay), không hiện lại trong lúc đó. Người dùng cuộn xuống thì hết khóa.
- Bấm xong focus chuyển vào vùng cuộn. Cuối vùng cuộn chừa 72 px để nút không che dòng cuối.

### Người chơi

- Hai chế độ: **Tên** (sửa, xóa, thêm) và **Chỗ ngồi** (kéo bằng tay nắm, hoặc nút lên xuống). Tách ra để đủ chỗ cho nút 44 px trên máy rộng 320.
- 5-10 người. Còn 5 thì nút xóa tắt.
- **Thêm người ở một chỗ cố định.** Trên nút chính là một hàng cao 44: bên trái là trạng thái, bên phải là nút "+ Thêm" (`aria-label` "Thêm người"). Hàng này không dời khi thêm hay bớt, nên chạm liên tiếp một chỗ được. Trái: "7/10 người", "5/10 người, ít nhất 5", "Đủ 10 người". Đủ 10 thì nút ẩn bằng `visibility: hidden`, chỗ của nó để trống, chạm thêm không trúng gì. Ở tab Chỗ ngồi cũng vậy.
- Xóa không hỏi. Phần trái đổi thành một liên kết "Hoàn tác xóa Thảo" cho tới lần sửa kế tiếp, nút thêm vẫn ở chỗ cũ.
- **Thêm bằng chạm:** hàng mới hiện ra, danh sách cuộn tới, hàng sáng lên 700 ms. Không ô tên nào đang gõ thì **không** đặt focus, để bàn phím điện thoại không bật lên che nút. Đang gõ ở một ô thì ô mới nhận focus, bàn phím giữ nguyên. Nút không lấy focus khi chạm (`preventDefault` ở `mousedown`).
- **Thêm bằng bàn phím** (Enter hoặc Space, `event.detail === 0`): focus vào ô mới. Hoàn tác cũng theo quy tắc này. Thứ tự Tab: các tên, hoàn tác nếu có, thêm, "Chọn vai".
- **Vào màn khi mọi tên đều trống:** ô đầu nhận focus, một lần mỗi lần vào, cả trên điện thoại. Đã có tên nào thì không đặt focus. Rời ô đầu đó mà chưa gõ gì thì không báo "Chưa có tên".
- **"Ván mới" mở màn này và đặt focus vào ô đầu ngay trong cùng lần chạm** (`flushSync`), vì iOS chỉ bật bàn phím khi focus nằm trong lần chạm. Mở thẳng hoặc tải lại `/setup` thì không có lần chạm nào, nên trên iOS bàn phím không tự bật: người chơi chạm vào ô.
- **Giữ lại khi rời màn, tải lại hay mở lại app:** tên, thứ tự ghế và số người. Chia vai xong, vào lại vẫn thấy các tên đó. Hoàn tác xóa thì mất khi tải lại.
- **Bàn phím đang mở trên điện thoại dọc (`low`):** ẩn dòng "Theo chiều kim đồng hồ quanh bàn" và bỏ phần mờ dần ở mép dưới danh sách, để nhường chỗ cho các tên.
- **Hàng của tên đang gõ luôn nằm trong danh sách:** khi ô nhận focus và khi cửa sổ đổi cỡ (bàn phím mở sau focus), danh sách cuộn vừa đủ để thấy hàng đó. Chỉ cuộn danh sách, không dùng `scrollIntoView`, vì nó cuộn cả màn đang trượt vào.
- Ô trống có chữ gợi ý "Nhập tên" ("Enter name"): nét thường 400, `--muted-foreground`, để không lẫn với tên thật (nét 700). `aria-label` của ô vẫn là "Tên người số 1".
- Hàng mới chưa chạm tới thì chưa báo "Chưa có tên". Mỗi lần vào màn hoặc tải lại cũng tính lại từ đầu: ô trống chỉ báo khi bị bỏ trống trong lần vào này. Tên trùng và tên quá dài thì vẫn báo ngay.
- **Bàn phím:** Tab và Enter đi từ tên này sang tên kế. Nút x có `tabindex="-1"`. Muốn xóa người không cần chuột: Backspace hoặc Delete khi ô đang trống. Giữ phím để xóa chữ (`repeat`) không xóa người, và bỏ qua khi `isComposing`. Xóa xong focus sang tên trước (Backspace) hoặc tên kế (Delete). Enter ở tên cuối tới "Thêm người", hoặc nút chính khi đủ 10. Còn 5 người thì không xóa được.
- **Tên chưa kiểm tra có thể dài bất kỳ.** Mọi chỗ in nó (hàng, tab Chỗ ngồi, dòng hoàn tác) chỉ cắt TÊN bằng dấu ba chấm trên một dòng: tên `min-width: 0`, phần chữ còn lại và nút `flex: none`. Nút luôn hiện đủ. Trong `aria-label`, tên dài quá 14 ký tự được cắt còn 14 kèm "…".
- **Tên tối đa 14 ký tự, tính cả dấu cách**, đếm theo `NameLimits` (chữ người dùng nhìn thấy) sau khi chuẩn hóa NFC và bỏ dấu cách hai đầu. Từ 12 ký tự hiện bộ đếm "12/14". Quá 14: viền và chữ lỗi, nút chính tắt. Không dùng `maxLength`, không cắt chữ, không sửa giá trị khi đang gõ (`isComposing`), để Telex và VNI không bị phá.
- Hàng cao 56. Số, tên, bộ đếm và nút x cùng nằm trên một đường, cách mép trên 25 px, dù có lỗi hay không. Dòng lỗi có chỗ riêng bên dưới, đặt tuyệt đối, nên không đẩy gì. Không dùng padding để tạo chỗ cho lỗi.
- Ô đang gõ: gạch dưới 2 px `--ring`, không viền ba cạnh kia. Có lỗi: gạch 2 px `--destructive` kèm chữ. Vừa gõ vừa lỗi: gạch 4 px, nửa trên `--ring`, nửa dưới `--destructive`.
- Lỗi nằm ngay trong hàng, hàng không đổi chiều cao. Lỗi trống chỉ hiện sau khi rời ô hoặc bấm nút chính. Trùng tên không phân biệt hoa thường; báo ở người đứng sau.

### Chọn vai

- "Gợi ý" và "Cơ bản" là hai bộ có sẵn. Chỉnh tay công tắc thì không bộ nào sáng. Hai dòng tóm tắt luôn nói đúng bộ sẽ chia, mỗi dòng gồm dấu phe, "Thiện 6" đậm, rồi các vai. Các vai của hai dòng bắt đầu cùng một chỗ vì chung một lưới. Ở danh sách, dấu phe là một cột bên trái tên, dòng nhỏ mở đầu bằng tên phe: "Ác. Giống Merlin trong mắt Percival". Tiên nữ hồ không thuộc phe nào: cột dấu để trống, chữ vẫn thẳng hàng.
- Khi bấm công tắc, chỉ tên được thêm, bớt hoặc đổi số mới chuyển động. Dấu phe, tên phe và các tên còn lại giữ nguyên phần tử, không bao giờ mờ đi. Bấm Tiên nữ hồ không đổi gì ở tóm tắt.
- Đổi số người thì nạp lại bộ gợi ý, trừ khi người chơi đã chỉnh tay.
- Tải lại, mở lại app hay chia vai xong rồi vào lại: các vai đã chọn và Tiên nữ hồ vẫn như cũ.
- Chỗ nhắc cố định hai dòng. **Lời nhắc** (`SetupAdvices`): chữ nhạt, biểu tượng `Info`, nút vẫn bấm được. **Lỗi** (`SetupProblems`): chữ đậm màu `--destructive`, biểu tượng `TriangleAlert`, nút tắt. Có cả hai thì hiện lỗi.

### Xem vai và xem lại vai

- Nút: "Giữ / để xem" và "Thả / để che" ("Hold / to see", "Lift / to hide"), luôn ngắt dòng đúng chỗ đó bằng `\n` trong chuỗi và `white-space: pre-line`. Tiên nữ hồ dùng cùng chữ.
- Nhấn giữ: bảng bí mật hiện dần trong 180 ms. Bàn phím: giữ Space hoặc Enter.
- Thả ra, trượt khỏi nút (quá 12 px), chuyển app hay khóa máy: **xóa bí mật khỏi DOM ngay trong lệnh xử lý đó, trước khi chạy hiệu ứng nào**. Thay vào là một bảng trống cùng chỗ, rồi hình bàn hiện lên trên. Không bao giờ làm mờ hay trượt chính dòng chữ bí mật. Không dùng `AnimatePresence` cho bảng bí mật, vì nó giữ phần tử cũ tới hết hiệu ứng.
- Đang mở dở mà thả: che ngay như trên, bảng trống bắt đầu từ độ mờ đang có.
- Nút giữ thì ngược với lá bài: mọi `blur`, mọi lần nhấc tay trên nút đều che. Ngón tay thứ hai chạm chỗ khác có thể làm màn che lại sớm; che nhầm thì vô hại, lộ nhầm thì không. Sự kiện của phần tử khác không được nghe.
- Thời lượng, kiểu chạy và vị trí giống nhau cho mọi vai, mọi phe. Áp dụng cho xem vai, xem lại vai và Tiên nữ hồ.
- Danh sách có đủ mọi người còn lại theo thứ tự ngồi. Nhãn: "phe Ác", "đồng bọn", "Merlin?", "Merlin", "chưa rõ".
- Nút "Chuyển cho ..." chỉ bật sau khi người đó đã giữ xem ít nhất một lần. Người cuối: nút là "Tiếp tục", rồi tới "Đặt máy giữa bàn" có tên đội trưởng đầu tiên.
- Phe là hai chữ "Phe Thiện" hoặc "Phe Ác" ở dòng tên vai, kiểu chữ thường như các dòng dưới, bắt đầu đúng mép trái của cột nhãn, trong một ô rộng cố định. Không biểu tượng, không khung, không màu. Mô tả không nhắc lại phe.
- **Một cái bàn cho cả vòng chuyền máy.** Người đang cầm máy luôn ở dưới cùng, cạnh nút. Mỗi lần chuyển, bàn xoay đúng một ghế (`360 / n` độ) tiếp từ góc đang có, luôn một chiều, không đặt lại. Ghế của người đã xong được tô, nên thấy bàn đã nhích và còn mấy người. Chỉ tên và nút thay đổi; bàn là cùng một phần tử, lúc đang giữ chỉ ẩn đi. Góc là `-360 x số người đã xong / n`, không suy ra từ hiệu ứng. Chuyển nhanh thì bàn đi tiếp từ chỗ đang xoay. Dấu trên ghế chỉ nói ai đã xem, không nói gì về vai.
- Dòng mô tả đổi theo các vai có trong ván. Danh sách vai là công khai nên điều này không lộ gì. Mọi bản đều nằm trong khung cao đúng hai dòng:

| Vai | Ván có | Ván không có |
| --- | --- | --- |
| Merlin | Mordred: "trừ Mordred" | Không Mordred: "thấy hết phe Ác" |
| Percival | Morgana: hai người ghi "Merlin?" | Không Morgana: một người ghi "Merlin" |
| Morgana | Percival: "trông giống như Merlin" | Không Percival: "không có Percival để đánh lừa" |

- **Xem lại vai:** từ màn chọn đội, chạm ghế của mình, qua màn che như trên, nút dưới là "Tiếp tục", rồi về màn chọn đội. Lựa chọn đội đang dở được giữ nguyên.

### Chọn đội

- Chạm để chọn, chạm lại để bỏ. Đủ người mà chạm thêm thì giữa bàn nhắc "Đủ rồi, bỏ bớt một người trước".
- Nút chính nói còn thiếu mấy người, đủ thì thành "Bỏ phiếu". Không hỏi lại, vì bước đếm có nút dừng.

### Bỏ phiếu

1. Đếm 3, 2, 1, "Giơ!", mỗi nhịp 1 giây, tự sang bước sau. "Dừng, sửa đội" về màn chọn đội, giữ nguyên đội. `PROPOSE_TEAM` chỉ gửi khi đếm xong.
2. Mọi ghế bắt đầu là đồng ý. Chạm người từ chối, chạm lại để sửa. Giữa bàn là tỷ số.
3. "Chốt phiếu" hiện kết quả. `SUBMIT_VOTES` chỉ gửi khi rời màn kết quả, nên "Sửa phiếu" luôn dùng được. Tính kết quả bằng engine trên bản nháp, không viết lại luật trong UI.
4. Bị bác bỏ: dòng dưới tiêu đề là đội trưởng mới. Lần thứ 5: bàn vỡ đôi, nút "Xem kết quả".

### Nộp lá

- Màn che của từng người dùng cùng luật bàn xoay ở trên, mỗi người trong đội một ghế. Chạm "Mở lá bài" (không cần giữ, vì lá chưa chọn không phải bí mật).
- **Giữ một lá nửa giây để nộp.** Không có nút xác nhận, không lấy lại được; dòng nhắc nói điều này trước khi giữ.
- Hai lá giống hệt nhau: cỡ, màu, hoa văn, viền, kể cả lúc đang giữ. Chỉ khác chữ 18 px. Bên trái hay phải đổi ngẫu nhiên cho mỗi người, và giữ nguyên trong lượt của người đó.

| Trạng thái | Nhìn thấy |
| --- | --- |
| Chờ | Dòng nhắc cách nộp, vạch trống |
| Đang giữ | Vạch dưới hai lá chạy từ giữa ra, 500 ms. Lá không đổi gì |
| Thả sớm, trượt khỏi lá, chuyển app, khóa máy | Vạch về trống, "Chưa nộp lá nào". Không có gì được ghi |
| Phe Thiện giữ đủ lá Thất bại | Vạch về trống, chỉ dòng nhắc đổi chữ. Không có gì được ghi |
| Đã nộp | Màn che của người kế, hoặc "Đặt máy giữa bàn" nếu là người cuối |

- Lời từ chối cùng cỡ, màu và chỗ với mọi dòng nhắc khác. Từ chối hay không chỉ biết sau đủ 500 ms, như một lần nộp thật.
- **Ngón tay còn đè khi lá đã nộp không được bấm vào màn kế:** màn che mới chỉ nhận một lần nhấn bắt đầu trên chính nút đó, theo luật chạm hai lần ở mục 3. Không đặt focus vào nút "Mở lá bài" khi vừa sang màn.
- Bàn phím: giữ Space hoặc Enter.
- **Chỉ sự kiện của chính lần giữ đang chạy mới được hủy nó**, trừ Tab, nút chuột khác và các sự kiện của cả trang trong bảng. Một lần giữ gồm lá và ngón tay (`pointerId`) hoặc phím đã bắt đầu. Chỉ nhận một lần giữ một lúc. Cần test bằng thao tác thật:

| Sự kiện | Kết quả |
| --- | --- |
| `pointerup`, `pointercancel`, `lostpointercapture`, `pointermove` ra ngoài lá, cùng lá và cùng `pointerId` | Hủy |
| `keyup` của đúng phím, trên đúng lá | Hủy |
| `blur` của lá đang giữ bằng phím | Hủy |
| `blur` của lá đang giữ bằng ngón tay hoặc chuột | Chỉ hủy khi cả cửa sổ mất focus (`document.hasFocus()` là `false`). Ngón tay thứ hai chạm lá kia cũng gây `blur`, không được hủy |
| Tab hoặc Shift+Tab, dù đang giữ bằng chuột, ngón tay hay phím | Hủy. Nghe `keydown` ở `document`, vì lá đang giữ có thể không có focus |
| Bấm thêm một nút chuột khác nút trái, ở bất kỳ đâu | Hủy. Nghe `mousedown` ở `document`: khi một nút đang đè, nút thứ hai không tạo `pointerdown` |
| `blur` của `window`, `visibilitychange`, khung đổi cỡ | Luôn hủy |
| `pointerup`, `pointermove`, `keyup`, `blur`... của lá kia, ngón tay khác hoặc phím khác (trừ Tab) | Không đổi gì |
| Vừa bị từ chối hoặc thả sớm ở một lá, rồi giữ đủ lá kia | Nộp được. Lá cũ nhận `blur` ngay sau khi lá mới bắt đầu, không được hủy lá mới |
| Tab sang lá kia rồi giữ Space | Nộp được |

- Không rung, không tiếng, cho cả hai lá và cả hai phe.

### Kết quả nhiệm vụ

- Lá được dựng từ số lá Thất bại (`getFailCount`) và số người, rồi xáo bằng `Shuffle`. Không bao giờ đọc ai đã nộp lá nào. Không xếp lại theo loại lá.
- Lật tự động, không chạm từng lá. Chưa lật hết thì chưa nói kết quả, kể cả khi đã đủ lá Thất bại. Trong lúc lật, trình đọc màn hình và DOM chưa có mặt lá chưa lật.
- Nhiệm vụ cần 2 lá: dòng phía trên các lá luôn nói luật này.

### Tiên nữ hồ

- Người đã giữ: ghế nét đứt, chữ "đã giữ". Chạm vào thì giữa bàn nói lý do. Chọn xong hỏi lại một lần, vì không đổi được.
- Màn che của người giữ. Giữ nút thì thấy tên người kia, dưới là "Phe Thiện" hoặc "Phe Ác", rồi lời nhắc được nói dối. Tất cả canh trái, nên hai phe bắt đầu cùng chỗ.
- "Trao Tiên nữ", rồi "Đặt máy giữa bàn", nói Tiên nữ đang ở chỗ ai.

### Ám sát

- App không nói ai là phe Ác. Màn mở đầu có một câu hướng dẫn và nút "Tôi là Sát thủ".
- Chạm một ghế, "Chỉ ra", hỏi lại. Ghế của Sát thủ nhìn như mọi ghế khác, chạm vào thì giữa bàn từ chối.
- Kết quả hiện sau đúng 1,8 giây dù trúng hay trượt.

### Kết thúc

- Phe thắng và một câu lý do cho cả bốn cách kết thúc. Phe thắng đứng trên. Mỗi người: tên, vai, lá đã nộp ở từng nhiệm vụ. Người bị Sát thủ chọn có ghi chú.
- "Chơi lại cùng nhóm" giữ tên, chỗ ngồi và bộ vai, rồi chia lại. Nút x về trang chủ, không hỏi vì ván đã xong.

### Lịch sử

Mở từ màn chọn đội và các màn công khai, sang màn và quay lại như mọi màn khác. Nhiệm vụ mới nhất ở trên. Mỗi đội: ai dẫn, ai đi, tỷ số, ai từ chối. Tiên nữ: ai xem phe của ai. Không có lá của ai, không có phe.

### Hộp thoại

| Khi nào | Nút an toàn | Nút làm |
| --- | --- | --- |
| Rời ván | Ở lại | Về trang chủ |
| Chia ván mới khi có ván lưu | Để sau | Tạo ván mới (`destructive`) |
| Xem phe bằng Tiên nữ | Để sau | Xem phe |
| Ám sát | Để sau | Chốt (`destructive`) |

### Mở lại sau khi tải lại trang

Đang tạo ván, ở màn Người chơi hay Chọn vai: giữ tên, thứ tự ghế, số người, các vai đã chọn và Tiên nữ hồ. Không giữ hoàn tác xóa. Chỉ lưu bộ vai sẽ chia, không lưu ai giữ vai nào.

Đang chơi:

| Pha | Mở ở đâu |
| --- | --- |
| `REVEAL`, `QUEST` | Màn che của người kế tiếp chưa xong |
| `TEAM` | Màn chọn đội, chưa chọn ai |
| `VOTE` | Đánh dấu phiếu, mọi người đồng ý; "Đếm lại" nếu cần |
| `QUEST_RESULT` | "Đặt máy giữa bàn", rồi lật lại từ đầu |
| `LADY` | Chọn người |
| `LADY_RESULT` | Màn che của người giữ |
| `ASSASSINATION` | Màn mở đầu |
| `FINISHED` | Màn kết thúc |

## 6. Số lần chạm của một nhiệm vụ

Đội `k` người, `r` phiếu từ chối, được thông qua ngay: `k` chọn + 1 bỏ phiếu + `r` đánh dấu + 1 chốt + 1 đi nhiệm vụ + `2k` nộp lá (mở, giữ) + 1 lật lá + 1 tiếp tục = **`3k + 5 + r`**.

| Ván | Nhiệm vụ 1 | Đội lớn nhất |
| --- | --- | --- |
| 5 người | `k` = 2: 11-13 | `k` = 3: 14-16 |
| 10 người | `k` = 3: 14-18 | `k` = 5: 20-24 |

Đội bị bác bỏ tốn `k + 3 + r` lần chạm. Đã bỏ: màn "sẵn sàng bỏ phiếu" (1), chạm phiếu của từng người đồng ý, chạm để lật từng lá (`k`), nút xác nhận nộp lá (`k`).

## 7. Chuyển động

Chỉ dùng `transform`, `opacity` và màu; ngoại lệ duy nhất là bề rộng và `clip-path` của viên chọn. Dùng `motion` với `reducedMotion="user"`. Mỗi chuyển động có nút "Chạy lại" hoặc thử được ngay trong bản vẽ; nhóm "Chuyển động" gom các chuyển động chung. Thời lượng chỉ phụ thuộc điều công khai (số người, số lá), không bao giờ phụ thuộc vai, phe hay loại lá.

`out` = `cubic-bezier(.2,.8,.2,1)`, `in-out` = `cubic-bezier(.5,0,.2,1)`.

| Khoảnh khắc | Chuyển động, theo thứ tự | Khi giảm chuyển động |
| --- | --- | --- |
| Mở app | Chỉ ở trang chủ, chạy một lần khi mở app, quay lại trang chủ thì không chạy lại. Bảy phiến đá rơi 36 đơn vị của hình và rõ dần, từ chân lên đỉnh: 260 ms `out`, mỗi tầng cách 120 ms. Từ 560 ms bảy ghế hiện theo vòng bàn: từ 0,4 lên 1, 220 ms `out`, cách 55 ms. Xong ở khoảng 1,1 giây. Nút không chờ logo xếp xong, chỉ theo luật 500 ms ở mục 3 | Cả hình rõ dần 150 ms |
| Chuyền máy | Tên mới trượt lên 16 px và rõ dần, 320 ms `out`. Cùng lúc bàn xoay tiếp một ghế từ góc đang có, 480 ms `out`, và ghế vừa xong được tô, 240 ms `ease-out` | Tên rõ dần 150 ms, bàn tới góc mới ngay |
| Đổi nền | View Transition API, 500 ms `in-out`. Sang tối: nền MỚI lớn dần từ tâm nút ra góc xa nhất (`clip-path: circle`). Sang sáng: nền CŨ nằm trên, thu nhỏ về tâm nút. Tắt mọi `transition` khác trong lúc chạy. Bấm lần nữa khi đang chạy: bỏ đoạn còn lại, chạy chiều mới; luôn theo lần bấm cuối | Đổi ngay. Trình duyệt không có API cũng vậy |
| Nút lên đầu trang | Hiện và ẩn: rõ dần và trượt 8 px, 180 ms `ease-out` | Chỉ rõ dần |
| Giữ để xem | Bảng bí mật rõ dần và trượt lên 10 px, 180 ms `out`. Đọc được trước 200 ms | Rõ dần 100 ms |
| Thả ra | Chữ bí mật biến mất trong 0 ms. Bảng trống mờ đi 240 ms `ease-out`, hình bàn rõ dần và phóng từ 0,94 lên 1, 240 ms `out` | Che ngay, 0 ms |
| Đếm 3-2-1 | Mỗi số thu từ 1,25 về 1 và rõ dần, 200 ms `ease-out`, cách nhau 1000 ms | Số rõ dần 150 ms, cùng nhịp |
| Kết quả phiếu | Dấu phiếu hiện theo vòng bàn: mỗi dấu từ 0,6 lên 1, 200 ms, cách nhau 50 ms. Lúc 650 ms tỷ số đóng xuống từ 1,35 về 1, 280 ms `out`, tiêu đề rõ dần 200 ms. Được đi: viền bàn `--primary` | Tất cả rõ dần 150 ms, giữ độ trễ |
| Bác bỏ lần 5 | Như trên, rồi lúc 1000 ms bàn tách đôi: mỗi nửa dịch 9 px và nghiêng 3°, 600 ms `in-out`. Lúc 1500 ms hiện "Phe Ác thắng", 300 ms | Bàn đã vỡ sẵn, chữ rõ dần |
| Lật lá | Lá đầu lúc 500 ms, mỗi lá sau cách 800 ms, **lá cuối luôn chờ thêm 500 ms**. Mỗi lá xoay `rotateY` 180°, 450 ms `cubic-bezier(.45,0,.2,1)`. Lá cuối lật được 700 ms thì hiện kết quả, rõ dần 300 ms, nút chính bật | Mặt lá đổi bằng độ mờ 150 ms, cùng nhịp |
| Ám sát | Các ghế khác tối đi 300 ms. Ghế bị chọn đập hai nhịp, 1 lên 1,06, mỗi nhịp 600 ms. Lúc 1800 ms hiện câu trả lời, 200 ms. Trúng: ghế đảo màu. Trượt: ghế nét đứt | Không đập, câu trả lời vẫn hiện lúc 1800 ms |
| Kết thúc | Mười chỗ ngồi sáng dần theo vòng bàn, cách 60 ms, mỗi chỗ 200 ms. Tên phe trượt lên 16 px lúc 300 ms, 400 ms `out`. Ác thắng: bàn nứt đôi lúc 200 ms, 500 ms `in-out`, chỉ ghế phe Ác sáng | Mọi thứ rõ dần 150 ms |
| Giữ lá để nộp | Vạch `scaleX` 0 lên 1 từ giữa, 500 ms, đều tốc độ. Thả sớm: về 0 ngay | Vạch nhảy bốn nấc, cùng 500 ms |
| Sang màn kế | Màn mới trượt từ phải 32 px và rõ dần, 240 ms `out`. Màn cũ trượt sang trái 32 px và mờ đi, 160 ms | Rõ dần 150 ms |
| Quay lại | Như trên, ngược chiều | Rõ dần 150 ms |
| Hộp thoại | Lớp phủ rõ dần 160 ms. Hộp trượt lên 12 px, phóng từ 0,96 lên 1, 200 ms `out`. Đóng: mờ đi 120 ms | Rõ dần 150 ms, đóng 120 ms |
| Viên chọn (`segmented`), chạm | `x` và `width` 260 ms `out`, màu chữ đi theo viên. Từ không chọn: viên hiện tại chỗ, 160 ms, không trượt. Ở màn Người chơi, danh sách bên dưới trượt 16 px cùng chiều và rõ dần, 200 ms | Viên tới ngay, danh sách rõ dần 150 ms |
| Viên chọn, kéo | Nhấn: thu vào 3 px, 120 ms `ease-out`. Kéo: theo ngón tay, không trễ. Bắt đầu từ nhãn khác: lướt tới 160 ms `ease-out`. Thả hoặc hủy: về mục từ chỗ đang đứng, 260 ms `out` | Theo ngón tay, thả thì tới ngay |
| Chọn ghế | Nền và chữ đổi màu 160 ms, nhấn thì thu còn 0,97 trong 120 ms. Số ở giữa trượt lên 8 px và rõ dần, 160 ms `out` | Chỉ đổi màu, số rõ dần 150 ms |
| Nhiệm vụ tiến một bước | Dấu kết quả phóng từ 0,7 lên 1, 240 ms `out`. Cùng lúc vòng "đang chơi" trượt sang ô kế, 360 ms `in-out` | Dấu rõ dần 150 ms, vòng tới ngay |
| Đổi đội trưởng | Vương miện đi thẳng từ ghế cũ sang ghế mới, 360 ms `in-out`. Tên đội trưởng rõ dần 200 ms | Vương miện tới ngay, tên rõ dần 150 ms |
| Thêm người | Hàng mới trượt xuống 8 px và rõ dần, 200 ms `out`. Danh sách cuộn mượt tới hàng đó. Nền hàng từ `--card` về trong suốt, 700 ms `ease-out` | Rõ dần 150 ms, tới ngay, nền vẫn sáng 700 ms |
| Xóa người, hoàn tác | Hàng bị xóa trượt trái 16 px và mờ đi, 160 ms. Các hàng khác dồn lại 240 ms `out`. Danh sách đã đổi ngay khi bấm | Hàng mờ đi 150 ms, các hàng khác tới ngay |
| Kéo đổi chỗ | Hàng đang kéo bám ngón tay. Hàng bị vượt qua nhường chỗ 180 ms `out`. Thả ra: về đúng chỗ 180 ms | Các hàng nhường chỗ ngay |
| Tóm tắt ở chọn vai | Tên mới rõ dần 160 ms, tên bị bỏ mờ đi 120 ms, số đổi rõ dần 160 ms, tên còn lại dồn chỗ 160 ms `out` mà không mờ | Tên còn lại tới ngay |
| Lời nhắc ở chọn vai | Rõ dần 160 ms khi chữ đổi | 150 ms |
| Công tắc, nút | Núm trượt 160 ms `ease-out`. Nhấn nút thì thu còn 0,97 trong 120 ms. Nút bật hay tắt thì đổi màu 160 ms | Chỉ đổi màu |

Chuyển động không chặn thao tác: trạng thái đổi ngay khi bấm, hình chạy theo sau. Ngoại lệ là ba lúc hồi hộp (đếm phiếu, lật lá, ám sát): nút chính chờ tới khi chạy xong, còn "Dừng, sửa đội", "Sửa phiếu" và rời màn vẫn bấm được. Luật chạm hai lần ở mục 3 là chuyện khác: nó tính từ lúc nút hiện ra, không theo chuyển động.

## 8. Chữ trên màn hình

Khóa và nội dung để chép vào `src/i18n/locales/`. Hai file JSON phẳng đã có sẵn: [vi.json](design/screens/vi.json), [en.json](design/screens/en.json).

| Khóa | Tiếng Việt | English |
| --- | --- | --- |
| `play.roles.merlin` | Merlin | Merlin |
| `play.roles.percival` | Percival | Percival |
| `play.roles.servant` | Người hầu | Servant |
| `play.roles.assassin` | Sát thủ | Assassin |
| `play.roles.morgana` | Morgana | Morgana |
| `play.roles.mordred` | Mordred | Mordred |
| `play.roles.oberon` | Oberon | Oberon |
| `play.roles.minion` | Tay sai | Minion |
| `play.reveal.about.merlin` | Bạn thấy phe Ác, trừ Mordred. Đừng để lộ mình. | You see evil, except Mordred. Stay hidden. |
| `play.reveal.about.percival` | Người ghi "Merlin?" là Merlin hoặc Morgana. | A player marked "Merlin?" is Merlin or Morgana. |
| `play.reveal.about.merlin.withoutMordred` | Bạn thấy hết phe Ác. Đừng để lộ mình. | You see all of evil. Stay hidden. |
| `play.reveal.about.percival.withoutMorgana` | Bạn biết chắc ai là Merlin. Hãy che chở. | You know for sure who Merlin is. Protect him. |
| `play.reveal.about.morgana.withoutPercival` | Ván này không có Percival để bạn đánh lừa. | This game has no Percival for you to fool. |
| `play.reveal.about.servant` | Hãy lắng nghe, rồi tự tìm ra ai thuộc phe Ác. | Listen closely and work out who is evil. |
| `play.reveal.about.assassin` | Cuối ván, bạn là người chỉ ra ai là Merlin. | At the end, you name the player who is Merlin. |
| `play.reveal.about.morgana` | Với Percival, bạn trông giống như Merlin. | To Percival you look just like Merlin. |
| `play.reveal.about.mordred` | Merlin không biết bạn thuộc phe Ác. | Merlin does not know that you are evil. |
| `play.reveal.about.oberon` | Bạn và đồng bọn không nhận ra nhau. | You and the other evil players are strangers. |
| `play.reveal.about.minion` | Phá nhiệm vụ mà đừng để bị lộ. | Make quests fail without being noticed. |
| `play.reveal.known.evil` | phe Ác | is evil |
| `play.reveal.known.merlinOrMorgana` | Merlin? | Merlin? |
| `play.reveal.known.merlin` | Merlin | Merlin |
| `play.reveal.known.fellowEvil` | đồng bọn | my ally |
| `play.reveal.known.unknown` | chưa rõ | unknown |
| `play.cover.passTo` | Đưa máy cho | Pass the phone to |
| `play.cover.hold` | Giữ<br>để xem | Hold<br>to see |
| `play.cover.release` | Thả<br>để che | Lift<br>to hide |
| `play.cover.next` | Chuyển cho {{name}} | Pass to {{name}} |
| `play.team.title` | Chọn {{count}} người | Pick {{count}} players |
| `play.team.leader` | Đội trưởng: | Leader: |
| `play.team.picked` | đã chọn | picked |
| `play.team.full` | Đủ rồi, bỏ bớt một người trước | Full. Take one player off first |
| `play.team.missing` | Chọn thêm {{count}} | Pick {{count}} more |
| `play.team.vote` | Bỏ phiếu | Vote |
| `play.team.reviewRole` | Xem lại vai | My role |
| `play.track.quest` | NV {{n}} | Q{{n}} |
| `play.track.label` | Các nhiệm vụ | Quests |
| `play.track.success` | {{count}} người, thành công | {{count}} players, succeeded |
| `play.track.fail` | {{count}} người, thất bại | {{count}} players, failed |
| `play.track.now` | {{count}} người, đang chơi | {{count}} players, in progress |
| `play.track.next` | {{count}} người, chưa tới | {{count}} players, not started |
| `play.track.twoFails` | cần 2 lá Thất bại mới hỏng | fails only with 2 Fail cards |
| `play.rejected.count` | Bị bác bỏ {{count}}/5 | Rejected {{count}}/5 |
| `play.actions.leave` | Rời ván | Leave the game |
| `play.actions.history` | Lịch sử | History |
| `play.seat.leader` | đội trưởng | leader |
| `app.title` | Avalon | Avalon |
| `app.tagline` | Chơi quanh một bàn, chuyền tay một máy. | One table, one phone, passed around. |
| `home.continue` | Chơi tiếp | Continue |
| `home.saved` | {{count}} người, nhiệm vụ {{quest}} | {{count}} players, quest {{quest}} |
| `home.newGame` | Ván mới | New game |
| `home.replace.title` | Bỏ ván đang chơi? | Drop the saved game? |
| `home.replace.text` | Ván đang lưu sẽ mất khi bạn chia vai cho ván mới. | The saved game is lost once you deal roles for a new one. |
| `home.replace.confirm` | Tạo ván mới | Start a new one |
| `language.label` | Ngôn ngữ | Language |
| `theme.toLight` | Chuyển sang giao diện sáng | Switch to the light theme |
| `theme.toDark` | Chuyển sang giao diện tối | Switch to the dark theme |
| `common.back` | Quay lại | Back |
| `common.cancel` | Để sau | Not now |
| `common.continue` | Tiếp tục | Continue |
| `setup.names.title` | Người chơi | Players |
| `setup.names.hint` | Theo chiều kim đồng hồ quanh bàn | Clockwise around the table |
| `setup.names.modeNames` | Tên | Names |
| `setup.names.modeSeats` | Chỗ ngồi | Seats |
| `setup.names.mode` | Việc đang làm | What to change |
| `setup.names.input` | Tên người số {{n}} | Name of player {{n}} |
| `setup.names.placeholder` | Nhập tên | Enter name |
| `setup.names.remove` | Xóa {{name}} | Remove {{name}} |
| `setup.names.add` | Thêm | Add |
| `setup.names.drag` | Kéo {{name}} đến chỗ khác | Drag {{name}} to another seat |
| `setup.names.up` | Đưa {{name}} lên trước | Move {{name}} up |
| `setup.names.down` | Đưa {{name}} xuống sau | Move {{name}} down |
| `setup.names.count` | {{count}}/10 người | {{count}}/10 players |
| `setup.names.countMin` | {{count}}/10 người, ít nhất 5 | {{count}}/10 players, 5 at least |
| `setup.names.next` | Chọn vai | Choose roles |
| `setup.errors.nameEmpty` | Chưa có tên | Name missing |
| `setup.errors.nameTaken` | Trùng tên người khác | Name already used |
| `setup.errors.nameTooLong` | Tối đa 14 ký tự | 14 characters at most |
| `setup.errors.playerCount` | Cần 5-10 người để chơi. | You need 5-10 players. |
| `setup.errors.tooManyEvil` | Phe Ác chỉ có {{count}} chỗ. Tắt bớt một vai. | Evil has only {{count}} places. Turn a role off. |
| `setup.advice.morganaWithoutPercival` | Nên bật thêm Percival, nếu không Morgana không có tác dụng. Vẫn chơi được. | Better with Percival: without him Morgana has no effect. You can still play. |
| `setup.advice.percivalNeedsEvil` | Ván 5 người có Percival nên thêm Mordred hoặc Morgana. Vẫn chơi được. | With 5 players and Percival, add Mordred or Morgana. You can still play. |
| `setup.roles.title` | Chọn vai | Roles |
| `setup.roles.preset` | Bộ vai | Role set |
| `setup.roles.suggested` | Gợi ý | Suggested |
| `setup.roles.basic` | Cơ bản | Basic |
| `setup.roles.about.percival` | Thiện. Thấy Merlin và Morgana | Good. Sees Merlin and Morgana |
| `setup.roles.about.morgana` | Ác. Giống Merlin trong mắt Percival | Evil. Looks like Merlin to Percival |
| `setup.roles.about.mordred` | Ác. Merlin không thấy | Evil. Hidden from Merlin |
| `setup.roles.about.oberon` | Ác. Không biết đồng bọn | Evil. A stranger to the other evil players |
| `setup.roles.lady` | Tiên nữ hồ | Lady of the Lake |
| `setup.roles.ladyAbout` | Xem phe một người, hợp từ 7 người | Look at one side, best from 7 players |
| `setup.roles.start` | Chia vai | Deal roles |
| `play.table.place` | Đặt máy giữa bàn | Put the phone on the table |
| `play.reveal.done` | Mọi người đã xem vai xong. | Everyone has seen their role. |
| `play.reveal.start` | Chọn đội đầu tiên | Choose the first team |
| `play.review.title` | Ai xem lại vai? | Whose role? |
| `play.seat.tap` | Chạm vào một người | Tap a player |
| `play.review.done` | Đã xem lại vai xong. | The role is hidden again. |
| `play.review.back` | Về màn chọn đội | Back to the team |
| `play.rejected.last` | Thêm lần nữa, phe Ác thắng | One more and Evil wins |
| `play.seat.onTeam` | trong đội | on the team |
| `play.seat.approves` | đồng ý | approves |
| `play.seat.rejects` | từ chối | rejects |
| `play.vote.countdown` | Giơ ngón cái | Thumbs ready |
| `play.vote.now` | Giơ! | Now! |
| `play.vote.stop` | Dừng, sửa đội | Stop, change the team |
| `play.vote.title` | Ai từ chối? | Who rejects? |
| `play.vote.score` | đồng ý - từ chối | approve - reject |
| `play.vote.recount` | Đếm lại | Count again |
| `play.vote.confirm` | Chốt phiếu | Confirm votes |
| `play.vote.approved` | Đội được đi | Team approved |
| `play.vote.rejected` | Đội bị bác bỏ | Team rejected |
| `play.vote.fifth` | Bác bỏ lần thứ 5 | Fifth rejection |
| `play.vote.nextLeader` | Đội trưởng mới: | Next leader: |
| `play.vote.edit` | Sửa phiếu | Fix votes |
| `play.vote.goQuest` | Đi nhiệm vụ | Go on the quest |
| `play.vote.nextTeam` | Chọn đội mới | New team |
| `play.quest.open` | Mở lá bài | Open cards |
| `play.quest.progress` | Nhiệm vụ {{n}}, người {{index}} trong {{count}} | Quest {{n}}, player {{index}} of {{count}} |
| `play.quest.title` | Chọn một lá | Choose a card |
| `play.cards.success` | Thành công | Success |
| `play.cards.fail` | Thất bại | Fail |
| `play.quest.refused` | Phe Thiện phải dùng lá Thành công. Hãy giữ lá kia. | Good must play Success. Please hold the other card. |
| `play.quest.allPlayed` | Cả đội đã nộp lá. | The whole team has played. |
| `play.quest.turn` | Lật lá | Turn the cards |
| `play.result.title` | Nhiệm vụ {{n}} | Quest {{n}} |
| `play.result.turning` | Đang lật lá… | Turning the cards… |
| `play.result.success` | Thành công | Succeeded |
| `play.result.fail` | Thất bại | Failed |
| `play.result.failCount` | {{fails}} lá Thất bại trong {{count}} lá | {{fails}} Fail out of {{count}} cards |
| `play.result.twoNeeded` | Nhiệm vụ này cần 2 lá Thất bại mới hỏng | This quest needs 2 Fail cards to fail |
| `play.lady.title` | Tiên nữ hồ | Lady of the Lake |
| `play.lady.holder` | Người đang giữ: | Held by: |
| `play.lady.pick` | Chọn người để xem phe | Name a player |
| `play.lady.held` | đã giữ | held her |
| `play.lady.refused` | Người này đã từng giữ Tiên nữ | This player has held her already |
| `play.lady.look` | Xem phe | See the side |
| `play.lady.confirmTitle` | Xem phe của {{name}}? | See the side of {{name}}? |
| `play.lady.confirmText` | Xem xong, Tiên nữ sẽ sang tay {{name}}. | After that, {{name}} holds the Lady. |
| `play.lady.mayLie` | Khi kể lại, bạn có thể nói thật hoặc nói dối. | When you tell the table, you may lie or tell the truth. |
| `play.lady.passOn` | Trao Tiên nữ | Hand her over |
| `play.lady.nowHeld` | Tiên nữ giờ ở chỗ | The Lady is now with |
| `play.assassin.title` | Ám sát | Assassination |
| `play.assassin.intro` | Ba nhiệm vụ đã thành công. Phe Ác lộ diện và bàn công khai. Sát thủ cầm máy, chỉ ra ai là Merlin. | Three quests succeeded. Evil players step forward and talk openly. The Assassin takes the phone and names Merlin. |
| `play.assassin.start` | Tôi là Sát thủ | I am the Assassin |
| `play.assassin.pick` | Ai là Merlin? | Who is Merlin? |
| `play.assassin.self` | Sát thủ không tự chọn mình | The Assassin cannot pick this name |
| `play.assassin.name` | Chỉ ra | Name |
| `play.assassin.confirmTitle` | Chọn {{name}} là Merlin? | Is {{name}} Merlin? |
| `play.assassin.confirmText` | Chốt rồi là kết thúc ván, không đổi lại được. | This ends the game and cannot be changed. |
| `play.assassin.confirm` | Chốt | Name this player |
| `play.assassin.hit` | Đúng là Merlin | It was Merlin |
| `play.assassin.miss` | Không phải Merlin | It was not Merlin |
| `play.end.show` | Xem kết quả | See the result |
| `play.end.good` | Phe Thiện thắng | Good wins |
| `play.end.evil` | Phe Ác thắng | Evil wins |
| `play.end.reason.fiveRejections` | Năm đội bị bác bỏ trong một nhiệm vụ. | Five teams were rejected in one quest. |
| `play.end.reason.threeFailedQuests` | Ba nhiệm vụ đã thất bại. | Three quests have failed. |
| `play.end.reason.merlinAssassinated` | Sát thủ đã tìm ra Merlin. | The Assassin found Merlin. |
| `play.end.reason.merlinSurvived` | Sát thủ đoán sai, Merlin an toàn. | The Assassin was wrong. Merlin is safe. |
| `play.end.goodSide` | Phe Thiện | Good |
| `play.end.evilSide` | Phe Ác | Evil |
| `play.end.named` | bị Sát thủ chọn | named by the Assassin |
| `play.end.cards` | Nhiệm vụ {{n}}: {{card}} | Quest {{n}}: {{card}} |
| `play.end.noCard` | không đi | not on it |
| `play.end.again` | Chơi lại cùng nhóm | Play again together |
| `play.end.home` | Về trang chủ | Home |
| `play.history.title` | Lịch sử | History |
| `play.history.quest` | Nhiệm vụ {{n}} | Quest {{n}} |
| `play.history.now` | đang chơi | in progress |
| `play.history.success` | thành công, {{fails}} lá Thất bại | succeeded, {{fails}} Fail cards |
| `play.history.fail` | thất bại, {{fails}} lá Thất bại | failed, {{fails}} Fail cards |
| `play.history.try` | Đội {{n}}, {{name}} dẫn | Team {{n}}, led by {{name}} |
| `play.history.team` | Đội: | Team: |
| `play.history.approved` | Được đi {{yes}}-{{no}} | Approved {{yes}}-{{no}} |
| `play.history.rejected` | Bị bác bỏ {{yes}}-{{no}} | Rejected {{yes}}-{{no}} |
| `play.history.against` | Từ chối: | Against: |
| `play.history.lady` | Tiên nữ: {{holder}} xem phe của {{target}} | Lady: {{holder}} saw the side of {{target}} |
| `play.history.empty` | Chưa có đội nào được bỏ phiếu. | No team has been voted on yet. |
| `play.leave.title` | Rời ván này? | Leave this game? |
| `play.leave.text` | Ván đã được lưu. Bạn có thể chơi tiếp từ trang chủ. | The game is saved. You can continue it from the home page. |
| `play.leave.confirm` | Về trang chủ | Go home |
| `play.leave.cancel` | Ở lại | Stay |
| `side.good` | Thiện | Good |
| `side.evil` | Ác | Evil |
| `home.rules` | Luật chơi | How to play |
| `rules.title` | Luật chơi | How to play |
| `rules.intro` | Phe Thiện cần ba nhiệm vụ thành công. Phe Ác trà trộn vào để phá. Ai cũng nói, không ai phải nói thật. | Good needs three quests to succeed. Evil hides among them to stop it. Everyone talks, nobody has to tell the truth. |
| `rules.roles.title` | Các vai | The roles |
| `rules.roles.merlin` | Thấy phe Ác, trừ Mordred. Phải giấu mình tới cuối ván. | Sees evil, except Mordred. Must stay hidden to the end. |
| `rules.roles.percival` | Thấy Merlin và Morgana, không biết ai là ai. | Sees Merlin and Morgana, but not who is who. |
| `rules.roles.servant` | Không biết gì lúc đầu, phải lắng nghe và suy luận. | Knows nothing at first. Listens and works it out. |
| `rules.roles.assassin` | Biết đồng bọn, trừ Oberon. Cuối ván chỉ ra ai là Merlin. | Knows the other evil players, except Oberon. Names Merlin at the end. |
| `rules.roles.morgana` | Biết đồng bọn, trừ Oberon. Với Percival, trông giống Merlin. | Knows the other evil players, except Oberon. Looks like Merlin to Percival. |
| `rules.roles.mordred` | Biết đồng bọn, trừ Oberon. Merlin không thấy. | Knows the other evil players, except Oberon. Hidden from Merlin. |
| `rules.roles.oberon` | Không biết đồng bọn, đồng bọn cũng không biết. Merlin vẫn thấy. | Does not know the other evil players, nor they him. Merlin still sees him. |
| `rules.roles.minion` | Biết đồng bọn, trừ Oberon. | Knows the other evil players, except Oberon. |
| `rules.quest.title` | Một nhiệm vụ | One quest |
| `rules.quest.team.title` | Chọn đội. | Pick a team. |
| `rules.quest.team` | Đội trưởng chọn đủ số người, được chọn cả mình. | The leader picks the number of players needed, and may join in. |
| `rules.quest.vote.title` | Bỏ phiếu. | Vote. |
| `rules.quest.vote` | Cả bàn giơ ngón cái cùng lúc. Quá nửa đồng ý thì đội được đi. Hòa là bác bỏ, người kế tiếp làm đội trưởng. | Everyone shows a thumb at once. More than half must approve. A tie rejects, and the next player leads. |
| `rules.quest.quest.title` | Nộp lá. | Play cards. |
| `rules.quest.quest` | Từng người trong đội bí mật nộp một lá. Phe Thiện chỉ được nộp Thành công, phe Ác nộp lá nào cũng được. | Each team member secretly plays a card. Good may only play Success. Evil may play either. |
| `rules.quest.result.title` | Lật lá. | Turn the cards. |
| `rules.quest.result` | Một lá Thất bại là nhiệm vụ hỏng. Cả bàn chỉ biết có mấy lá, không biết của ai. | One Fail is enough for the quest to fail. The table learns how many, never whose. |
| `rules.table.title` | Số người mỗi đội | Team sizes |
| `rules.table.players` | Người | All |
| `rules.table.twoFails` | Nhiệm vụ này cần 2 lá Thất bại mới hỏng. | This quest needs 2 Fail cards to fail. |
| `rules.win.title` | Thắng thua | Winning |
| `rules.win.good` | Ba nhiệm vụ thành công và Sát thủ không tìm ra Merlin. | Three quests succeed and the Assassin does not find Merlin. |
| `rules.win.evil` | Khi một trong ba điều dưới đây xảy ra. | When any of the three things below happens. |
| `rules.win.fails` | Ba nhiệm vụ thất bại. | Three quests fail. |
| `rules.win.rejected` | Năm đội bị bác bỏ trong cùng một nhiệm vụ. | Five teams are rejected in the same quest. |
| `rules.win.assassin` | Ba nhiệm vụ đã thành công, nhưng Sát thủ chỉ đúng Merlin. | Three quests succeed, but the Assassin names Merlin. |
| `rules.lady.title` | Tiên nữ hồ (tùy chọn) | Lady of the Lake (optional) |
| `rules.lady.holder` | Người ngồi bên phải đội trưởng đầu tiên giữ Tiên nữ trước. Hợp với ván từ 7 người. | The player to the right of the first leader holds her first. Best from 7 players. |
| `rules.lady.look` | Sau nhiệm vụ 2, 3 và 4, người giữ bí mật xem phe của một người chưa từng giữ. Kể lại thật hay dối đều được. | After quests 2, 3 and 4, the holder secretly sees the side of a player who has never held her, and may lie about it. |
| `rules.lady.pass` | Người vừa bị xem phe giữ Tiên nữ tiếp theo. | The player who was looked at holds her next. |
| `rules.tips.title` | Mẹo | Tips |
| `rules.tips.talk` | Hỏi vì sao đội trưởng chọn từng người. Câu trả lời thường nói nhiều hơn lá bài. | Ask the leader why each player was picked. Answers often say more than cards. |
| `rules.tips.votes` | Xem lại lịch sử: ai từ chối đội nào, và khi nào. | Look back at the history: who rejected which team, and when. |
| `rules.tips.merlin` | Merlin nên gợi ý vừa đủ. Đoán đúng quá nhiều sẽ bị Sát thủ để ý. | Merlin should hint just enough. Being right too often draws the Assassin. |
| `rules.tips.evil` | Phe Ác có thể nộp Thành công để được tin, rồi phá sau. | Evil can play Success to earn trust, and strike later. |
| `play.quest.holdHint` | Giữ một lá nửa giây để nộp. Nộp rồi không lấy lại được. | Hold a card for half a second to play it. You cannot take it back. |
| `play.quest.holdEarly` | Chưa nộp lá nào. Hãy giữ đủ nửa giây. | Nothing played yet. Hold for the full half second. |
| `common.toTop` | Lên đầu trang | Back to top |
| `setup.names.addLabel` | Thêm người | Add a player |
| `setup.names.full` | Đủ 10 người | All 10 players |
| `setup.names.undo` | Hoàn tác xóa {{name}} | Undo removing {{name}} |
