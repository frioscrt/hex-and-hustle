// Máy kiểm sao lưu ra file / mở file + mã quà (mang từ Mini Corner, 17/12/2026).
// Chạy: node thiet-ke/kiem/van-choi.mjs   (thêm "sai" để thử ca cố ý sai: phải báo TRƯỢT)
import { moVan, van, sua, chuSaoLuu, docSaoLuu, thayVan, PHIEN_BAN, tenFileSaoLuu } from "../../js/luu.js";
import { kiemMa, quaThat, nhanQua, MA, GAME } from "../../js/ma-qua.js";
import { hashCode } from "../../js/ma-qua-chung.js";

const SAI = process.argv[2] === "sai";
let dat = 0, truot = 0;
const kiem = (ten, dung) => { if (dung) dat++; else { truot++; console.log("TRƯỢT:", ten); } };

moVan();
sua((v) => { v.nha.xu = 123; v.nha.tenPT = "Thử"; v.nha.kho.hat.gai = 2; });
// 1. sao lưu rồi mở lại ra y hệt
{
  const chu = chuSaoLuu(van()), v = docSaoLuu(chu);
  kiem("mở lại được", !!v);
  kiem("xu giữ nguyên", v.nha.xu === (SAI ? 999 : 123));
  kiem("tên giữ nguyên", v.nha.tenPT === "Thử" && v.nha.kho.hat.gai === 2);
  kiem("không còn trường game", !("game" in v));
  kiem("tên file", /^hex-and-hustle-sao-luu-\d{4}-\d\d-\d\d\.json$/.test(tenFileSaoLuu()));
}
// 2. file lạ bị từ chối
{
  kiem("chữ rác", docSaoLuu("abc") === null);
  kiem("file Fashionista", docSaoLuu(JSON.stringify({ game: "fashionista", phienBan: 3, nha: {} })) === null);
  kiem("file bản mới hơn", docSaoLuu(JSON.stringify({ ...van(), phienBan: PHIEN_BAN + 1 })) === null);
  kiem("thiếu nha", docSaoLuu(JSON.stringify({ game: "hex-and-hustle", phienBan: 5 })) === null);
}
// 3. file cũ (v17) được nâng lên bản mới
{
  const cu = JSON.parse(chuSaoLuu(van()));
  cu.phienBan = 17; delete cu.nha.diLam; delete cu.nha.maQua; delete cu.nha.saoLuuLuc; delete cu.nha.kho.moi;
  const v = docSaoLuu(JSON.stringify(cu));
  kiem("v17 nâng lên " + PHIEN_BAN, v?.phienBan === PHIEN_BAN && Array.isArray(v.nha.maQua) && v.nha.diLam && v.nha.kho.moi === 0);
}
// 4. thay ván
{
  const v = docSaoLuu(chuSaoLuu(van()));
  v.nha.xu = 777; thayVan(v);
  kiem("thay ván", van().nha.xu === 777);
}
// 5. mã quà
{
  const h = await hashCode(GAME, "tang-ca");
  kiem("mã mẫu TANGCA có trong danh sách", MA.some((e) => e.h === h));
  const truoc = van().nha.xu, daTruoc = van().nha.da || 0;
  let kq = await kiemMa("tang ca", van().nha.maQua);
  kiem("mã đúng", kq.ok);
  sua((v) => nhanQua(v.nha, quaThat(kq.entry.qua), kq.key));
  kiem("cộng xu + Đá", van().nha.xu === truoc + 300 && van().nha.da === daTruoc + 30);
  kq = await kiemMa("TANGCA", van().nha.maQua);
  kiem("dùng lần hai bị chặn", !kq.ok && kq.why === "used");
  kiem("mã sai", (await kiemMa("KHONGCO", [])).why === "bad");
  kiem("mã trống", (await kiemMa("  ", [])).why === "empty");
  // hạn dùng
  const thu = [{ h, qua: { xu: 1 }, from: "2026-12-20", until: "2026-12-31" }];
  const { checkCode } = await import("../../js/ma-qua-chung.js");
  kiem("chưa tới ngày", (await checkCode(GAME, "TANGCA", thu, [], "2026-12-19")).why === "early");
  kiem("hết hạn", (await checkCode(GAME, "TANGCA", thu, [], "2027-01-01")).why === "expired");
  kiem("trong hạn", (await checkCode(GAME, "TANGCA", thu, [], "2026-12-31")).ok);
  // quà lạ bị lọc
  const q = quaThat({ xu: -5, da: "10", hat: { gai: 2, la: 9 }, nl: { nam: 3 }, thuoc: { "hoi-mau": 1, gia: 4 }, moi: 2 });
  kiem("lọc quà lạ", q.xu === 0 && q.da === 10 && q.hat.gai === 2 && !q.hat.la && q.nl.nam === 3 && q.thuoc["hoi-mau"] === 1 && !q.thuoc.gia && q.moi === 2);
  const n0 = structuredClone(van().nha);
  nhanQua(n0, q, "0123456789abcdef");
  kiem("cộng hạt/nguyên liệu/thuốc/mồi", n0.kho.hat.gai === van().nha.kho.hat.gai + 2 && n0.kho.nl.nam.t === (van().nha.kho.nl.nam?.t || 0) + 3 && n0.kho.moi === (van().nha.kho.moi || 0) + 2);
}
// 6. mã Đá quay thuộc hạ: mỗi mã cộng đúng số Đá, dùng lần hai bị chặn; mã viết lệch một chữ thì sai
{
  for (const [ma, da] of [["quay di", 900], ["ssr-ve-day", 1800], ["HexHustle", 5400]]) {
    const truoc = van().nha.da || 0;
    let kq = await kiemMa(ma, van().nha.maQua);
    kiem(`mã Đá ${ma} đúng`, kq.ok);
    if (kq.ok) sua((v) => nhanQua(v.nha, quaThat(kq.entry.qua), kq.key));
    kiem(`mã Đá ${ma} cộng ${da} Đá`, van().nha.da === truoc + da);
    kiem(`mã Đá ${ma} lần hai bị chặn`, (await kiemMa(ma, van().nha.maQua)).why === "used");
  }
  kiem("mã Đá viết lệch bị từ chối", (await kiemMa("QUAYDII", [])).why === "bad");
}
console.log(`Đạt ${dat}, trượt ${truot}`);
process.exit(truot ? 1 : 0);
