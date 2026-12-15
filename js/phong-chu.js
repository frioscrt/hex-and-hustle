// Font chữ của game (đổi ở đây, ở --px trong css/game.css và dòng tải font trong index.html).
// Chữ vẽ trên khung (canvas) dùng PC: g.font = `${PC_DAM} ${co}px ${PC}`.
export const PC = '"Baloo 2", sans-serif';
export const PC_DAM = 700;
export const font = (co) => `${PC_DAM} ${co}px ${PC}`;
