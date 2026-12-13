# Prompt ChatGPT: 5 cảnh nền + tờ rời đồ cử động

Dùng thẳng hình ChatGPT trong game (Clair chốt 13/12). Cảnh là **ảnh nền không có nhân vật**; thứ nào cần cử động hay đổi trạng thái (nồi, lửa, khói, quạ, bù nhìn) xin **tờ rời** để tớ cắt rồi đặt lên trên nền.

## Cách gửi

1. Mở **một cuộc chat ChatGPT riêng cho cả bộ cảnh**, gửi lần lượt trong cùng cuộc đó để nét giữ đều.
2. Tin đầu tiên: **đính kèm tờ phù thủy nữ trẻ** (`4-nu-tre.png`) rồi dán khối STYLE CẢNH + một cảnh. Các tin sau chỉ cần dán khối STYLE CẢNH + cảnh tiếp theo (kèm lại tờ mẫu nếu ChatGPT bắt đầu lệch nét).
3. Xin ảnh **ngang 1536×1024**. Game sẽ cắt bớt mép trên và mép dưới để thành khung 16:9, nên prompt đã dặn chừa trống hai mép đó.
4. Gửi tớ ảnh nào là tớ soát: đúng tỉ lệ với phù thủy không, chỗ trống để đặt đồ có đủ không, có lỡ vẽ người vào không. Ảnh nào lệch thì tớ viết câu sửa.

Thứ tự gợi ý: Lò → Vườn → Tiệm → Sân trận → Bản đồ (Lò và Vườn dùng nhiều nhất, làm trước để chốt nét).

## Khối STYLE CẢNH (dán đầu mọi cảnh)

```
STYLE: match the art style of the attached witch character sheet exactly: same detailed chibi pixel-art look, same crisp dark outline (#1c1426), same soft 3-4 shade ramps, purple-leaning shadows, warm gold highlights, same level of detail. This is a BACKGROUND for a cozy-evil witch game, seen from the front at a slight top-down angle, like a stage the characters stand on.
Moody magical palette: night purple #2b1d3a, banner purple #6b3fa0, moss green #4f6b3a, swamp teal #2f5d5a, fire orange #e0763a, potion gold #f2c94c. Cosy, a bit shabby and broke-looking, evil but cute and funny.
SCALE: a standing chibi witch from the sheet would be about 1/4 of the image height; doors about 1/3 of the image height. Keep everything at that scale.
RULES: NO people, NO animals, NO characters of any kind. No text, letters or numbers anywhere (signs use simple pictograms only). Landscape 1536x1024. The top 8% and bottom 8% of the image will be cropped off, so keep only sky/ceiling/floor there, nothing important. Leave the floor area in the lower-middle clear so characters can stand there. Fully original, not based on any existing game.
```

## 5 cảnh (chọn một, dán sau STYLE)

**1. Vườn (Garden)**
```
SCENE: the witch's backyard garden at dusk, purple-pink sky, crescent moon, dark pine hills far behind.
Left: a small crooked wooden hut with a thatched roof patched with moss, a stone chimney (NO smoke, smoke is added later), a wooden door with a small bat-shaped knocker, a glowing window.
Centre: a 3 by 3 grid of EMPTY raised garden beds with bare dark soil, nothing planted, a low rickety fence behind them.
Right of the beds: an EMPTY wooden post with a crossbar where a scarecrow will be placed later (post only).
Far right: a wooden signpost with two arrow boards, one with a potion-bottle pictogram, one with a rolled-map pictogram; below it a small murky teal pond with reeds and lily pads.
A dirt path from the hut door down to the bottom edge. Grass, a few weeds and glowing mushrooms for detail.
```

**2. Lò (Furnace room)**
```
SCENE: inside the witch's hut, the brewing room, warm and cluttered. Dark wooden plank walls, wooden floor.
Centre-bottom: a stone hearth ring on the floor, EMPTY: no pot, no fire, just a round ring of stones with ash in the middle (pot and fire are added later). Clear floor on both sides of it.
Left wall: an open wooden door showing the dusk garden outside.
Right wall: a doorway covered by a heavy banner-purple curtain with a gold potion-bottle emblem (leads to the shop).
Back wall: a small round window with the night sky, dried herbs and little bottles hanging from the ceiling beam, two shelves of jars and mismatched potion bottles, a cracked recipe board pinned with scraps (pictograms only, no writing).
Next to the door: an EMPTY wooden perch stand where a crow will sit later (perch only, no bird).
```

**3. Tiệm (Shop)**
```
SCENE: the witch's tiny potion shop at the front of the hut, seen from behind the counter side so customers would stand in front of it.
Lower-middle: a long worn wooden counter with a cash tin, a little bell and an empty space on top for potions to be placed later. Clear floor in front of the counter for customers.
Left: the shop's front door with a small window, a "closed/open" style hanging board using only a moon and sun pictogram.
Right: a purple curtain doorway to the back room (same curtain as the brewing room).
Back wall: shelves of potions in many colours (some cracked, some suspiciously glowing), a framed hand-drawn map of a continent pinned to the wall (clearly visible, it will be tapped), a cobweb in a corner, a dusty price board with coin pictograms only.
Cheap, a bit shabby, but trying hard to look fancy.
```

**4. Bản đồ (Map)**
```
SCENE: a full-screen hand-drawn world map on old stained parchment, top-down view, same pixel-art style, used as a level-select screen. No frame around the image, parchment fills the whole picture.
One continent with SIX distinct regions connected by a dotted path, from bottom-left to top-right:
1) a small mouldy village with straw roofs and moss (easy start),
2) a misty swamp with dead trees,
3) a dark thorn forest,
4) a red coal mine in volcanic hills with glowing cracks,
5) an icy harbour with floating ice and ships,
6) a grand capital city of a wizard guild with tall towers (the final goal).
Bottom-left corner, before region 1: a tiny crooked witch hut marking home.
Each region is a clear island-like area with empty space around it so a flag or lock icon can be placed on it later. No text, no names, no compass letters.
```

**5. Sân trận (Battle field)**
```
SCENE: a battlefield at the edge of a mouldy village at night, seen from the front at a slight top-down angle, for a lane-based auto-battle game.
Bottom 70% of the image: one wide flat open grass field, evenly lit and EMPTY, with no rocks, trees or objects on it (a grid of 5 rows by 9 columns will be drawn over it by the game). Slight darker grass on the far left strip where the witch stands.
Top 30%: night sky, distant village roofs with a few lit windows, a wooden fence and the dark treeline. Far left edge: a tattered purple banner-flag on a pole (the witch's side).
No people, no monsters, no units.
```

## Tờ rời đồ cử động (nền xám phẳng, như tờ phù thủy)

Gửi trong cùng cuộc chat, sau khi đã có cảnh. Đầu tờ dán khối này:

```
STYLE: same art style as the witch sheet and the backgrounds above. Sprite sheet on a plain flat light-grey background, every item separated with plenty of space and a small English label under it. Same scale as the backgrounds. No characters, no text except the labels.
```

**A. Nồi và lửa (cho cảnh Lò)**
```
SHEET: brewing pots and fire, all drawn at the size they would sit on the stone hearth ring in the brewing room.
Row 1, starter pot = old cracked clay pot with a chipped rim: "clay empty" · "clay bubbling 1" and "clay bubbling 2" (green brew, bubbles in different places) · "clay broken" (shattered into pieces after an explosion, brew splashed).
Row 2, better pots: "iron pot" (black, riveted, with handles) · "bronze cauldron" (shiny, green patina) · "black stone furnace-pot" (carved dark stone with glowing cracks) · "soul pan" (wide ghostly purple pan with faint skull swirl).
Row 3, fire under the pot: "fire 1", "fire 2", "fire 3" (same small campfire flames in 3 flicker frames, orange and gold, transparent-friendly shapes).
Row 4, effects: "steam 1", "steam 2", "steam 3" (small wisps rising) · "explosion 1", "explosion 2", "explosion 3" (big cartoon blast cloud growing, purple and orange, with sparks) · "smoke puff" (grey chimney smoke, 3 sizes).
```

**B. Quạ và bù nhìn (cho Vườn, Lò, Sân trận)**
```
SHEET: two original mascot creatures of the witch, full body, side 3/4 view.
Row 1, the crow (small, scruffy black crow with a purple sheen, one bent feather on its head, smug face): "crow idle" · "crow blink" · "crow caw" (beak open) · "crow flap 1" and "crow flap 2" (wings up, wings down) · "crow fly" (flying, side view).
Row 2, the scarecrow (patched straw scarecrow on a wooden post, sack face with stitched grin, tiny witch hat, purple rag scarf): "scarecrow idle" · "scarecrow sway left" · "scarecrow sway right" · "scarecrow look" (head turned toward the viewer, stitched mouth open in a laugh) · "scarecrow battle" (same scarecrow, post removed, hopping on one stick leg holding a pitchfork).
```

## Cảnh 6. Ruộng sau chòi (mua thêm đất, Clair chốt 13/12)

Gửi trong cùng cuộc chat đã vẽ cảnh Vườn (hoặc đính kèm `4-nu-tre.png` + ảnh Vườn). Dán khối STYLE CẢNH rồi dán:

```
**6. Back Field (behind the witch's hut)**
A wider open field behind the same hut as the Garden background, same night sky with the crescent moon, same purple pine forest far behind. 16 empty raised wooden garden beds with dark soil, in a neat 4 x 4 grid filling the middle of the picture (back row smaller because it is further away, front row bigger), same bed style as the Garden background, with clear grass paths between beds so each bed is easy to tap. The back wall of the hut with a small back door at the far left edge, a short dirt path from it into the field. An old well with a wooden bucket on the right side. A low broken fence along the back. No plants in the beds, no scarecrow, no people.
```

Kèm một tờ rời nhỏ (khối STYLE tờ rời):

```
SHEET: 2 items for the Back Field background, same scale as one garden bed there:
"overgrown" (one garden-bed-sized patch of wild weeds, thistles and a couple of rocks, covering a bed that is not bought yet), "cleared" (a small puff of dust and flying leaves, for the moment a bed is cleared).
```

## Chưa xin ở đợt này

- Cây trong vườn theo từng giai đoạn lớn: chờ chốt tên 6 cây của Đợt 1.
- Khách vào tiệm, quân địch, thuộc hạ trên sân trận: chờ tới Đợt 1 / Đợt 2.
- Nước đầm gợn, sao lấp lánh: tớ vẽ bằng code đè lên nền, không cần xin.
