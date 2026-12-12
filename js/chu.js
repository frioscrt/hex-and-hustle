// Chữ trong game, hai thứ tiếng. Thêm chữ mới thì thêm cả hai bên.
const CHU = {
  vi: {
    ten: "Phù Thủy Tăng Ca",
    "canh.vuon": "Vườn", "canh.lo": "Lò", "canh.tiem": "Tiệm", "canh.ban-do": "Bản đồ", "canh.tran": "Sân trận",
    "vat.cua-cho": "Vào chòi", "vat.bien": "Biển chỉ đường", "vat.bien-tiem": "Ra tiệm", "vat.bien-ban-do": "Xem bản đồ",
    "vat.o-dat": "Ô đất", "vat.bu-nhin": "Bù Bì", "vat.dam": "Đầm lầy",
    "vat.noi": "Nồi Đất Nung Cũ", "vat.cua-vuon": "Ra vườn", "vat.cua-tiem": "Sang tiệm", "vat.ke": "Kệ nguyên liệu", "vat.qua": "Quạ Mỹ",
    "vat.quay": "Quầy", "vat.vao-lo": "Vào lò", "vat.bang-don": "Bảng đơn đặt trước", "vat.ban-do-tuong": "Bản đồ trên tường", "vat.chuong": "Chuông cửa",
    "vat.nha": "Chòi của ta", "vat.vung-1": "Làng Rêm Mốc", "vat.vung-2": "Đầm Sương Mù", "vat.vung-3": "Rừng Gai Đen", "vat.vung-4": "Mỏ Than Đỏ", "vat.vung-5": "Cảng Băng Trôi", "vat.vung-6": "Thủ Đô Hội Pháp Sư",
    "vat.co-rut": "Rút về bản đồ", "vat.o-quan": "Ô xếp quân", "vat.dich": "Quân Hội Pháp Sư",
    "bao.dot-1": "Đợt 1 mới mở nha.", "bao.dot-2": "Đợt 2 mới đánh được nha.", "bao.khoa": "Chiếm vùng trước đã.", "bao.thu-no": "Bùm! (nổ thử cho vui, Đợt 1 mới chế thật)",
    "noi.phu-thuy": [
      "Ta sẽ thống trị lục địa này!",
      "Ác thì ác, tiền điện vẫn phải đóng.",
      "Hôm nay chế thuốc, mai xâm lăng. Mốt ngủ bù.",
      "Ai cho phép mi chọc ta?",
    ],
    "noi.qua": ["Dạ, nhưng tiền đâu mà xâm lăng?", "Tăng lương cho tui đi rồi tính he!"],
    "noi.bu-nhin": ["...Dạ... chủ... nhân..."],
    "nut.ngon-ngu": "EN",
    "tieu.ngon-ngu": "Switch to English",
    "chon.tieu-de": "Chọn ngôn ngữ / Choose language",
    xoay: "Xoay ngang để chơi đẹp hơn",
    "dang-tai": "Đang mở chòi…",
  },
  en: {
    ten: "Hex & Hustle",
    "canh.vuon": "Garden", "canh.lo": "Furnace", "canh.tiem": "Shop", "canh.ban-do": "Map", "canh.tran": "Battlefield",
    "vat.cua-cho": "Enter hut", "vat.bien": "Signpost", "vat.bien-tiem": "To the shop", "vat.bien-ban-do": "Open the map",
    "vat.o-dat": "Soil plot", "vat.bu-nhin": "Bubi", "vat.dam": "Swamp",
    "vat.noi": "Old Clay Pot", "vat.cua-vuon": "To the garden", "vat.cua-tiem": "To the shop", "vat.ke": "Ingredient shelf", "vat.qua": "Mr. Crow",
    "vat.quay": "Counter", "vat.vao-lo": "To the furnace", "vat.bang-don": "Order board", "vat.ban-do-tuong": "Wall map", "vat.chuong": "Door bell",
    "vat.nha": "My hut", "vat.vung-1": "Mossrot Village", "vat.vung-2": "Mistfen Marsh", "vat.vung-3": "Blackthorn Woods", "vat.vung-4": "Redcoal Mine", "vat.vung-5": "Driftice Harbor", "vat.vung-6": "Mage Council Capital",
    "vat.co-rut": "Retreat to map", "vat.o-quan": "Deploy tile", "vat.dich": "Mage Council troops",
    "bao.dot-1": "Coming in Phase 1.", "bao.dot-2": "Battles open in Phase 2.", "bao.khoa": "Conquer the earlier region first.", "bao.thu-no": "Boom! (test blast, real brewing in Phase 1)",
    "noi.phu-thuy": [
      "I shall rule this continent!",
      "Evil, yes. Still gotta pay the power bill.",
      "Brew today, invade tomorrow. Nap after.",
      "Who said you could poke me?",
    ],
    "noi.qua": ["Yes boss, but with what money?", "Raise my pay first, then we talk!"],
    "noi.bu-nhin": ["...Yes... master..."],
    "nut.ngon-ngu": "VI",
    "tieu.ngon-ngu": "Chuyển sang tiếng Việt",
    "chon.tieu-de": "Chọn ngôn ngữ / Choose language",
    xoay: "Turn your phone sideways for a bigger view",
    "dang-tai": "Opening the hut…",
  },
};

let ngonNgu = "vi";
export const datNgonNgu = (n) => { ngonNgu = CHU[n] ? n : "vi"; document.documentElement.lang = ngonNgu; };
export const layNgonNgu = () => ngonNgu;
export function t(khoa) {
  const v = CHU[ngonNgu][khoa] ?? CHU.vi[khoa];
  return v ?? khoa;
}
