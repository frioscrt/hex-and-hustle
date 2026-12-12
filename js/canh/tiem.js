// Cảnh Tiệm: quầy bán, phù thủy đứng sau quầy đưa thuốc. Khách tới ở Đợt 1.
import { nen } from "../hinh.js";

const QUAY_Y = 450; // mép sau mặt quầy: phần dưới mép này vẽ đè lên phù thủy

export default {
  id: "tiem",
  nen: "tiem",
  tai: [],
  phuThuy: { x: 760, y: 500, kieu: "dua" },
  truoc(g) {
    const im = nen("tiem");
    if (im.complete) g.drawImage(im, 280, QUAY_Y, 995, 250, 280, QUAY_Y, 995, 250);
  },
  diem: [
    { khoa: "vat.cua-vuon", x: 40, y: 30, w: 250, h: 550, toi: "vuon" },
    { khoa: "vat.vao-lo", x: 1300, y: 30, w: 225, h: 530, toi: "lo" },
    { khoa: "vat.ban-do-tuong", x: 870, y: 80, w: 255, h: 225, toi: "ban-do" },
    { khoa: "vat.bang-don", x: 1140, y: 65, w: 118, h: 190, bao: "bao.dot-1" },
    { khoa: "vat.quay", x: 280, y: 520, w: 995, h: 170, bao: "bao.dot-1" },
    { khoa: "vat.chuong", x: 480, y: 400, w: 75, h: 72, bao: "bao.dot-1" },
  ],
};
