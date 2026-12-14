# Phù thủy chế thuốc: tài liệu thiết kế

> Bản chép từ tài liệu thiết kế (Claude Doc) Clair gửi ngày 14/12/2026, vì phiên trên claude.ai/code không mở được tài liệu gốc. Tài liệu gốc vẫn là bản chính; Clair sửa ở đó thì gửi lại để chép đè file này. Một số chỗ đã lỗi thời so với game: mục Đồ hoạ (giờ dùng thẳng hình ChatGPT, xem `CLAUDE.md`), Đợt 1 đã mở sẵn đủ 6 cây và 5 đời nồi.

Dec 12, 2026 · @Clair

## Tóm tắt game

Người chơi là một phù thủy độc ác muốn chiếm cả lục địa, nhưng chưa có tiền nên phải trồng cây lạ, chế thuốc đem bán để nuôi quân. Game chơi một mình trước, chạy trên trình duyệt (điện thoại, iPad, máy tính), nằm ở repo riêng.

Tên game: **Hex & Hustle** (tiếng Việt: Phù Thủy Tăng Ca), repo hex-and-hustle. Clair chốt 12/12.

Vòng chơi chính lặp lại mỗi ngày trong game:

1. Ra vườn gieo, tưới, thu cây lạ.
2. Vào lò bỏ nguyên liệu theo công thức để chế thuốc. Đúng thì ra thuốc, sai thì dễ hỏng hoặc nổ lò.
3. Mở tiệm bán thuốc cho khách trong thế giới phép thuật, lấy tiền.
4. Tiêu tiền vào trang bị, skill, lò mới, thuộc hạ.
5. Mang đội thuộc hạ và thuốc đi đánh chiếm vùng mới. Chiếm được thì mở cây, công thức, khách mới, quay lại bước 1 với đồ xịn hơn.

Cảm giác muốn có: vui, hơi lầy, ác mà dễ thương. Phù thủy ác nhưng vẫn phải chạy deadline kiếm tiền trả tiền sửa lò, nghe khổ mà hài. Thoại dùng kho tiếng lóng Gen Z của Clair.

## Thế giới và cốt truyện

Phù thủy bị đuổi khỏi Hội Pháp Sư, sống trong một căn chòi rách bên rìa đầm lầy, chỉ còn một cái nồi cũ và một mảnh vườn. Mục tiêu: chiếm lại từng vùng, cuối cùng chiếm thủ đô của Hội.

Cấu trúc truyện chia theo vùng. Mỗi vùng là một chương ngắn: vài đoạn thoại mở đầu, một trùm thủ vùng, đoạn kết khi chiếm xong. Thoại giữ giọng hài: phù thủy kiêu căng, thuộc hạ hay than lương thấp, khách bị chiếm vẫn phải mua thuốc nhưng càu nhàu.

Ví dụ: *“Ta sẽ thống trị lục địa này!” · Con quạ: “Dạ, nhưng tiền điện tháng này chưa đóng.”* hoặc *“Dạ, tăng lương cho tui đi rồi tính he!”*

Tên các nhân vật, vùng, phe đều tự đặt mới, không lấy từ game hay truyện nào có sẵn.

## 5 hệ khắc chế

Hệ chỉ dành cho thuộc hạ và quân địch. Cây và thuốc không có hệ: thuốc chỉ có chỉ số buff (tăng máu, tăng phép, khiên…) hoặc debuff (độc, làm chậm, giảm giáp…).

- **Vòng 3 hệ:** Lửa thắng Mộc, Mộc thắng Nước, Nước thắng Lửa.
- **Cặp đối đầu:** Ánh sáng và Bóng tối khắc lẫn nhau, đánh nhau bên nào cũng mạnh thêm.

Đánh vào hệ mình khắc thì gây thêm 50% sát thương, đánh vào hệ khắc mình thì bớt 30%. Ánh sáng đánh Bóng tối và ngược lại đều +50%.

| Hệ | Thắng | Thua | Thuộc hạ kiểu |
| --- | --- | --- | --- |
| Lửa | Mộc | Nước | Đánh mạnh, máu giấy |
| Mộc | Nước | Lửa | Gây độc, làm chậm |
| Nước | Lửa | Mộc | Chống chịu, hồi máu |
| Ánh sáng | Bóng tối | Bóng tối | Hỗ trợ, thanh tẩy |
| Bóng tối | Ánh sáng | Ánh sáng | Hút máu, nguyền rủa |

Mỗi vùng bản đồ có hệ quân thủ chính. Muốn chiếm vùng nhiều quân Lửa thì xếp thuộc hạ Nước, rồi mang thuốc buff hợp đội hình. Vườn nối với trận qua thuốc: vùng nào khó thì về trồng, chế đúng loại thuốc cần.

## Vườn cây lạ

Vườn là một khoảng đất ô vuông sau chòi, lúc đầu 3×3 ô, mua thêm đất mở rộng tới 8×8. Bấm vào từng ô đất để gieo, tưới, thu.

- **Gieo:** chọn hạt trong túi, bấm vào ô đất trống.
- **Lớn:** mỗi cây có thời gian lớn tính bằng phút thật (cây rẻ 2 phút, cây hiếm 30 phút). Tắt game cây vẫn lớn.
- **Chăm:** cây cần tưới; quên tưới thì lớn chậm một nửa chứ không chết, để không phạt người chơi bận.
- **Thu:** mỗi lần thu ra 1–3 nguyên liệu, có tỉ lệ nhỏ ra bản "Quý" (bán giá gấp 3, chế thuốc tăng tỉ lệ thành công).
- **Bán thẳng:** nguyên liệu bán được cho chợ với giá thấp. Đây là đường cứu khi nổ lò hết tiền.

Cây có cấp sao 1–5. Cây mới mở khi chiếm vùng mới, hoặc mua hạt từ lái buôn đi ngang qua (mỗi ngày bày 3 loại ngẫu nhiên).

Nâng cấp vườn: đất tốt hơn (lớn nhanh hơn), bù nhìn ma (tự tưới), nhà kính (trồng cây trái hệ, ví dụ cây Lửa ở vùng Nước). Về sau có thể giao thuộc hạ ra vườn làm thay.

## Lò chế thuốc

Lò là trái tim của game: công thức chỉ nói phần trăm đại khái, người chơi tự cân nguyên liệu, càng lệch càng dễ hỏng hoặc nổ.

### Cách bỏ nguyên liệu

Nồi có số ô cố định theo cấp lò (lò đầu 10 ô). Mỗi nguyên liệu bỏ vào chiếm 1 ô. Game tự tính phần trăm từ số ô: 5 Rong Đêm + 3 Sen Băng + 2 Nước Giếng = 50% / 30% / 20%. Nồi hiện màu nước đổi dần theo thứ đang bỏ, nhưng không hiện con số, để còn cảm giác đoán.

### Tờ công thức hiện dần

| Lần chế đúng | Tờ công thức ghi |
| --- | --- |
| 0 (mới có) | "Nhiều Rong Đêm, ít Sen Băng, chút nước" |
| 1–2 | "Rong Đêm khoảng 40–60%, Sen Băng 20–40%, Nước 10–30%" |
| 3 trở lên | "Rong Đêm 50%, Sen Băng 30%, Nước 20%" và đóng dấu Thành thạo |

### Kết quả theo độ lệch

Độ lệch = tổng chênh lệch phần trăm giữa nồi và công thức, chia đôi. Thiếu hẳn nguyên liệu chính tính như lệch rất nặng.

| Độ lệch | Ra đúng thuốc | Hỏng | Nổ lò |
| --- | --- | --- | --- |
| 0–10% | 92% | 6% | 2% |
| 11–25% | 55% | 27% | 18% |
| 26–50% | 15% | 45% | 40% |
| Trên 50% | 5% | 25% | 70% |

**Minigame tuỳ chọn:** bỏ nguyên liệu xong có thể chơi khuấy nồi, canh lửa. Làm đẹp thì kéo tỉ lệ về phía tốt thêm tới 10%, làm hỏng không bị phạt thêm. Luôn có nút Bỏ qua để chờ kết quả như bình thường.

- **Hỏng:** ra một lọ Bùn Thất Bại. Bán được 1 xu, hoặc dùng làm nguyên liệu cho vài thuốc độc quái dị.
- **Nổ lò:** mất hết nguyên liệu, lò mất độ bền, màn hình rung, phù thủy mặt đen xì, tóc dựng. Độ bền về 0 thì lò hư, phải trả tiền sửa mới chế tiếp. Hết tiền thì bán nguyên liệu ra chợ.
- **Nguyên liệu Quý** kéo tỉ lệ về phía tốt thêm 10%.

### Các đời lò

Có thể sở hữu nhiều lò để chế song song. Thuốc mạnh cần lò đời cao mới nấu được.

| Lò | Số ô | Độ bền | Điểm riêng |
| --- | --- | --- | --- |
| Nồi Đất Nung Cũ | 10 | 1 lần nổ | Lò khởi đầu, nổ một phát là vỡ |
| Nồi Sắt | 10 | 3 lần nổ | Lò đầu tiên mua được |
| Vạc Đồng | 10 | 5 lần nổ | Hiện số ô đã bỏ của từng loại |
| Lò Đá Đen | 20 | 8 lần nổ | Chia được phần trăm mịn hơn, chế 2 lọ một lần |
| Chảo Linh Hồn | 20 | 12 lần nổ | Nổ lò giảm một nửa |

### Công thức bí mật (đề xuất)

Một số công thức không có tờ. Người chơi bỏ bậy mà trúng thì ra thuốc hiếm, ghi vào sổ với dòng "Tình cờ phát minh". Thêm lý do để thử linh tinh dù biết dễ nổ.

## Khách mua thuốc và tiền

Tiệm mở cửa là khách từ từ ghé quầy, mỗi người cầm một đơn: cần thuốc gì, trả bao nhiêu, chờ được bao lâu. Giao đúng là lấy tiền, giao nhanh được thêm tiền bo.

| Kiểu khách | Cần gì | Nét riêng |
| --- | --- | --- |
| Lính đánh thuê | Hồi máu, tăng lực | Mua nhiều, trả đúng giá |
| Quý tộc mưu mô | Thuốc độc, thuốc ngủ | Trả gấp 3, dặn giữ bí mật |
| Dân làng | Thuốc chữa cảm, thuốc mọc tóc | Trả ít, thoại đáng yêu |
| Pháp sư đối thủ (cải trang) | Thuốc hiếm | Hay mặc cả, có khi là gián điệp |
| Dân vùng bị chiếm | Đủ loại | Mua nhưng càu nhàu, thoại hài |

- **Đơn đặt trước:** mỗi ngày có 3 đơn lớn trên bảng, người chơi biết trước để trồng và chế kịp.
- **Danh tiếng:** giao đúng làm tăng sao tiệm, sao cao thì khách giàu ghé nhiều hơn.
- **Bán thuốc hỏng** cho khách (lừa đảo, đúng chất phù thủy ác): lấy được tiền nhưng có tỉ lệ bị phát hiện, mất sao. Đã chốt giữ.

**Hai loại tiền:** Xu Vàng kiếm bằng bán thuốc, dùng mua gần như mọi thứ. Đá Linh Hồn kiếm bằng đánh chiếm, nhiệm vụ, đổi từ Xu Vàng với tỉ giá cao, dùng để summon. Chỉ có tiền trong game, không có nạp tiền thật.

## Phù thủy: trang bị, lực chiến, skill

Đầu game người chơi chọn 1 trong 6 ngoại hình phù thủy (3 nam, 3 nữ), đặt tên. Phù thủy cũng ra trận, đứng ở cuối đội hình như quân chủ. Thua trận khi phù thủy hết máu.

**Chỉ số:** Máu, Phép (sát thương), Giáp, Tốc. **Lực chiến** là một con số gộp tất cả chỉ số của phù thủy và đội hình, hiện trên bản đồ cạnh lực chiến của vùng địch để biết đủ sức đánh chưa.

**Trang bị (5 ô):** Mũ, Áo choàng, Gậy, Bùa hộ mệnh, Giày. Mỗi món mua bằng Xu Vàng, nâng cấp +1 đến +10. Đồ đổi hình phù thủy trên bản đồ (mũ đổi màu, gậy đổi đầu).

**Cây skill** chia 3 nhánh, mở bằng điểm skill nhận khi lên cấp:

| Nhánh | Skill ví dụ |
| --- | --- |
| Chiến | Mưa Lửa (đánh cả vùng), Xiềng Gai (trói địch 3 giây), Hút Máu |
| Lò | Bàn Tay Vàng (giảm nổ lò 10%), Mũi Thính (nồi báo khi lệch quá 25%), Chế Đôi |
| Buôn | Miệng Ngọt (khách trả thêm 10%), Phân Bón Đen (cây lớn nhanh), Giảm Giá Summon |

Skill có cấp 1–5. Nhánh Lò và Buôn làm cho “phù thủy bán mình cho tư bản” thành một lối chơi thật, không chỉ là câu đùa.

**Thuốc ra trận:** mang tối đa 3 loại thuốc vào trận, mỗi loại vài lọ. Trong trận bấm ném vào đồng đội (hồi máu, khiên) hoặc địch (độc, nổ).

## Trận đánh chiếm

Trận kiểu thủ thành lộn ngược: người chơi xếp quân trước, bấm bắt đầu, hai bên tự đánh. Người chơi chỉ can thiệp bằng skill phù thủy và ném thuốc.

**Sân trận:** lưới 5 hàng × 9 cột, nhìn ngang. Quân mình xếp vào 3 cột bên trái, địch đi từ bên phải sang theo từng đợt. Giữ được qua hết các đợt rồi hạ trùm là chiếm được vùng.

**Vai trò quân:**

- **Chắn:** máu trâu, đứng hàng đầu chặn đường.
- **Đánh xa:** bắn dọc hàng của mình.
- **Đánh vùng:** gây sát thương ô xung quanh.
- **Hỗ trợ:** hồi máu, tăng lực cho ô bên cạnh.

**Giới hạn:** mỗi trận mang tối đa 6 quân (nâng dần lên 10 theo cấp phù thủy). Mỗi quân tốn điểm triệu hồi để đặt, điểm hồi dần theo thời gian, nên có thể thả thêm quân giữa trận.

**Thắng thua:** thắng được Xu, Đá Linh Hồn, nguyên liệu hiếm và 1–3 sao tuỳ số quân còn sống. Thua không mất gì ngoài thuốc đã dùng, để không nản.

**Giữ đất:** vùng đã chiếm thỉnh thoảng bị nổi loạn, phải về đánh một trận ngắn để giữ. Đây là chỗ sẵn khung cho chế độ bạn bè tấn công thành của nhau sau này.

## Thuộc hạ và banner summon

Thuộc hạ có 3 bậc hiếm R, SR, SSR, gọi bằng Đá Linh Hồn qua banner. Chỉ có tiền trong game nên cứ để tỉ lệ rộng rãi cho vui.

**Luật banner (đề xuất):**

- 1 lượt = 100 Đá, 10 lượt = 900 Đá và chắc chắn có ít nhất 1 SR.
- Tỉ lệ: R 75%, SR 22%, SSR 3%.
- Bảo hiểm: 60 lượt chưa ra SSR thì lượt 60 chắc chắn SSR.
- Banner giới hạn đổi theo vùng vừa chiếm, có một nhân vật SSR nổi bật tăng tỉ lệ.
- Trùng nhân vật thì thành mảnh, đủ mảnh thì lên sao (mạnh hơn, đổi khung chân dung).

Thuộc hạ lên cấp bằng cách đánh trận hoặc cho uống thuốc kinh nghiệm (lại nối về lò).

### Danh sách nhân vật gợi ý

Bản nháp để Clair sửa, xóa, thêm thẳng vào bảng. 3 nhân vật đầu có sẵn từ đầu game, không cần summon.

| Tên | Hệ | Bậc | Vai | Trông thế nào | Tính cách, câu cửa miệng |
| --- | --- | --- | --- | --- | --- |
| Quạ Mỹ | Bóng tối | Có sẵn | Hỗ trợ | Con quạ đen đeo kính một mắt | Thư ký, giữ sổ sách: "Tiền đâu mà xâm lăng?" |
| Bù Bì | Mộc | Có sẵn | Chắn | Bù nhìn rơm vá, cây chỉa ba | Trung thành, nói chậm |
| Nháy | Lửa | Có sẵn | Đánh xa | Đốm lửa nhỏ có mắt | Nhát nhưng hay nóng |
| Ma Chổi | Ánh sáng | R | Hỗ trợ | Cây chổi biết bay, đuôi lấp lánh | Nghiện dọn dẹp |
| Nấm Lùn | Mộc | R | Đánh vùng | Nhóm 3 cây nấm tím | Phất bào tử khi sợ |
| Ếch Sương | Nước | R | Chắn | Ếch xanh đội lá sen | Lười, chỉ muốn ngủ |
| Dơi Nợ | Bóng tối | R | Đánh xa | Dơi nhỏ ôm túi tiền | Đi đâu cũng đòi nợ |
| Không Đầu | Lửa | SR | Chắn | Kỵ sĩ giáp rỗng, đầu cầm tay | Lịch sự quá mức |
| Buôn Rắn | Mộc | SR | Hỗ trợ | Nửa người nửa rắn, đeo bàn tính | Giảm giá khi đứng trận |
| Cô Băng | Nước | SR | Đánh xa | Cô gái tóc băng, khoanh tay | Lạnh lùng, thèm trà sữa |
| Chuông Gió | Nước | SR | Hỗ trợ | Tiên nhỏ trong chuông thủy tinh | Hay hát lạc điệu |
| Nến Thánh | Ánh sáng | SR | Đánh vùng | Cây nến cao có mặt hiền | Hay giảng đạo, bị cả đội né |
| Hoàng Hậu Tro | Lửa | SSR | Đánh vùng | Nữ hoàng vương miện than đỏ | Kiêu ngạo, coi phù thủy là đối thủ |
| Rễ Cổ Thụ | Mộc | SSR | Chắn | Cây cổ thụ biết đi | Chậm, hiền, cực trâu |
| Thủy Thần Nhỏ | Nước | SSR | Hỗ trợ | Đứa bé cưỡi cá voi mây | Tinh nghịch, hồi máu cả đội |
| Thiên Sứ Lạc Đường | Ánh sáng | SSR | Hỗ trợ | Thiên sứ một cánh, cầm bản đồ ngược | Lạc vào phe ác, ở luôn vì lương cao |
| Bóng Không Tên | Bóng tối | SSR | Đánh xa | Cái bóng rời khỏi chủ | Ít nói, hay nhại lời phù thủy |

Gợi ý cho Clair khi tự làm danh sách: mỗi hệ nên có đủ 4 vai, và mỗi nhân vật một điểm hài riêng để viết thoại.

## Bản đồ vùng chiếm

Lục địa có 6 vùng, đi theo thứ tự từ dễ đến khó. Mỗi vùng có 3–5 trận nhỏ và 1 trận trùm. Chiếm xong vùng thì mở cây, công thức, khách và banner mới.

| # | Vùng | Hệ quân thủ | Mở khoá khi chiếm |
| --- | --- | --- | --- |
| 1 | Làng Rêm Mốc | Trộn, yếu | Cây Mộc cơ bản, khách dân làng, banner đầu tiên |
| 2 | Đầm Sương Mù | Nước | Rong Đêm, Thuốc Hồi Máu, lò Vạc Đồng |
| 3 | Rừng Gai Đen | Mộc | Dây Gai, Thuốc Độc, khách quý tộc |
| 4 | Mỏ Than Đỏ | Lửa | Ớt Than, Thuốc Nổ, lò Đá Đen |
| 5 | Cảng Băng Trôi | Nước mạnh | Sen Băng, nhà kính, khách lính đánh thuê |
| 6 | Thủ Đô Hội Pháp Sư | Cả 5 hệ | Kết truyện, Chảo Linh Hồn, chế độ chơi tiếp vô tận |

Trên bản đồ lớn, vùng đã chiếm đổi sang màu tím cờ của phù thủy. Danh sách vùng này là nháp, Clair đổi tên và thêm vùng thoải mái.

## Đồ họa

Game chơi bằng cách bấm, không có nút đi lại. Mỗi khu là một cảnh pixel vẽ sẵn: Vườn, Lò, Tiệm, Bản đồ, Sân trận. Bấm ô đất để gieo, bấm lò để chế, bấm khách để giao thuốc, bấm biển chỉ đường để sang khu khác. Phù thủy đứng trong cảnh với cử động nhỏ (thở, chớp mắt, khuấy nồi, mặt đen xì khi nổ lò). Cảnh vẫn sống động: khói lò bay, nước đầm gợn, lá đung đưa, ánh lửa hắt lên tường. Mọi nhân vật, nhà cửa, quái đều tự thiết kế.

**Khác Fashionista ở đâu:** Fashionista màu pastel sáng, nhìn ngang. Game này màu tối hơn và đậm hơn: tím đêm, xanh rêu, cam lửa. Viền dùng một màu tím than cho cả game.

**Bảng màu nháp:** tím đêm #2b1d3a, tím cờ #6b3fa0, xanh rêu #4f6b3a, xanh đầm #2f5d5a, cam lửa #e0763a, vàng thuốc #f2c94c, da #f1c9a5, viền #1c1426.

**Quy trình asset** giữ như các game kia: ChatGPT vẽ tờ tham khảo, tớ vẽ lại bằng code thành bộ riêng. Ảnh AI không đưa thẳng vào game.

### Prompt ChatGPT nháp

Mỗi tờ dán khối STYLE này ở đầu, rồi thêm phần riêng của tờ.

```
STYLE: original pixel art, static 3/4 view scenes, detailed and atmospheric: soft drop shadows, subtle dithering, warm light sources. Chibi characters about 48px tall. Moody magical palette: night purple #2b1d3a, banner purple #6b3fa0, moss green #4f6b3a, swamp teal #2f5d5a, fire orange #e0763a, potion gold #f2c94c. One dark outline colour #1c1426 everywhere. All designs original, no existing game characters or logos. Plain light background, items spaced apart with labels.
```

1. **Phù thủy và cử động:** `Sheet: 6 selectable evil witch player characters (3 male, 3 female, different hair, skin, hats and cloaks), each with idle breathing 2 frames, blinking, stirring a pot, watering, handing over a potion, and a "furnace exploded" pose with sooty face and frizzy hair. Tall crooked hat, purple cloak, smug grin.`
2. **Vườn và chòi:** `Sheet: one full scene of a swamp-side witch garden behind a crooked hut, plus separate pieces: tilled soil (dry/watered), 6 strange plants each in 4 growth stages, fence, scarecrow, crooked hut exterior, path, swamp water with ripple frames.`
3. **Lò và thuốc:** `Sheet: 4 furnace tiers (old iron pot, bronze cauldron, black stone furnace, soul pan), a smoking explosion frame, 12 potion bottles in different shapes and liquid colours, a failed-sludge bottle, 12 ingredient icons.`
4. **Thuộc hạ:** `Sheet: 17 original minion characters, chibi, front-facing battle pose each, labelled: [dán danh sách nhân vật Clair chốt].`
5. **Khách và quầy:** `Sheet: potion shop interior top-down with counter and shelves, 5 customer types (mercenary, scheming noble, villager, disguised rival mage, grumpy conquered townsfolk), speech-bubble frame.`
6. **Sân trận:** `Sheet: side-view battle lane background 5 rows x 9 columns for 3 terrains (swamp, thorn forest, red coal mine), enemy soldiers of the Mage Council in 5 element colours (fire, wood, water, light, dark), one boss per region.`

Tờ 4 chờ Clair chốt danh sách nhân vật rồi mới gửi. Tớ sẽ viết bản prompt đầy đủ khi bắt đầu từng đợt.

## Repo riêng và chơi với bạn về sau

Game nằm ở một repo GitHub riêng, tách khỏi Mini Corner, chạy thẳng trên trình duyệt và đăng bằng GitHub Pages như các game kia. Bản đầu chơi một mình, lưu tiến độ ngay trên máy.

Người chơi không thấy gì khác, nhưng tớ dựng sẵn 3 thứ để sau này gắn chế độ bạn bè không phải làm lại:

1. **File lưu có số phiên bản**, tách riêng phần "thành của tớ" (đội hình thủ, lực chiến) khỏi phần vườn, lò.
2. **Trận đánh chạy theo hạt giống ngẫu nhiên**: cùng đội hình, cùng hạt giống thì ra cùng kết quả, nên máy hai đứa tính ra giống nhau.
3. **Chỗ đọc ghi dữ liệu gom về một cửa**: hôm nay cửa đó lưu trên máy, sau này đổi sang máy chủ online mà phần còn lại của game không đổi.

Bước sau theo thứ tự:

- **Cách 1, đánh qua mã:** bấm "Xuất thành" ra một đoạn mã, gửi qua Messenger, bạn dán vào là đánh thành của cậu, máy tự điều khiển phe cậu. Không cần máy chủ.
- **Cách 2, bản đồ chung:** cần dịch vụ lưu trữ online có gói miễn phí, có đăng nhập, bảng xếp hạng, chiếm thành thật của nhau. Khi tới đợt đó tớ sẽ so sánh vài dịch vụ cụ thể để cậu chọn.

## Các đợt làm

Làm 5 đợt, xong đợt nào là chơi được đợt đó. Mỗi đợt chia thành nhiều phiên nhỏ.

1. **Đợt 0, nền:** repo mới, các cảnh Vườn, Lò, Tiệm, Bản đồ bằng hình tạm, bấm để chuyển cảnh, lưu tiến độ. Chơi được: bấm qua lại các cảnh.
2. **Đợt 1, vườn + lò + khách:** 6 cây, 8 công thức, nổ lò, sửa lò, tiệm với 3 kiểu khách, Xu Vàng. Chơi được: trồng, chế, bán cả ngày.
3. **Đợt 2, đánh chiếm:** sân trận 5×9, 3 nhân vật có sẵn, vùng 1 và 2, ném thuốc trong trận, trang bị và cây skill cơ bản.
4. **Đợt 3, summon:** Đá Linh Hồn, banner, danh sách nhân vật Clair chốt, lên sao bằng mảnh.
5. **Đợt 4, nốt cốt truyện:** vùng 3 đến 6, trùm cuối, công thức bí mật, vùng nổi loạn.

Sau đó mới tới Cách 1 (đánh thành bạn qua mã), rồi Cách 2 (bản đồ chung online).

Hình vẽ lại từ tờ ChatGPT làm xen kẽ: đợt nào cần hình gì thì gửi prompt tờ đó trước. Trong lúc chờ, tớ dùng hình tạm đơn giản để cậu chơi thử luật trước.

## Đã chốt và còn mở

&#32;(Tớ muốn cái tên vừa ngầu vừa hài bựa, kiểu mang chất phù thủy độc ác cũng phải đi làm á:)) ) Gợi ý đi

&#32;(Cả anh việt)

&#32;(cả hai, mini game là tùy chọn, có nút skip)

&#32;(theo hướng cậu đề xuất)

&#32;(tăng thêm xíu cho hài)

&#32;(giữ)

&#32;(mình làm ngoại hình 6 phù thủy, 3 nam 3 nữ cho người chơi chọn từ đầu game)

&#32;(lát tở sửa sau)

&#32;(giữ bản nháp tạm đi)

&#32;(ừm cậu tạo giùm sau khi tớ chốt tên game và tên repo rồi tớ tự đổi sau)

Clair chốt ngày 12/12:

- **Ngôn ngữ:** có nút đổi Việt/Anh.
- **Nấu thuốc:** có cả hai kiểu, minigame là tuỳ chọn và có nút bỏ qua.
- **Cây lớn:** theo phút thật, tắt game vẫn lớn.
- **Nổ lò:** tăng thêm chút cho hài (đã sửa bảng ở mục Lò).
- **Bán thuốc hỏng lừa khách:** giữ.
- **Phù thủy:** 6 ngoại hình, 3 nam 3 nữ, người chơi chọn đầu game.
- **Tên vùng, cây, thuốc:** giữ bản nháp tạm.
- **Đồ họa:** cảnh tĩnh, bấm vào đồ vật.

Còn mở:

- [ ] **Tên game và tên repo:** vừa ngầu vừa bựa, kiểu phù thủy độc ác cũng phải đi làm. Gợi ý ở dưới.
- [ ] **Danh sách nhân vật:** Clair sửa bảng ở mục Thuộc hạ sau.
- [ ] **Repo mới:** tớ tạo sau khi chốt tên (repo riêng tư, Clair tự đổi công khai khi muốn đăng).

### Gợi ý tên

| Tên | Repo | Vì sao |
| --- | --- | --- |
| Hex & Hustle | hex-and-hustle | Hex là lời nguyền, hustle là cày tiền. Ngắn, ngầu, chơi chữ |
| Overlord Overtime | overlord-overtime | Chúa tể mà vẫn phải tăng ca |
| Evil Pays Rent | evil-pays-rent | Ác thì ác, tiền nhà vẫn phải đóng |
| Brew & Conquer | brew-and-conquer | Ngầu nhất, bựa ít nhất |
| Evil Witch Inc. | evil-witch-inc | Phù thủy mở công ty, nghe như tập đoàn |

Tên tiếng Việt đi kèm khi chọn bản Việt: **Phù Thủy Tăng Ca** hoặc **Ác Mà Nghèo**. Tớ nghiêng **Hex & Hustle / Phù Thủy Tăng Ca**.
