# Thiết kế Avalon: bàn tròn

Màn hình là mặt bàn nhìn từ trên xuống. Tên nằm đúng chỗ ngồi, chọn ai là chạm vào chỗ người đó đang ngồi.

- **Bản vẽ:** mở [design/screens/index.html](design/screens/index.html) bằng trình duyệt (cần mạng để tải font). Thanh trên cùng đổi nhóm, nền, cỡ máy, ngôn ngữ, tên dài, cỡ chữ và mức chuyển động. Tên biến màu trong đó là tên dùng trong code.
- **Luật và chống lộ:** [PLAN.md](PLAN.md). Khi hai file khác nhau, PLAN đúng.
- Bản vẽ là nguồn cho kích thước và chuyển động. File này ghi quy tắc và lý do.

## 1. Nguyên tắc

1. **Một việc, một màn, một nút chính.** Nút chính luôn nằm dưới cùng và luôn nhìn thấy. Nếu danh sách dài thì chỉ danh sách cuộn, mép dưới mờ dần để báo còn nữa.
2. **Trả lời ngay ba câu hỏi:** đang làm gì (tiêu đề), ai cầm máy (tên cỡ 60 px ở màn che), đội trưởng là ai (tên và vương miện ở ghế).
3. **Bí mật thì nhỏ và đều.** Chữ công khai to, chữ bí mật cỡ 14-20 px. Vai nào cũng cùng bố cục, cùng số dòng, cùng nền. Không biểu tượng vai, không màu phe.
4. **Sai thì sửa được.** Chạm lại để bỏ chọn, "Sửa phiếu" sau khi có kết quả, "Dừng, sửa đội" khi đang đếm, "Hoàn tác" sau khi xóa tên. Việc không lấy lại được thì hỏi trước.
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
| `--side-good` | `#9fd0f2` | `#134f7c` | Phe Thiện, chỉ ở màn kết thúc |
| `--side-evil` | `#ffab98` | `#93240f` | Phe Ác, chỉ ở màn kết thúc |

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

- `--side-good` và `--side-evil` chỉ dùng ở màn kết thúc, và luôn đi kèm chữ "Phe Thiện", "Phe Ác".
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
- Biểu tượng: `lucide-react`, nét 2, cỡ 24 trong nút 44 x 44, cỡ 13 trong huy hiệu ghế. Dùng: `X`, `History`, `ArrowLeft`, `Crown`, `ThumbsUp`, `ThumbsDown`, `Droplets`, `Check`, `Plus`, `GripVertical`, `ArrowUp`, `ArrowDown`, `Info`, `TriangleAlert`, `Sun`, `Moon`.
- Biểu tượng app đề xuất: [design/screens/icon.svg](design/screens/icon.svg), bàn tròn bảy chỗ, một chỗ sáng. Hình nằm trong vùng an toàn của icon maskable. Ngôi sao năm cánh ở giữa là năm nhiệm vụ.

### Khung màn hình

Mỗi màn là lưới ba phần: `top`, `body`, `acts`.

| Máy | Cách xếp |
| --- | --- |
| Dọc | Ba phần chồng nhau, `body` lấy hết chỗ còn lại. Rộng tối đa 480, cao tối đa 900, nằm giữa màn (tablet) |
| Ngang, cao dưới 520 px | `top` và `acts` ở cột trái, `body` ở cột phải |
| Cao dưới 600 px | Nút giữ 92 px, nút chính 48 px |
| Cao từ 760 px | Chữ, ghế, ô nhiệm vụ và lá bài lớn hơn |

Dùng container query theo khung màn, không theo cửa sổ.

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
| `quest-card` | Lá chọn: cao 120-220. Lá lật: rộng tối đa 68 (76), tỷ lệ 2:3 | Lá chọn: thường, đang chọn (vòng 3 px). Lá lật: úp, thành công, thất bại |
| `bottom-actions` | Nút phụ bên trái, nút chính lấy phần còn lại, cao 52 | - |
| `segmented` | Cao 44 | Một mục đang chọn, hoặc không mục nào (bộ vai tự chỉnh) |
| `list-row` | Cao ít nhất 52, kẻ trên 1 px | Sửa tên, có lỗi, đang kéo, công tắc |
| `dialog` | Rộng tối đa 380, lề 16, hai nút | `alertdialog`, mở ra thì focus vào nút an toàn, Esc là hủy |
| `components/ui/button` | - | `default`, `outline`, `destructive`; khi tắt: nền `--muted`, chữ `--muted-foreground` |

Quy tắc riêng:

- Tên trong ghế và màn che tính cỡ theo **độ dài dòng dài nhất**, không theo nấc. Ghế: `min(20px, (cao ghế - 8px) / 2.25, (rộng ghế - 9px) / (số ký tự x 0.53))`, tên được tách hai dòng ở dấu cách; ghế có huy hiệu thì trừ 12px thay cho 8px. Màn che: `min(60px, rộng / (số ký tự x 0.55))`.
- Viền focus 3 px `--ring`, cách 2 px.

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

Chưa có ván: một nút "Ván mới". Có ván lưu: "Chơi tiếp" là nút chính, kèm số người và nhiệm vụ; "Ván mới" là nút phụ. Ván cũ chỉ mất khi bấm "Chia vai", và app hỏi trước. Ngôn ngữ và nền ở thanh trên.

### Người chơi

- Hai chế độ: **Tên** (sửa, xóa, thêm) và **Chỗ ngồi** (kéo bằng tay nắm, hoặc nút lên xuống). Tách ra để đủ chỗ cho nút 44 px trên máy rộng 320.
- 5-10 người. Còn 5 thì nút xóa tắt, đủ 10 thì nút thêm tắt, dòng dưới nói lý do.
- Xóa không hỏi, dòng dưới hiện "Đã xóa Thảo, Hoàn tác" cho tới lần sửa kế tiếp.
- **Tên tối đa 14 ký tự, tính cả dấu cách**, đếm theo ký tự sau khi chuẩn hóa NFC và bỏ dấu cách hai đầu. Từ 12 ký tự hiện bộ đếm "12/14". Quá 14: viền và chữ lỗi, nút chính tắt. Không dùng `maxLength`, không cắt chữ, không sửa giá trị khi đang gõ (`isComposing`), để Telex và VNI không bị phá.
- Lỗi nằm ngay trong hàng, hàng không đổi chiều cao. Lỗi trống chỉ hiện sau khi rời ô hoặc bấm nút chính. Trùng tên không phân biệt hoa thường; báo ở người đứng sau.

### Chọn vai

- "Gợi ý" và "Cơ bản" là hai bộ có sẵn. Chỉnh tay công tắc thì không bộ nào sáng. Hai dòng tóm tắt luôn nói đúng bộ sẽ chia.
- Đổi số người thì nạp lại bộ gợi ý, trừ khi người chơi đã chỉnh tay.
- Chỗ nhắc cố định hai dòng. **Lời nhắc** (`SetupAdvices`): chữ nhạt, biểu tượng `Info`, nút vẫn bấm được. **Lỗi** (`SetupProblems`): chữ đậm màu `--destructive`, biểu tượng `TriangleAlert`, nút tắt. Có cả hai thì hiện lỗi.

### Xem vai và xem lại vai

- Nhấn giữ thì hiện ngay, thả ra, trượt khỏi, chuyển app hay khóa máy đều che ngay, **không có hiệu ứng**. Bàn phím: giữ Space hoặc Enter.
- Danh sách có đủ mọi người còn lại theo thứ tự ngồi. Nhãn: "phe Ác", "đồng bọn", "Merlin?", "Merlin", "chưa rõ".
- Nút "Chuyển cho ..." chỉ bật sau khi người đó đã giữ xem ít nhất một lần. Người cuối: nút là "Tiếp tục", rồi tới "Đặt máy giữa bàn" có tên đội trưởng đầu tiên.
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

- Màn che của từng người, chạm "Mở lá bài" (không cần giữ, vì lá chưa chọn không phải bí mật).
- Hai lá cùng cỡ, cùng màu, chỉ có chữ 18 px, không biểu tượng. Bên trái hay phải đổi ngẫu nhiên cho mỗi người, và giữ nguyên trong lượt của người đó.
- Chọn rồi vẫn đổi được, "Nộp lá này" mới là chốt. Chốt xong sang ngay màn che kế tiếp.
- **Từ chối kín đáo:** phe Thiện chọn Thất bại thì lá vẫn sáng, nút vẫn sáng như thường, chỉ dòng nhắc đổi chữ. Dòng nhắc lần nào chọn cũng đổi, cùng cỡ và màu, nên nhìn từ bên cạnh không biết là bị từ chối. Bấm nộp lúc đó không có gì xảy ra; đặt `aria-disabled`, không đổi hình.
- Không rung, không tiếng, không màn này dài hơn màn kia.

### Kết quả nhiệm vụ

- Lá được dựng từ số lá Thất bại (`getFailCount`) và số người, rồi xáo bằng `Shuffle`. Không bao giờ đọc ai đã nộp lá nào. Không xếp lại theo loại lá.
- Lật tự động, không chạm từng lá. Chưa lật hết thì chưa nói kết quả, kể cả khi đã đủ lá Thất bại. Trong lúc lật, trình đọc màn hình và DOM chưa có mặt lá chưa lật.
- Nhiệm vụ cần 2 lá: dòng phía trên các lá luôn nói luật này.

### Tiên nữ hồ

- Người đã giữ: ghế nét đứt, chữ "đã giữ". Chạm vào thì giữa bàn nói lý do. Chọn xong hỏi lại một lần, vì không đổi được.
- Màn che của người giữ, giữ nút để thấy "Linh thuộc phe ..." và lời nhắc được nói dối. Hai phe cùng bố cục và độ dài gần bằng nhau.
- "Trao Tiên nữ", rồi "Đặt máy giữa bàn", nói Tiên nữ đang ở chỗ ai.

### Ám sát

- App không nói ai là phe Ác. Màn mở đầu có một câu hướng dẫn và nút "Tôi là Sát thủ".
- Chạm một ghế, "Chỉ ra", hỏi lại. Ghế của Sát thủ nhìn như mọi ghế khác, chạm vào thì giữa bàn từ chối.
- Kết quả hiện sau đúng 1,8 giây dù trúng hay trượt.

### Kết thúc

- Phe thắng và một câu lý do cho cả bốn cách kết thúc. Phe thắng đứng trên. Mỗi người: tên, vai, lá đã nộp ở từng nhiệm vụ. Người bị Sát thủ chọn có ghi chú.
- "Chơi lại cùng nhóm" giữ tên, chỗ ngồi và bộ vai, rồi chia lại. Nút x về trang chủ, không hỏi vì ván đã xong.

### Lịch sử

Mở từ màn chọn đội và các màn công khai. Nhiệm vụ mới nhất ở trên. Mỗi đội: ai dẫn, ai đi, tỷ số, ai từ chối. Tiên nữ: ai xem phe của ai. Không có lá của ai, không có phe.

### Hộp thoại

| Khi nào | Nút an toàn | Nút làm |
| --- | --- | --- |
| Rời ván | Ở lại | Về trang chủ |
| Chia ván mới khi có ván lưu | Để sau | Tạo ván mới (`destructive`) |
| Xem phe bằng Tiên nữ | Để sau | Xem phe |
| Ám sát | Để sau | Chốt (`destructive`) |

### Mở lại sau khi tải lại trang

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

Đội `k` người, `r` phiếu từ chối, được thông qua ngay: `k` chọn + 1 bỏ phiếu + `r` đánh dấu + 1 chốt + 1 đi nhiệm vụ + `3k` nộp lá (mở, chọn, nộp) + 1 lật lá + 1 tiếp tục = **`4k + 5 + r`**.

| Ván | Nhiệm vụ 1 | Đội lớn nhất |
| --- | --- | --- |
| 5 người | `k` = 2: 13-15 | `k` = 3: 17-19 |
| 10 người | `k` = 3: 17-21 | `k` = 5: 25-29 |

Đội bị bác bỏ tốn `k + 3 + r` lần chạm. Đã bỏ: màn "sẵn sàng bỏ phiếu" (1), chạm phiếu của từng người đồng ý, chạm để lật từng lá (`k`). Giữ bước "nộp" vì đó là chỗ sửa chọn nhầm.

## 7. Chuyển động

Chỉ dùng `transform`, `opacity` và màu. Mỗi khoảnh khắc có nút "Chạy lại" trong bản vẽ. Thời lượng chỉ phụ thuộc điều công khai (số người, số lá), không bao giờ phụ thuộc vai, phe hay loại lá.

`out` = `cubic-bezier(.2,.8,.2,1)`, `in-out` = `cubic-bezier(.5,0,.2,1)`.

| Khoảnh khắc | Chuyển động, theo thứ tự | Khi giảm chuyển động |
| --- | --- | --- |
| Chuyền máy | Tên mới trượt lên 16 px và rõ dần, 320 ms `out`. Cùng lúc bàn xoay từ -36° về 0, 480 ms `out` | Tên rõ dần 150 ms, bàn đứng yên |
| Giữ và thả | Không có, 0 ms cả hai chiều | Như cũ |
| Đếm 3-2-1 | Mỗi số thu từ 1,25 về 1 và rõ dần, 200 ms `ease-out`, cách nhau 1000 ms | Số rõ dần 150 ms, cùng nhịp |
| Kết quả phiếu | Dấu phiếu hiện theo vòng bàn: mỗi dấu từ 0,6 lên 1, 200 ms, cách nhau 50 ms. Lúc 650 ms tỷ số đóng xuống từ 1,35 về 1, 280 ms `out`, tiêu đề rõ dần 200 ms. Được đi: viền bàn `--primary` | Tất cả rõ dần 150 ms, giữ độ trễ |
| Bác bỏ lần 5 | Như trên, rồi lúc 1000 ms bàn tách đôi: mỗi nửa dịch 9 px và nghiêng 3°, 600 ms `in-out`. Lúc 1500 ms hiện "Phe Ác thắng", 300 ms | Bàn đã vỡ sẵn, chữ rõ dần |
| Lật lá | Lá đầu lúc 500 ms, mỗi lá sau cách 800 ms, **lá cuối luôn chờ thêm 500 ms**. Mỗi lá xoay `rotateY` 180°, 450 ms `cubic-bezier(.45,0,.2,1)`. Lá cuối lật được 700 ms thì hiện kết quả, rõ dần 300 ms, nút chính bật | Mặt lá đổi bằng độ mờ 150 ms, cùng nhịp |
| Ám sát | Các ghế khác tối đi 300 ms. Ghế bị chọn đập hai nhịp, 1 lên 1,06, mỗi nhịp 600 ms. Lúc 1800 ms hiện câu trả lời, 200 ms. Trúng: ghế đảo màu. Trượt: ghế nét đứt | Không đập, câu trả lời vẫn hiện lúc 1800 ms |
| Kết thúc | Mười chỗ ngồi sáng dần theo vòng bàn, cách 60 ms, mỗi chỗ 200 ms. Tên phe trượt lên 16 px lúc 300 ms, 400 ms `out`. Ác thắng: bàn nứt đôi lúc 200 ms, 500 ms `in-out`, chỉ ghế phe Ác sáng | Mọi thứ rõ dần 150 ms |
| Công tắc, nút | Núm trượt 160 ms `ease-out`. Nút nhấn xuống 1 px | Không trượt |

Chạm trong lúc đang chạy không làm gì, trừ "Dừng, sửa đội", "Sửa phiếu" và rời màn.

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
| `play.reveal.about.merlin` | Phe Thiện. Bạn thấy phe Ác, trừ Mordred. Đừng để lộ mình. | Good side. You see evil, except Mordred. Stay hidden. |
| `play.reveal.about.percival` | Phe Thiện. Người ghi "Merlin?" là Merlin hoặc Morgana. | Good side. A player marked "Merlin?" is Merlin or Morgana. |
| `play.reveal.about.merlin.withoutMordred` | Phe Thiện. Bạn thấy hết phe Ác. Đừng để lộ mình. | Good side. You see all of evil. Stay hidden. |
| `play.reveal.about.percival.withoutMorgana` | Phe Thiện. Bạn biết chắc ai là Merlin. Hãy che chở. | Good side. You know for sure who Merlin is. Protect him. |
| `play.reveal.about.morgana.withoutPercival` | Phe Ác. Ván này không có Percival để bạn đánh lừa. | Evil side. This game has no Percival for you to fool. |
| `play.reveal.about.servant` | Phe Thiện. Hãy lắng nghe, rồi tự tìm ra ai thuộc phe Ác. | Good side. Listen closely and work out who is evil. |
| `play.reveal.about.assassin` | Phe Ác. Cuối ván, bạn là người chỉ ra ai là Merlin. | Evil side. At the end, you name the player who is Merlin. |
| `play.reveal.about.morgana` | Phe Ác. Với Percival, bạn trông giống như Merlin. | Evil side. To Percival you look just like Merlin. |
| `play.reveal.about.mordred` | Phe Ác. Merlin không biết bạn thuộc phe Ác. | Evil side. Merlin does not know that you are evil. |
| `play.reveal.about.oberon` | Phe Ác. Bạn và đồng bọn không nhận ra nhau. | Evil side. You and the other evil players are strangers. |
| `play.reveal.about.minion` | Phe Ác. Phá nhiệm vụ mà đừng để bị lộ. | Evil side. Make quests fail without being noticed. |
| `play.reveal.known.evil` | phe Ác | is evil |
| `play.reveal.known.merlinOrMorgana` | Merlin? | Merlin? |
| `play.reveal.known.merlin` | Merlin | Merlin |
| `play.reveal.known.fellowEvil` | đồng bọn | my ally |
| `play.reveal.known.unknown` | chưa rõ | unknown |
| `play.cover.passTo` | Đưa máy cho | Pass the phone to |
| `play.cover.hold` | Giữ để xem vai | Hold to see role |
| `play.cover.release` | Thả ra để che | Let go to hide |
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
| `common.undo` | Hoàn tác | Undo |
| `common.continue` | Tiếp tục | Continue |
| `setup.names.title` | Người chơi | Players |
| `setup.names.hint` | Theo chiều kim đồng hồ quanh bàn | Clockwise around the table |
| `setup.names.modeNames` | Tên | Names |
| `setup.names.modeSeats` | Chỗ ngồi | Seats |
| `setup.names.mode` | Việc đang làm | What to change |
| `setup.names.input` | Tên người số {{n}} | Name of player {{n}} |
| `setup.names.remove` | Xóa {{name}} | Remove {{name}} |
| `setup.names.removed` | Đã xóa {{name}} | Removed {{name}} |
| `setup.names.add` | Thêm người | Add a player |
| `setup.names.drag` | Kéo {{name}} đến chỗ khác | Drag {{name}} to another seat |
| `setup.names.up` | Đưa {{name}} lên trước | Move {{name}} up |
| `setup.names.down` | Đưa {{name}} xuống sau | Move {{name}} down |
| `setup.names.count` | {{count}} người, tối đa 10 | {{count}} players, 10 at most |
| `setup.names.countMin` | Cần ít nhất 5 người | At least 5 players |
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
| `setup.roles.good` | Thiện {{count}}: | Good {{count}}: |
| `setup.roles.evil` | Ác {{count}}: | Evil {{count}}: |
| `setup.roles.about.percival` | Thiện, thấy Merlin và Morgana | Good, sees Merlin and Morgana |
| `setup.roles.about.morgana` | Ác, giống Merlin trong mắt Percival | Evil, looks like Merlin to Percival |
| `setup.roles.about.mordred` | Ác, Merlin không thấy | Evil, hidden from Merlin |
| `setup.roles.about.oberon` | Ác, không biết đồng bọn | Evil, a stranger to the others |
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
| `play.quest.hint` | Chạm vào một lá. Chưa ai biết bạn chọn gì. | Tap a card. Nobody knows your choice yet. |
| `play.quest.chosenSuccess` | Bạn đang chọn lá Thành công. Còn đổi được. | You have picked Success. You can still change. |
| `play.quest.chosenFail` | Bạn đang chọn lá Thất bại. Còn đổi được. | You have picked Fail. You can still change it. |
| `play.quest.refused` | Phe Thiện phải dùng lá Thành công. Hãy đổi lá. | Good must play Success. Please change the card. |
| `play.quest.confirm` | Nộp lá này | Play this card |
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
| `play.lady.hold` | Giữ để xem phe | Hold to see side |
| `play.lady.good` | thuộc phe Thiện | is on the Good side |
| `play.lady.evil` | thuộc phe Ác | is on the Evil side |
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
