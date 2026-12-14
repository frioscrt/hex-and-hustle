// Luật đánh chiếm ngoài trận: trận nào đã mở, ghi sao, phát thưởng, cắm cờ vùng. Mọi thay đổi ván đi qua sua().
import { van, sua } from "./luu.js";
import { VUNG_TRAN } from "./tran-du-lieu.js";

const nha = () => van().nha;
const ghi = (vung) => nha().chiem?.[vung] || { sao: {}, xong: false };

export const dsTran = (vung) => VUNG_TRAN[vung]?.tran || [];
export const saoCua = (vung, id) => ghi(vung).sao[id] || 0;
export const daChiem = (vung) => !!ghi(vung).xong;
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

// Thắng trận: ghi sao (giữ sao cao nhất), phát thưởng. Lần thắng đầu: đủ xu + Đá + nguyên liệu Quý; đánh lại: nửa xu.
// Trả về { xu, da, quy: [id...], dau, chiemVung }
export function thang(vung, i, sao, r) {
  const t = dsTran(vung)[i];
  const dau = !saoCua(vung, t.id);
  const kq = { xu: dau ? t.thuong.xu : Math.ceil(t.thuong.xu / 2), da: dau ? t.thuong.da : 0, quy: [], dau, chiemVung: false };
  if (dau) for (let k = 0; k < t.thuong.quy; k++) kq.quy.push(r.chon(["nam", "co", "rong"]));
  sua((v) => {
    const n = v.nha;
    n.chiem ||= {};
    const g = (n.chiem[vung] ||= { sao: {}, xong: false });
    g.sao[t.id] = Math.max(g.sao[t.id] || 0, sao);
    n.xu += kq.xu; n.da = (n.da || 0) + kq.da;
    for (const id of kq.quy) { const x = (n.kho.nl[id] ||= { t: 0, q: 0 }); x.q++; }
    if (t.trum && !g.xong) { g.xong = true; kq.chiemVung = true; }
  });
  return kq;
}
