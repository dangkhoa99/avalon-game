# Kịch bản chơi thử

Chơi trên app thật bằng trình duyệt, bằng thao tác chạm và giữ thật, ở cỡ điện thoại; nhóm I ở cỡ máy tính bảng và máy tính, thêm chuột và bàn phím. Kết quả mong đợi lấy từ luật ở [PLAN.md](PLAN.md) mục 1, không lấy từ code. Cách hiển thị lấy từ [DESIGN.md](DESIGN.md).

**Trạng thái:** `chưa chạy`, `đạt`, `lỗi: <mô tả>`, `đạt sau sửa: <commit>`. Sửa code xong thì chạy lại kịch bản bị lỗi và các kịch bản cùng nhóm.

Ký hiệu: T = lá Thành công, B = lá Thất bại, NV = nhiệm vụ. Tỷ số phiếu ghi đồng ý - từ chối.

## A. Ván trọn vẹn, đủ bốn cách kết thúc

| Mã | Ván | Diễn biến | Mong đợi | Trạng thái |
| --- | --- | --- | --- | --- |
| A1 | 5 người, bộ gợi ý | NV 1, 2, 3 thành công. Sát thủ chỉ đúng Merlin | Tới ám sát ngay sau NV 3, phe Ác thắng, lý do tìm ra Merlin | đạt |
| A2 | 5 người, bộ cơ bản | NV 1, 3 thất bại; NV 2, 4, 5 thành công. Sát thủ chỉ Người hầu | Chơi đủ 5 NV, phe Thiện thắng | đạt |
| A3 | 6 người, bộ gợi ý | NV 1, 2, 3 đều có 1 lá B | Phe Ác thắng ngay sau NV 3, không có ám sát | đạt |
| A4 | 7 người, bộ gợi ý | NV 1: năm đội bị bác bỏ | Phe Ác thắng ngay sau lần thứ 5, chưa ai nộp lá | đạt |
| A5 | 7 người, bộ gợi ý, Tiên nữ | NV 1-5 lần lượt T, B, T, B (2 lá B), T. Sát thủ chỉ Percival | Tiên nữ tới đúng 3 lần, phe Thiện thắng | đạt |
| A6 | 8 người, bộ gợi ý | NV 1, 2 thành công, NV 3 thất bại, NV 4 có đúng 1 lá B | NV 4 thành công, tới ám sát | đạt |
| A7 | 9 người, bộ gợi ý, Tiên nữ | NV 1, 2 thất bại, NV 3 thành công, NV 4 có 2 lá B | NV 4 thất bại, phe Ác thắng, không tới Tiên nữ lần 3 | đạt |
| A8 | 10 người, bộ gợi ý, Tiên nữ | Tỷ số 2-2 sau NV 4, NV 5 thất bại | Phe Ác thắng ở NV 5, không có ám sát | đạt |

## B. Số người, chia vai, ai thấy ai

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| B1 | Chia ván 5, 6, 7, 8, 9, 10 người | Số Thiện/Ác: 3/2, 4/2, 4/3, 5/3, 6/3, 6/4 | đạt |
| B2 | Xem số người cần chọn ở từng NV của mỗi cỡ bàn | Đúng bảng ở PLAN mục 1. Nhãn "2x" chỉ ở NV 4 từ 7 người | đạt |
| B3 | Merlin, ván có Mordred và Oberon | Thấy mọi người phe Ác kể cả Oberon, trừ Mordred | đạt |
| B4 | Merlin, ván không có Mordred | Thấy hết phe Ác | đạt |
| B5 | Percival, ván có Morgana | Hai người ghi "Merlin?", không biết ai là ai | đạt |
| B6 | Percival, ván không có Morgana | Một người ghi "Merlin" | đạt |
| B7 | 10 người: (a) Sát thủ, Morgana, Mordred, Oberon; (b) Sát thủ, 2 Tay sai, Oberon | Sát thủ, Morgana, Mordred, Tay sai thấy nhau, không thấy Oberon | đạt |
| B8 | Oberon và Người hầu | Mọi người đều "chưa rõ" | đạt |
| B9 | 5 người bật Morgana, rồi bật thêm Mordred. 7 người bật Morgana, Mordred, Oberon | Một vai Ác tùy chọn ở 5 người thì chia được; hai vai (và ba vai ở 7 người) báo lỗi quá nhiều vai Ác, không chia được | đạt |
| B10 | Morgana không có Percival; 5 người có Percival mà không có Mordred hay Morgana | Chỉ nhắc, vẫn chia được | đạt |
| B11 | Chia nhiều ván cùng một nhóm | Đội trưởng đầu tiên ngẫu nhiên, không luôn là một người | đạt |
| B12 | Bộ "Gợi ý" và "Cơ bản" ở 5-10 người | Đúng bảng bộ vai ở PLAN mục 2; Cơ bản chỉ có Merlin, Sát thủ, Người hầu, Tay sai | đạt |
| B13 | Câu mô tả vai khi ván thiếu Mordred, Morgana hoặc Percival | Đúng bảng ở DESIGN mục 5, Xem vai | đạt |

## C. Chọn đội và bỏ phiếu

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| C1 | Chọn thiếu người, rồi chạm thêm khi đã đủ | Thiếu thì chưa bỏ phiếu được; đủ thì từ chối người thừa | đạt |
| C2 | Đội có đội trưởng, và đội không có đội trưởng | Cả hai đều hợp lệ | đạt |
| C3 | Hòa phiếu: 6 người 3-3, 10 người 5-5 | Bị bác bỏ | đạt |
| C4 | Hơn đúng một phiếu: 5 người 3-2, 7 người 4-3 | Được đi | đạt |
| C5 | Bị bác bỏ 4 lần, đội thứ 5 được thông qua | Có cảnh báo sau lần 4, ván tiếp tục, NV sau đếm lại từ 0 | đạt |
| C6 | Đội trưởng là người cuối danh sách, đội bị bác bỏ | Đội trưởng mới là người đầu danh sách, vẫn NV đó | đạt |
| C7 | Sau một NV đã đi | Đội trưởng sang người kế, số bác bỏ về 0 | đạt |
| C8 | "Dừng, sửa đội", "Đếm lại", "Sửa phiếu" | Quay lại đúng bước, không tính thêm lần bác bỏ | đạt |

## D. Nộp lá và kết quả

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| D1 | Phe Thiện giữ lá Thất bại | Bị từ chối bằng dòng chữ, chưa ghi gì, nộp T vẫn được | đạt |
| D2 | Phe Ác nộp T, và phe Ác nộp B | Cả hai đều được | đạt |
| D3 | Oberon, Mordred, Morgana, Sát thủ, Tay sai nộp B | Đều được, vì đều là phe Ác | đạt |
| D4 | Thả tay sớm, trượt khỏi lá, đổi sang lá kia | Chưa nộp gì; lần giữ đủ sau đó nộp được | đạt |
| D5 | NV 4 với 1 lá B: 6 người và 7 người | 6 người thất bại, 7 người thành công | đạt |
| D6 | NV 4 với 2 lá B, từ 7 người | Thất bại | đạt |
| D7 | NV 5 với 1 lá B, từ 7 người | Thất bại | đạt |
| D8 | Màn kết quả | Chỉ có số lá B, không có ai nộp lá nào | đạt |

## E. Tiên nữ hồ

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| E1 | Người giữ đầu tiên, gồm trường hợp đội trưởng đầu tiên là người đầu danh sách | Người ngồi bên phải đội trưởng đầu tiên, tức là người ngay trước trong thứ tự ngồi; đội trưởng ở đầu danh sách thì người giữ ở cuối | đạt |
| E2 | Sau NV 1, 2, 3, 4 | Không tới sau NV 1, có tới sau NV 2, 3, 4 | đạt |
| E3 | Ván kết thúc hoặc tới ám sát sau NV 3 hoặc 4 | Không tới Tiên nữ nữa | đạt |
| E4 | Chọn chính mình, chọn người đã từng giữ | Đều bị từ chối, có nói lý do | đạt |
| E5 | Xem một người phe Thiện, một người phe Ác, và Mordred | Chỉ thấy phe, không thấy vai. Mordred là phe Ác | đạt |
| E6 | Sau khi xem | Người bị xem giữ tiếp; lịch sử ghi ai xem ai, không ghi kết quả | đạt |
| E7 | Ván không bật Tiên nữ | Không bao giờ tới Tiên nữ | đạt |

## F. Ám sát

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| F1 | Chỉ đúng Merlin | Phe Ác thắng | đạt |
| F2 | Chỉ Percival hoặc Người hầu | Phe Thiện thắng | đạt |
| F3 | Chỉ một đồng bọn | App vẫn nhận, tính là đoán sai, phe Thiện thắng (khác sách, xem PLAN mục 1). App không tự lộ người đó là phe Ác trước khi chốt | đạt |
| F4 | Sát thủ chỉ chính mình | Bị từ chối | đạt |

## G. Không lộ bí mật

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| G1 | Màn che của mọi lần chuyền máy | Màn hình, DOM và tên cho trình đọc màn hình không có vai, phe, lá bài | đạt |
| G2 | Thả tay, trượt khỏi nút, chuyển app lúc đang xem vai và đang xem phe | Bí mật mất ngay | đạt |
| G3 | Tải lại trang ở từng pha: xem vai, chọn đội, bỏ phiếu, nộp lá giữa chừng, kết quả, Tiên nữ, xem phe, ám sát, kết thúc | Không mất ván, mở lại đúng chỗ ở DESIGN mục 5, không về thẳng màn bí mật | đạt |
| G4 | Nút quay lại và đi tới của trình duyệt ở từng pha | Không hiện lại bí mật, không quay lại bước đã chốt | đạt |
| G5 | Chạm đúp "Chuyển cho ..." và giữ tay qua lúc đổi màn | Không mở nhầm vai hoặc lá của người kế | đạt |
| G6 | So màn xem vai của mọi vai | Cùng bố cục, cùng chiều cao, không màu phe | đạt |
| G7 | Lịch sử khi ván chưa xong | Không có vai, phe, hay ai nộp lá nào | đạt |
| G8 | Xem lại vai giữa lúc đang chọn đội | Đi qua màn che, đội đang chọn còn nguyên | đạt |
| G9 | Lá để nộp của nhiều người và nhiều lượt | Hai lá giống hệt nhau, chỉ khác chữ; bên trái hay phải ngẫu nhiên từng người; phe Thiện bị từ chối cùng kiểu dòng nhắc | đạt |
| G10 | Xem phe một người Thiện và một người Ác | Cùng bố cục, cùng vị trí chữ, không màu, không biểu tượng | đạt |

## H. Ngoài luật: tạo ván, lưu, hiển thị

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| H1 | Tên trống, trùng khác hoa thường, 14 và 15 ký tự | 14 ký tự hợp lệ; 15 ký tự, trống, trùng đều bị chặn, lỗi nói đúng lý do | đạt |
| H2 | Thêm tới 10, xóa về 5, hoàn tác | Không vượt giới hạn, hoàn tác đúng người đúng chỗ | đạt |
| H3 | Đổi chỗ ngồi rồi chia vai | Ghế quanh bàn, đội trưởng kế tiếp và người giữ Tiên nữ đầu tiên theo thứ tự mới | đạt |
| H4 | Rời ván, chơi tiếp, tạo ván mới khi có ván lưu | Chơi tiếp đúng chỗ; ván cũ chỉ mất sau khi xác nhận | đạt |
| H5 | Chơi lại cùng nhóm | Giữ tên, chỗ ngồi, bộ vai; vai chia lại; không còn gì của ván trước | đạt |
| H6 | Tắt mạng, mở lại bản build và chơi | Mở và chơi được | đạt |
| H7 | 10 người, tên 14 ký tự, 320x568 và 390x844, chữ 130%, hai nền, hai ngôn ngữ | Không tràn, không mất nút, đổi ngôn ngữ giữa ván không hỏng gì | đạt sau sửa: da81209 |
| H8 | Bật giảm chuyển động, chơi một nhiệm vụ | Chơi được, không kẹt ở đếm phiếu, lật lá, ám sát | đạt |
| H9 | Màn kết thúc của cả bốn cách | Đúng phe thắng, lý do, vai từng người, lá từng người ở mỗi NV, người bị Sát thủ chọn | đạt |
| H10 | Lịch sử giữa ván | Đúng đội trưởng, đội, tỷ số, người từ chối của từng đội; NV mới nhất ở trên | đạt sau sửa: 9ec2481 |
| H11 | Trang Luật chơi | Bảng số người và nhãn "2x" đúng PLAN mục 1; nút lên đầu trang đúng DESIGN | đạt |

## I. Máy tính bảng và máy tính

| Mã | Kịch bản | Mong đợi | Trạng thái |
| --- | --- | --- | --- |
| I1 | Một ván trọn vẹn 10 người có Tiên nữ ở 1440x900, chỉ dùng chuột | Chơi được hết ván, giữ nút bằng chuột trái; hai cột như DESIGN, không tràn | đạt |
| I2 | Một ván trọn vẹn 5 người ở 1366x620, chỉ dùng bàn phím | Tab tới được mọi nút cần dùng, viền focus luôn thấy, giữ bằng Space và Enter, trang không tự cuộn | đạt |
| I3 | Một ván 7 người ở 768x1024, chỉ dùng chạm | Một cột, mọi thứ lớn hơn điện thoại, không tràn | đạt |
| I4 | Đang giữ xem vai, xem lại vai, xem phe thì đổi cỡ cửa sổ hoặc xoay máy | Che ngay, bí mật rời khỏi trang; vẫn giữ tay cũng không mở lại, phải nhấn lại | đạt |
| I5 | Đang giữ lá bài thì đổi cỡ cửa sổ | Hủy, chưa nộp lá nào; giữ lại thì nộp được đúng một lá | đạt |
| I6 | Đang giữ bằng chuột hoặc phím thì Tab đi, chuyển cửa sổ, kéo chuột ra ngoài, bấm thêm chuột phải | Che ngay, lá đang giữ thì hủy; chuột phải không mở được gì | đạt |
| I7 | Đổi cỡ cửa sổ giữa lúc gõ tên, chọn đội, đánh dấu phiếu, đọc lịch sử | Tên, đội, phiếu, chỗ cuộn còn nguyên | đạt |
| I8 | So màn xem vai của mọi vai ở 1440x900 và 768x1024 | Bảng tối đa 420x460, cùng chỗ, cùng cỡ, không màu phe | đạt |
| I9 | Mọi màn ở 768x1024, 1024x768, 1366x768, 1366x620, 1280x560, 1440x900, 1920x1080 và ở mép 699x900, 700x521, 1280x520; 10 người, tên 14 ký tự, hai nền, hai ngôn ngữ, chữ 130% | Không tràn, không cắt chữ, không mất nút; trang chủ xếp giữa ở màn ngang | đạt |
| I10 | Mọi màn ở 320x568, 390x844 và 640x360 | Giống bản `a250f43`, trừ ô tên có chữ gợi ý | đạt |
| I11 | Vào màn tên khi chưa có tên, khi đã có tên, rồi rời đi khi chưa gõ | Chưa có tên: ô đầu có focus; đã có: không; rời đi không báo "Chưa có tên" | đạt |

## Kết quả

Ngày 2027-01-01: **80/80 đạt**, không có chỗ lộ bí mật, không sai luật. Nhóm A đến H (69 kịch bản) chơi đủ ở bản `a250f43`; nhóm I (11 kịch bản) chơi trong lúc làm màn lớn. Ở bản cuối `c4762c5` chơi lại I4, I5, I6, I9, I10, G1, G5, G8, một ván 10 người bằng chạm, một ván 5 người bằng chuột và phần mất mạng. Chơi bằng Chromium trên máy tính với thao tác chạm thật, hai người test độc lập với người viết code.

Lỗi tìm ra khi chơi thử, đều đã sửa và chạy lại:

| Lỗi | Sửa ở |
| --- | --- |
| Tab "Chỗ ngồi" tắt nút "Chọn vai" mà không nói vì sao | `ef3cabb` |
| Lịch sử của ván đã xong vẫn ghi "đang chơi" | `9ec2481` |
| Tiếng Anh ghi "1 Fail cards" | `2d9d51e` |
| Trình đọc màn hình đọc tiếng Anh khi kéo đổi chỗ | `623ea58` |
| Máy nằm ngang cắt mất mép huy hiệu của ghế hàng trên | `da81209` |
| Vừa đổi nền mà chạm nút khác thì mất chạm | `a250f43` |
| Màn lớn: nút "Chuyển cho" cao gần gấp đôi bản vẽ | `1b02d2f` |
| Dùng bàn phím không thấy đang đứng ở nút nào | `673275e` |
| Đang giữ bằng chuột mà Tab hoặc bấm nút chuột khác thì chưa che, chưa hủy | `627fa23` |
| Màn lớn: dải cảnh báo, tên, số ghế và dòng gợi ý bị cắt hoặc bị che | `c4762c5` |

Chưa kiểm tra: điện thoại thật, Safari, Firefox, trình đọc màn hình thật, gõ Telex hoặc VNI trên bàn phím điện thoại. Chuyển app và khóa máy một phần là giả lập. Một lần mất chạm "Chuyển cho" lúc đang viết code không lặp lại được sau khoảng 80 lần thử.
