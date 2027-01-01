# Avalon: luật chơi & kế hoạch

**Mục tiêu:** cả nhóm ngồi cùng bàn, chơi bằng **một máy chuyền tay**, không cần mạng, không tài khoản. App thay cho thẻ bài, người dẫn và bảng nhiệm vụ; thảo luận vẫn diễn ra ngoài đời.

Nguồn luật: **avalon-game.com** ([luật](https://avalon-game.com/vi/wiki/rules/), [vai](https://avalon-game.com/vi/wiki/roles/), [mở rộng](https://avalon-game.com/vi/wiki/expansions/)). Chủ dự án chốt: luật theo trang này, kể cả chỗ khác với bản in. Không tự thêm hay đổi luật.

## 1. Luật chơi

### Số người

| Người | Thiện | Ác  | NV 1 | NV 2 | NV 3 | NV 4 | NV 5 |
| ----- | ----- | --- | ---- | ---- | ---- | ---- | ---- |
| 5     | 3     | 2   | 2    | 3    | 2    | 3    | 3    |
| 6     | 4     | 2   | 2    | 3    | 4    | 3    | 4    |
| 7     | 4     | 3   | 2    | 3    | 3    | 4\*  | 4    |
| 8     | 5     | 3   | 3    | 4    | 4    | 5\*  | 5    |
| 9     | 6     | 3   | 3    | 4    | 4    | 5\*  | 5    |
| 10    | 6     | 4   | 3    | 4    | 4    | 5\*  | 5    |

\* Cần ít nhất 2 lá Thất bại thì nhiệm vụ mới thất bại. Mọi nhiệm vụ khác chỉ cần 1 lá.

### Vòng chơi

1. **Chọn đội:** đội trưởng (người đầu tiên ngẫu nhiên) chọn đúng số người theo bảng, được chọn cả mình.
2. **Bỏ phiếu:** mọi người cùng bỏ phiếu công khai. Phải quá nửa đồng ý, hòa là bác bỏ. Bị bác bỏ thì người kế tiếp theo chiều kim đồng hồ làm đội trưởng, vẫn nhiệm vụ đó. **Sau 4 lần bác bỏ trong cùng một nhiệm vụ, đội thứ 5 đi luôn, không bỏ phiếu.**
3. **Nhiệm vụ:** từng người trong đội bí mật chọn lá. Phe Thiện bắt buộc Thành công, phe Ác chọn lá nào cũng được. Chỉ công bố số lá Thất bại.
4. Đội trưởng chuyển sang người kế tiếp, số lần bác bỏ về 0.

### Kết thúc

- 3 nhiệm vụ thất bại: phe Ác thắng ngay.
- 3 nhiệm vụ thành công: sang Ám sát. App công khai vai của mọi người phe Ác, cả Oberon. Phe Ác bàn nhau rồi chọn **một** trong hai:
  - chỉ một người là Merlin;
  - khi có Cặp tình nhân: chỉ hai người là Tristan và Isolde, phải đúng cả hai.

  Đúng thì phe Ác thắng, sai thì phe Thiện thắng.

### Vai trong phiên bản đầu

| Vai       | Phe   | Nhìn thấy lúc đầu                                     |
| --------- | ----- | ----------------------------------------------------- |
| Merlin    | Thiện | Mọi người phe Ác, trừ Mordred (không biết vai cụ thể) |
| Percival  | Thiện | Merlin và Morgana, không biết ai là ai                |
| Tristan, Isolde | Thiện | Nhau. Luôn đi thành cặp |
| Người hầu | Thiện | Không gì cả |
| Morgana   | Ác    | Đồng bọn, trừ Oberon; hiện như Merlin với Percival    |
| Mordred   | Ác    | Đồng bọn, trừ Oberon; ẩn với Merlin                   |
| Oberon    | Ác    | Không gì cả; đồng bọn không biết, Merlin vẫn thấy     |
| Tay sai   | Ác    | Đồng bọn, trừ Oberon                                  |

Merlin luôn có mặt. Không có vai Sát thủ riêng: cả phe Ác cùng ám sát. Các vai khác bật/tắt được, chỗ trống lấp bằng Người hầu và Tay sai.

### Tiên nữ hồ (tùy chọn, hợp với 7 người trở lên)

- Người ngồi bên phải đội trưởng đầu tiên giữ trước.
- Sau nhiệm vụ 2, 3, 4 (nếu ván chưa kết thúc), người giữ xem **phe** của một người, rồi chuyển Tiên nữ cho người đó.
- Không được xem người đã từng giữ. Người giữ được nói dối về kết quả.

### Chưa đưa vào

Các vai và bản mở rộng khác của trang web (Lancelot, Guinevere, Giáo sĩ, Kẻ gây rối, Kẻ lừa lọc, Phù thủy, Excalibur, Thẻ âm mưu, Tiên nữ biển, Người đặt bẫy...) để sau, khi bản đầu đã chơi ổn.

## 2. Thiết kế cho một máy chuyền tay

Yêu cầu khó nhất là **không lộ bí mật** qua màn hình, thao tác hoặc thời gian cầm máy.

| Bước         | Cách làm                                                                                                     | Chống lộ                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Nhập tên     | Nhập theo **chiều kim đồng hồ** quanh bàn, kéo thả để đổi chỗ                                                | Thứ tự ngồi quyết định đội trưởng kế tiếp và người giữ Tiên nữ đầu tiên                                                                         |
| Xem vai      | Màn che "Đưa máy cho An" → giữ nút để xem vai và những người mình thấy → thả ra là che → chuyển người kế     | Mọi vai cùng bố cục, không đổi màu nền theo phe. Hai ứng viên của Percival xếp ngẫu nhiên                                                       |
| Chọn đội     | Máy để giữa bàn, chạm tên để chọn đủ số người                                                                | Công khai                                                                                                                                       |
| Bỏ phiếu     | App đếm 3-2-1, cả bàn cùng giơ ngón cái; sau đó chạm vào ai từ chối                                          | Không chuyền máy để bỏ phiếu: 10 người × tối đa 4 lần là quá chậm, mà phiếu vốn công khai                                                       |
| Đội thứ 5 | Bỏ qua bước bỏ phiếu, báo rõ đội này đi luôn | Công khai |
| Đi nhiệm vụ  | Chuyền máy trong đội, mỗi người có màn che riêng rồi chọn lá và xác nhận                                     | Ai cũng thấy đủ hai lá, vị trí đổi ngẫu nhiên mỗi lượt. Phe Thiện chọn Thất bại thì bị từ chối bằng dòng chữ nhỏ, không khóa nút sẵn             |
| Kết quả      | Lật từng lá, đã xáo                                                                                          | Chỉ hiện số lá Thất bại. Ai bỏ lá nào chỉ hiện sau khi ván kết thúc                                                                             |
| Tiên nữ hồ   | Chọn người công khai → màn che → người giữ xem phe                                                           | Nhắc rằng kết quả được nói dối                                                                                                                  |
| Ám sát | App hiện vai của phe Ác cho cả bàn. Phe Ác bàn công khai, chọn kiểu ám sát, chạm mục tiêu rồi xác nhận | Người phe Ác đã lộ nên không chọn được; không gợi ý gì về phe Thiện |
| Quên vai     | Nút "Xem lại vai" ở màn chọn đội, qua màn che của đúng người đó                                              | Cả bàn biết ai xem lại, không biết nội dung                                                                                                     |
| Tải lại trang | Ván lưu IndexedDB sau mỗi hành động đã xác nhận                                                             | Mở lại luôn về màn che, không bao giờ về thẳng màn bí mật                                                                                       |

App không chống được người cố tình mở máy xem trộm hoặc đọc dữ liệu trong trình duyệt. Chấp nhận, vì cả nhóm ngồi cùng bàn.

### Bộ vai mặc định (chỉnh tay được)

Lấy nguyên từ mục "Thiết lập vai được đề xuất" của trang web.

| Người | Phe Thiện | Phe Ác | Tiên nữ hồ |
| ----- | --------- | ------ | ---------- |
| 5 | Merlin, Percival, 1 Người hầu | Mordred, Morgana | Tắt |
| 6 | Merlin, Percival, 2 Người hầu | Mordred, Morgana | Tắt |
| 7 | Merlin, Percival, 2 Người hầu | Mordred, Morgana, 1 Tay sai | Bật |
| 8 | Merlin, Percival, 3 Người hầu | Mordred, Morgana, 1 Tay sai | Bật |
| 9 | Merlin, Percival, Tristan, Isolde, 2 Người hầu | Mordred, Morgana, 1 Tay sai | Tắt |
| 10 | Merlin, Percival, Tristan, Isolde, 2 Người hầu | Mordred, Morgana, Oberon, 1 Tay sai | Bật |

Nút "Cơ bản" chỉ dùng Merlin, Người hầu và Tay sai, cho nhóm mới.

Kiểm tra khi chỉnh tay:

- Số vai đặc biệt mỗi phe không vượt số chỗ của phe đó.
- Morgana cần Percival, vì không có Percival thì khả năng của Morgana vô dụng.
- Tristan và Isolde bật, tắt cùng nhau.

## 3. Engine

Reducer thuần TypeScript trong `src/game/`, không import React, cùng kiểu với undercover: `GameEngine.reduce({ state, action, rng })`, hành động sai pha thì ném `ApplicationError`.

```mermaid
stateDiagram-v2
  [*] --> reveal
  reveal --> team: mọi người đã xem vai
  team --> vote: đủ người
  vote --> team: bác bỏ
  team --> quest: đội thứ 5, không bỏ phiếu
  vote --> quest: quá nửa đồng ý
  quest --> questResult: cả đội đã nộp
  questResult --> team: chơi tiếp
  questResult --> lady: bật Tiên nữ, sau NV 2-4
  lady --> team: đã xem
  questResult --> assassinate: 3 thành công
  questResult --> finished: 3 thất bại
  assassinate --> finished
  finished --> [*]
```

- **State:** người chơi theo thứ tự ngồi, vai, chỉ số đội trưởng, lịch sử nhiệm vụ (mỗi đề xuất gồm đội trưởng, đội, phiếu từng người; lá đã nộp), người giữ và người từng giữ Tiên nữ, phe thắng kèm lý do.
- **Giá trị suy ra** (nhiệm vụ hiện tại, số lần bác bỏ, tỷ số) tính từ lịch sử, không lưu riêng.
- **`PlayerKnowledge.resolve({ state, playerId })`:** nơi duy nhất quyết định ai thấy gì. UI không tự suy vai.
- **Ngẫu nhiên:** mọi chỗ xáo đều nhận `rng` để test lặp lại được.

## 4. Kế hoạch triển khai

Mọi phase viết test trước, theo [rules/testing.md](rules/testing.md): luật chơi ở `src/__tests__/unit/`, màn hình ở `src/__tests__/dom/`. Dự án không dùng CI: `bun run verify` trên máy phải xanh trước mỗi commit.

| Phase | Nội dung                                                                                                          | Kiểm chứng                                                                                                                                                   |
| ----- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0 ✅  | Khung project, i18n, theme, PWA, test                                                                               | Đã xong                                                                                                                                                      |
| 1     | **Engine:** bảng số người, chia vai, `PlayerKnowledge`, reducer đủ các pha, gồm cả Tiên nữ hồ                            | Test `PlayerKnowledge` cho từng vai; hòa phiếu; đội thứ 5 đi luôn; NV 4 với 1 và 2 lá Thất bại ở 6 và 7 người; ám sát đúng/sai; mô phỏng ván ngẫu nhiên 5-10 người luôn kết thúc |
| 2     | **UI chơi được trọn ván:** `/setup` (tên, chỗ ngồi, vai), `/play` (mọi màn ở mục 2), lưu và tiếp tục ván           | Chơi hết ván 5 và 7 người trên viewport điện thoại; tải lại ở từng pha không lộ bí mật và không mất ván                                                      |
| 3     | Bảng lịch sử đội và phiếu, màn tổng kết lộ vai, chơi lại cùng nhóm                                                | Lịch sử không lộ lá của ai khi ván chưa xong                                                                                                                 |
| 4     | Trang `/rules` và `/settings`, đồng hồ thảo luận, âm thanh, hoạt ảnh, a11y                                         | Tắt mạng vẫn mở và chơi được; đủ EN/VI                                                                                                                       |
| 5     | Chơi thử với nhóm thật, chỉnh bộ vai mặc định. Sau đó mới cân nhắc Lancelot, Excalibur             | Phản hồi sau khi chơi                                                                                                                                        |

Làm Tiên nữ hồ trong engine từ Phase 1 vì nó thêm một pha vào luồng; chèn sau sẽ phải sửa lại máy trạng thái.

**Mang từ undercover sang** (chép rồi sửa theo lint của repo này, không tạo package chung): `Frame`, `AppHeader`, `ConfirmDialog`, `Avatar`, `NameInput`, `SortableMemberRow`, `idbStorage`, `useHydrated`, `useCountdown`, `sound`.

**Ngoài phạm vi:** chơi online, bot, tài khoản, chat, xếp hạng, Thẻ âm mưu, Tiên nữ biển, Người đặt bẫy và các vai tự chế của trang web.

## 5. Bản quyền

Chỉ dùng luật chơi. Chữ trong app tự viết, hình và biểu tượng tự làm; không lấy ảnh hoặc văn bản từ trang web hay bản in. "Avalon" trùng tên sản phẩm thương mại, nên cân nhắc đổi tên trước khi phát hành rộng.
