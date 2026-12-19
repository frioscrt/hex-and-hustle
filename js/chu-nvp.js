// Thoại dàn nhân vật phụ (Đợt 9 phiên 2). TOÀN BỘ LÀ BẢN NHÁP, Clair sửa thoải mái.
// chu.js gộp file này vào bảng chữ. Khoá là mảng thì game chọn một câu (xoay vòng / theo ngày).
// Chỗ {..} là số hay tên game tự điền, giữ nguyên khi sửa.

const VI = {
  "nvp.ten.ngai": "Cô Ngải", "nvp.ten.thue": "Thanh tra Biên Lai", "nvp.ten.me": "Mẹ", "nvp.ten.cd": "Trưởng công đoàn",
  "nvp.cham": "Chạm để nghe tiếp", "nvp.thoi": "Thôi",

  // ---------- Mẹ gọi qua quả cầu ----------
  "hud.cau": "Mẹ đang gọi qua quả cầu",
  "me.chao": [
    "Alo alo? Thấy mẹ không con? Sao cái cầu này mờ dữ vậy.",
    "Con cưng của mẹ! Mẹ gọi xíu thôi, đừng tắt ngang nha.",
    "Mẹ nè. Hàng xóm hỏi con làm nghề gì, mẹ nói con làm 'kinh doanh tự do'.",
    "Alo? Con đang bận ác hả? Bận thì nghe mẹ nói xíu rồi ác tiếp.",
  ],
  "me.vung0": "Chưa chiếm được vùng nào hả? Con bà Ba xóm trên chiếm ba vùng rồi đó. Mẹ không so sánh đâu nha.",
  "me.vung": "Nghe nói con chiếm được {n} vùng rồi! Mẹ in hình con dán tủ lạnh rồi.",
  "me.doi": "Mấy đứa nhỏ nhà con có {n} đứa đang đói meo kìa. Nuôi thì phải cho ăn chứ con!",
  "me.thuoc": "Con chế ra {n} thứ thuốc lạ rồi hả? Có thứ nào trị đau lưng không, gửi mẹ một lọ.",
  "me.het": "Con hạ được cái cô Solenne gì đó rồi hả? Mẹ tự hào lắm. Mà nhớ mặc áo ấm.",
  "me.hoi": "Mà nói thiệt đi, con ăn cơm chưa?",
  "me.da-an": "Con ăn rồi mẹ", "me.chua-an": "Chưa ạ",
  "me.dap-da": "Ăn gì? Mì gói hả? Mẹ nhìn qua cầu là biết hết đó.",
  "me.dap-chua": "Trời đất ơi! Làm ác cả ngày mà không ăn! Mẹ gửi đồ qua liền nè.",
  "me.qua-mon": "Mẹ gửi {n} phần {mon} nè. Chia cho tụi nhỏ, đừng ăn một mình.",
  "me.qua-hat": "Mẹ gửi {n} hạt {hat}, của nhà trồng. Gieo đi, đừng đem bán nha.",
  "me.tat": "Thôi mẹ cúp nha, gọi qua cầu tốn linh lực lắm. Mai mẹ gọi tiếp.",

  // ---------- Thanh tra Biên Lai ----------
  "thue.den": [
    "Kiểm tra định kỳ. Tiệm bán thuốc dị mà không ai báo cáo, tôi biết hết.",
    "Chào chủ tiệm. Tôi tới không phải để phá, tôi tới để... thu.",
    "Lại là tôi đây. Thuế không bao giờ ngủ. Tôi thì có, nhưng ít.",
  ],
  "thue.vung": "Nghe nói tiệm mới chiếm thêm đất. Đất mới, thuế mới. Luật là vậy.",
  "thue.so": "Thuế kỳ này: {x} xu. Nộp đủ thì được đóng dấu biên lai. Đủ 5 dấu có quà. (Đang có {d}/5 dấu.)",
  "thue.nop": "Nộp {x} xu", "thue.khong": "Lần sau nha anh",
  "thue.da-nop": "Cộp! Biên lai số {n}. Công dân gương mẫu. Tôi sẽ ghi vào sổ vàng... à sổ xám.",
  "thue.qua": "Đủ 5 dấu! Nhà nước tri ân: {da} Đá. Đừng hỏi Đá ở đâu ra.",
  "thue.tu-choi": [
    "Được. Tôi ghi vào sổ đen. Sổ đen của tôi dày lắm... mà không ai đọc.",
    "Lần sau hả? Câu này tôi nghe 300 lần rồi. Tôi vẫn sẽ quay lại.",
    "Không nộp? Hừm. Thôi tôi về, nhưng tôi sẽ nhớ cái tiệm này. Lâu lâu.",
  ],
  "thue.ngheo": "Có {xu} xu thôi hả? ...Thôi miễn. Tôi làm thuế chứ đâu phải làm ác.",

  // ---------- Cô Ngải ----------
  "hud.ngai": "Cô Ngải thách: {thuoc}, còn {t}",
  "ngai.thach": [
    "Ô, tiệm cậu chưa sập hả? Tớ thách cậu có {thuoc}. 10 phút. Có thì tớ mua gấp đôi.",
    "Đồng môn cũ ghé thăm nè~ Tiệm tớ đối diện bán {thuoc} rẻ bằng nửa. Cậu có không? 10 phút.",
    "Hôm nay tớ muốn {thuoc}. Tiệm cậu có thì tớ trả gấp đôi, cho cậu đỡ nghèo. 10 phút nha.",
  ],
  "ngai.nhan": "Đợi đó!",
  "ngai.ban": "Bán {thuoc} ({gia} xu)",
  "ngai.chua-co": "Chưa có {thuoc} hả? Còn {t} đó, cố lên nha~",
  "ngai.thua": "Gì?! Có thật hả?! ...Tiền đây. Đừng kể ai là tớ mua của cậu.",
  "ngai.het": "Hết giờ! Biết ngay mà. Hô hô hô! Thôi tớ về bán tiếp đây~",
  "ngai.khia": [
    "Cô Ngải: Đánh chậm vậy? Tiệm tớ còn chưa kịp mở cửa.",
    "Cô Ngải: Đội gì mà như đi dã ngoại vậy~",
    "Cô Ngải: Tớ cá 10 xu là cậu thua. Ủa không, tớ cá 5 thôi.",
    "Cô Ngải: Nhìn cậu đánh mà tớ buồn ngủ ghê.",
  ],
  "ngai.khia-ne": [
    "Cô Ngải: ...Ờ, cũng được đó. Tớ nói 'cũng' thôi nha.",
    "Cô Ngải: Đánh hay vậy ai dạy? Đừng nói là tự học, tớ không tin.",
    "Cô Ngải: Hừ. Tớ chỉ ghé ngang thôi, đừng tưởng tớ xem cậu đánh.",
  ],

  // ---------- Trưởng công đoàn ----------
  "cd.den": "Đồng chí phù thủy! Công đoàn thuộc hạ có yêu sách!",
  "cd.yeu.luong": "Yêu sách: TĂNG LƯƠNG! {xu} xu cho cả đội. Không mặc cả!",
  "cd.yeu.lien-hoan": "Yêu sách: LIÊN HOAN! Một món bất kỳ cho cả căng tin. Món cháy cũng được, tụi tui dễ tính.",
  "cd.yeu.nghi": "Yêu sách: NGÀY NGHỈ! Cả đội nghỉ 15 phút, không ai đi làm. Nghỉ xong làm hăng gấp bội!",
  "cd.tra": "Trả {xu} xu", "cd.dai": "Đãi {mon}", "cd.cho-nghi": "Cho nghỉ", "cd.tu-choi": "Không",
  "cd.vui": "Công đoàn ghi nhận! Cả đội hăng hái: chuyến đi làm gửi trong 1 giờ tới mang về thêm 10%.",
  "cd.vui-nghi": "Công đoàn ghi nhận! Nghỉ 15 phút, rồi chuyến đi làm gửi trong 1 giờ sau đó mang về thêm 10%.",
  "cd.doi": "Hừ. Ghi biên bản. Lần sau tụi tui... đòi tiếp. Mà vẫn đi làm bình thường nha.",
  "cd.dang-vui": "Công đoàn vui: chuyến gửi bây giờ +10%, còn {t}.",
  "vl.loi-nghi": "Cả đội đang nghỉ theo yêu sách công đoàn, còn {t}.",
};

const EN = {
  "nvp.ten.ngai": "Ngai", "nvp.ten.thue": "Inspector Receipt", "nvp.ten.me": "Mom", "nvp.ten.cd": "Union Boss",
  "nvp.cham": "Tap to continue", "nvp.thoi": "Never mind",

  "hud.cau": "Mom is calling through the crystal ball",
  "me.chao": [
    "Hello? Can you see Mom? Why is this ball so blurry.",
    "My precious baby! Just a quick call, don't hang up on me.",
    "It's Mom. The neighbours asked what you do. I said 'small business owner'.",
    "Hello? Busy being evil? Listen to Mom for a bit, then go back to it.",
  ],
  "me.vung0": "No regions yet? Mrs. Ba's kid up the road has three. Not that I'm comparing.",
  "me.vung": "I heard you took {n} regions! Your picture is on the fridge now.",
  "me.doi": "{n} of your little ones are starving! If you keep pets you feed them, dear!",
  "me.thuoc": "You invented {n} strange potions? Any for back pain? Send Mom a bottle.",
  "me.het": "You beat that Solenne girl? I'm so proud. Now wear a sweater.",
  "me.hoi": "But be honest. Have you eaten?",
  "me.da-an": "Yes, Mom", "me.chua-an": "Not yet",
  "me.dap-da": "Eaten what? Instant noodles? Mom sees everything through the ball.",
  "me.dap-chua": "Good heavens! Evil all day and no food! Mom's sending something right now.",
  "me.qua-mon": "Here's {n} servings of {mon}. Share with the little ones.",
  "me.qua-hat": "Here's {n} {hat} seeds from my garden. Plant them, don't sell them.",
  "me.tat": "Mom's hanging up, ball calls eat so much mana. I'll call tomorrow.",

  "thue.den": [
    "Routine inspection. A weird-potion shop nobody reported. I know everything.",
    "Good day, shopkeeper. I'm not here to ruin you. I'm here to... collect.",
    "It's me again. Taxes never sleep. I do, but not much.",
  ],
  "thue.vung": "I hear the shop took more land. New land, new tax. That's the law.",
  "thue.so": "Tax due: {x} coins. Pay up and get a receipt stamp. 5 stamps get a gift. (You have {d}/5.)",
  "thue.nop": "Pay {x} coins", "thue.khong": "Next time, sir",
  "thue.da-nop": "Stamp! Receipt no. {n}. Model citizen. Going in the golden book... well, grey book.",
  "thue.qua": "5 stamps! The state thanks you: {da} Gems. Don't ask where they came from.",
  "thue.tu-choi": [
    "Fine. It goes in the black book. My black book is very thick... nobody reads it.",
    "Next time? I've heard that 300 times. I'll still be back.",
    "Not paying? Hmm. I'll leave, but I'll remember this shop. For a while.",
  ],
  "thue.ngheo": "Only {xu} coins? ...Forget it. I'm a tax man, not a villain.",

  "hud.ngai": "Ngai's dare: {thuoc}, {t} left",
  "ngai.thach": [
    "Oh, your shop hasn't collapsed yet? I dare you to have {thuoc}. 10 minutes. If you do, I pay double.",
    "Your old classmate's here~ My shop across sells {thuoc} at half price. Got any? 10 minutes.",
    "I feel like {thuoc} today. Have it and I'll pay double, so you're less broke. 10 minutes.",
  ],
  "ngai.nhan": "You're on!",
  "ngai.ban": "Sell {thuoc} ({gia} coins)",
  "ngai.chua-co": "No {thuoc} yet? {t} left, good luck~",
  "ngai.thua": "What?! You actually have it?! ...Here's the money. Tell no one I bought from you.",
  "ngai.het": "Time's up! Knew it. Ohohoho! Back to my shop~",
  "ngai.khia": [
    "Ngai: So slow! My shop hasn't even opened yet.",
    "Ngai: Is this a team or a picnic~",
    "Ngai: I bet 10 coins you lose. Actually, make it 5.",
    "Ngai: Watching you fight makes me sleepy.",
  ],
  "ngai.khia-ne": [
    "Ngai: ...Okay, that was decent. I said 'decent', okay.",
    "Ngai: Who taught you to fight like that? Don't say self-taught, I won't believe it.",
    "Ngai: Hmph. I'm just passing by, don't think I'm watching you.",
  ],

  "cd.den": "Comrade witch! The minions' union has demands!",
  "cd.yeu.luong": "Demand: A RAISE! {xu} coins for the whole team. No haggling!",
  "cd.yeu.lien-hoan": "Demand: A PARTY! Any one dish for the canteen. Burnt is fine, we're easy.",
  "cd.yeu.nghi": "Demand: A DAY OFF! Whole team rests 15 minutes, no jobs. We'll work twice as hard after!",
  "cd.tra": "Pay {xu} coins", "cd.dai": "Serve {mon}", "cd.cho-nghi": "Give the break", "cd.tu-choi": "No",
  "cd.vui": "The union approves! Jobs sent in the next hour bring back 10% more.",
  "cd.vui-nghi": "The union approves! 15 minutes off, then jobs sent in the hour after bring back 10% more.",
  "cd.doi": "Hmph. Noted in the minutes. Next time we... demand again. We'll keep working though.",
  "cd.dang-vui": "Happy union: jobs sent now +10%, {t} left.",
  "vl.loi-nghi": "The team is on a union break, {t} left.",
};

export const CHU_NVP = { vi: VI, en: EN };
