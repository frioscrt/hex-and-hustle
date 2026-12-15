// Luật đánh chiếm ngoài trận: trận nào đã mở, ghi sao, phát thưởng, cắm cờ vùng. Mọi thay đổi ván đi qua sua().
import { van, sua } from "./luu.js";
import { VUNG_TRAN, NEM, THUOC_TRAN } from "./tran-du-lieu.js";
import { THU_TU_THUOC } from "./du-lieu.js";
import { themKN } from "./phu-thuy-cap.js";
import { CAP } from "./pt-du-lieu.js";

const nha = () => van().nha;
const ghi = (vung) => nha().chiem?.[vung] || { sao: {}, xong: false };

export const dsTran = (vung) => VUNG_TRAN[vung]?.tran || [];
export const saoCua = (vung, id) => ghi(vung).sao[id] || 0;
export const daChiem = (vung) => !!ghi(vung).xong;
// vùng đã có trận và vùng trước đã chiếm (vùng 1 luôn mở)
export const THU_TU_VUNG = Object.keys(VUNG_TRAN);
export const moVung = (vung) => { const i = THU_TU_VUNG.indexOf(vung); return i === 0 || (i > 0 && daChiem(THU_TU_VUNG[i - 1])); };
// trận i mở khi trận trước đã thắng
export const moTran = (vung, i) => i === 0 || saoCua(vung, dsTran(vung)[i - 1].id) > 0;
// trận nên đánh tiếp: trận đầu chưa thắng, hết thì trận trùm
export function tranKe(vung) {
  const ds = dsTran(vung);
  const i = ds.findIndex((t) => !saoCua(vung, t.id));
  return i < 0 ? ds.length - 1 : i;
}
// hạt giống cho trận mới: đổi theo số trận đã đánh
export function hatMoi() {
  let h = 0;
  sua((v) => { v.nha.soTran = (v.nha.soTran || 0) + 1; h = (v.nha.soTran * 2654435761 + 977) >>> 0; });
  return h;
}

// Đá khi đánh lại (Đợt 3, để có Đá gọi thuộc hạ): một phần năm Đá lần đầu, ít nhất 2. Số nháp.
export const daLai = (t) => Math.max(2, Math.round(t.thuong.da * 0.2));

// Thắng trận: ghi sao (giữ sao cao nhất), phát thưởng. Lần thắng đầu: đủ xu + Đá + nguyên liệu Quý; đánh lại: nửa xu.
// KN phù thủy = số xu thưởng của lần thắng đó. no = xu Dơi Nợ đòi được trong trận (cộng riêng, không tính KN).
// Trả về { xu, da, quy: [id...], dau, chiemVung, kn, lenCap, no }
export function thang(vung, i, sao, r, no = 0) {
  const t = dsTran(vung)[i];
  const dau = !saoCua(vung, t.id);
  const kq = { xu: dau ? t.thuong.xu : Math.ceil(t.thuong.xu / 2), da: dau ? t.thuong.da : daLai(t), quy: [], dau, chiemVung: false };
  kq.kn = kq.xu; kq.no = no;
  const kho = VUNG_TRAN[vung].quy || ["nam", "co", "rong"];
  if (dau) for (let k = 0; k < t.thuong.quy; k++) kq.quy.push(r.chon(kho));
  sua((v) => {
    const n = v.nha;
    n.chiem ||= {};
    const g = (n.chiem[vung] ||= { sao: {}, xong: false });
    g.sao[t.id] = Math.max(g.sao[t.id] || 0, sao);
    n.xu += kq.xu + no; n.da = (n.da || 0) + kq.da;
    for (const id of kq.quy) { const x = (n.kho.nl[id] ||= { t: 0, q: 0 }); x.q++; }
    if (t.trum && !g.xong) { g.xong = true; kq.chiemVung = true; }
  });
  kq.lenCap = themKN(kq.kn);
  return kq;
}
// Thua: vẫn được chút KN cho đỡ buồn
export function thua(no = 0) {
  const kn = CAP.kn.thua;
  if (no) sua((v) => { v.nha.xu += no; });
  return { kn, no, lenCap: themKN(kn) };
}

// ---------- thuốc mang vào trận ----------
const coTrongKho = (id) => nha().kho.thuoc[id] || 0;
let chonThuoc = null; // loại thuốc người chơi đã chọn mang (nhớ trong lúc chơi); null = tự chọn
// chỉ thuốc ném được (Thuốc Kinh Nghiệm thì không)
export const dsCoThuoc = () => THU_TU_THUOC.filter((id) => THUOC_TRAN[id] && coTrongKho(id) > 0);
export function loaiMang() {
  const co = dsCoThuoc();
  const ds = chonThuoc ? chonThuoc.filter((id) => co.includes(id)) : co.slice(0, NEM.toiDaLoai);
  return ds.slice(0, NEM.toiDaLoai);
}
export const datLoaiMang = (ds) => { chonThuoc = ds.slice(0, NEM.toiDaLoai); };
export const tuiMang = () => Object.fromEntries(loaiMang().map((id) => [id, Math.min(NEM.moiLoai, coTrongKho(id))]));
// ném xong một lọ: trừ trong kho thật
export function truThuoc(id) { sua((v) => { const k = v.nha.kho.thuoc; k[id] = Math.max(0, (k[id] || 0) - 1); }); }
