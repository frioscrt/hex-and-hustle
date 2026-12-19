# Prompt ChatGPT: tờ AU (khung bảng, nút, thanh nút hai bên)

Clair chốt 19/12/2026: làm lại **mọi bảng bật lên** (Thuộc hạ, Túi, Sổ, Lò, Căng tin…) và **hai thanh nút hai bên** cho đẹp hơn. Hiện code tự tô bảng tím phẳng, nút xám, nên lệch nét với hình ChatGPT. Có tờ này thì phiên sau cắt ra `hinh/khung/` và thay khung bảng, nút, thanh nút bằng hình thật.

Chỉ cần **1 tờ rời (AU)**.

## Cách gửi

Gửi trong **cuộc chat đã vẽ tờ icon** (tờ D, L, AA hay AO). Chat mới thì đính kèm `to-d-icon.png` làm mẫu nét. Dán khối STYLE trước, rồi dán khối tờ AU.

```
STYLE: same art style as the icon and item sheets above: detailed chibi pixel art, crisp dark outline (#1c1426), soft 3-4 shade ramps, purple-leaning shadows, warm gold highlights. Sprite sheet on a plain flat light-grey background, every item separated with plenty of space and a small English label under it. No text except the labels. Fully original, not based on any existing game.
```

## Tờ AU. Khung giao diện (tờ rời)

```
SHEET: game UI kit for a dark, cozy evil-witch potion game. Theme: a witch's spellbook and workshop: dark plum-purple leather, aged dark wood, tarnished gold trims and little rivets, a few tiny details (a small moon charm, a stitched seam, a tiny candle-drip of wax). Dark and rich, NOT bright, NOT pastel. Every piece flat front view, no perspective, no shadow on the background. All frames must have EMPTY plain centers (no drawings, no text inside) because text goes on top.

Row 1, "Panel": a big popup window frame (wide rectangle, about 16:10), dark plum leather center that is plain and evenly coloured, thick dark wood border with gold corner caps. Then the same panel's 4 corners drawn separately ("Panel corner"), and one straight piece of the top edge and one of the side edge ("Panel edge top", "Panel edge side") so it can be stretched.
Row 2, "Title ribbon": a dark red-purple cloth ribbon banner with gold edges, plain empty middle, meant to sit on the top edge of the panel. "Close button": a small square wood button with a gold X. "Info button": a small round gold button with a lowercase i.
Row 3, buttons, each a wide rounded rectangle, plain empty middle: "Button" (dark wood, normal), "Button pressed" (same, pushed in, darker), "Button main" (glowing gold-amber, the important action), "Button off" (greyed, dusty, disabled).
Row 4, tabs: "Tab" (a bookmark-style tab, dark leather) and "Tab selected" (same tab, lighter purple, gold rim, slightly taller).
Row 5, side bar: "Side button" (a square dark wood slot with gold rivets, empty center for an icon), "Side button selected" (same, glowing gold rim), "Side bar" (a tall narrow wooden strip that the side buttons sit on), "Badge" (a small round red wax-seal dot, empty center for a number).
Row 6, card frames for collectible minions, portrait-shaped, empty centers: "Card common" (dark wood + iron), "Card R" (blue-steel trim), "Card SR" (purple + silver trim), "Card SSR" (gold ornate trim with tiny gems), "Card slot empty" (a dashed-outline empty slot, faint).
Row 7, small bits: "Divider" (a thin gold line with a small moon in the middle), "Item slot" (a small square dark inset slot), "Scroll bar" (a thin vertical wooden rail with a small gold knob).

Plain flat light-grey background, every piece separated with plenty of space, small English label under each. No other text.
```

## Ghi chú khi cắt (cho phiên làm)

- Khung bảng dùng kiểu cắt 9 mảnh (`border-image` trong CSS): góc giữ nguyên, cạnh kéo dãn. Nếu ChatGPT vẽ góc và cạnh không khớp nhau, dùng luôn hình "Panel" nguyên tấm rồi tự cắt 9 mảnh từ nó.
- Nút, thẻ, ô cũng cắt 9 mảnh để co theo chữ.
- Chữ trên nền khung: kiểm lại độ tương phản (nền da tím đậm, chữ kem `#f2e6c8`, tiêu đề vàng).
