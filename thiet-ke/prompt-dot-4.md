# Prompt ChatGPT: hình cho Đợt 4 (nốt cốt truyện)

Đợt 4 có 5 phiên. Mỗi vùng cần 2 tờ: một tờ địch (giống tờ I, J) và một cảnh sân trận (giống cảnh K). Chưa có tờ thì game dùng hình tạm: mượn địch vùng 1–2 nhuộm màu, mượn cảnh đầm nhuộm màu.

| Phiên | Việc | Tờ cần |
| --- | --- | --- |
| 4.1 | Vùng 3 Rừng Gai Đen (Mộc) | **S** địch, **T** cảnh |
| 4.2 | Vùng 4 Mỏ Than Đỏ (Lửa) | **U** địch, **V** cảnh |
| 4.3 | Vùng 5 Cảng Băng Trôi (Nước mạnh) | **W** địch, **X** cảnh |
| 4.4 | Vùng 6 Thủ Đô + trùm cuối + thoại chương + kết truyện | **Y** địch + trùm cuối, **Z** cảnh |
| 4.5 | Công thức bí mật + vùng nổi loạn | **AA** lọ bí mật + icon nổi loạn |

Tên và cơ chế địch là bản nháp, cậu đổi tên thì sửa phần mô tả tiếng Anh theo rồi hãy gửi.

## Cách gửi

1. Tờ địch (S, U, W, Y): gửi trong **cùng cuộc chat ChatGPT đã vẽ tờ I, J**. Chat mới thì đính kèm `4-nu-tre.png` và tờ J (`to-j-dich-vung-2.png`) làm mẫu cỡ và nét.
2. Tờ cảnh (T, V, X, Z): gửi trong **cuộc chat đã vẽ cảnh** (5 cảnh + cảnh K). Chat mới thì đính kèm `4-nu-tre.png` và `7-san-tran-dam.png`. Dán khối STYLE CẢNH ở `prompt-canh.md` rồi dán cảnh.
3. Địch **nhìn sang trái**. Mỗi hàng một địch: ô chân dung đầu hàng (như tờ J), rồi 5 dáng.
4. Gửi tớ ảnh nào là tớ soát: cỡ có khớp tờ J không, hướng mặt, các dáng cùng cỡ, cảnh có chừa bãi trống cho lưới 5×9 không.

## Khối STYLE TỜ RỜI (giống Đợt 2–3)

```
STYLE: same art style as the witch sheet and the enemy sheets above: detailed chibi pixel art, crisp dark outline (#1c1426), soft 3-4 shade ramps, purple-leaning shadows, warm gold highlights. Sprite sheet on a plain flat light-grey background, every item separated with plenty of space and a small English label under it. No text except the labels. Fully original, not based on any existing game.
```

## Phần chung cho tờ địch S, U, W, Y (dán ngay sau STYLE, trước danh sách hàng)

```
SHEET: enemy soldiers of the "Mage Council" for a side-view lane battle, SAME chibi scale as the swamp enemies above. ALL of them FACE LEFT (side 3/4 view, walking toward the left of the image).
One row per enemy. First item in each row: a square "portrait" card (head and shoulders, plain dark background inside a thin frame, no text inside). Then 5 full-body poses, same size and ground line: "walk 1", "walk 2", "attack", "hurt", "down" (defeated, flattened or running away crying).
```

## Tờ S. Vùng 3, Rừng Gai Đen (hệ Mộc) — cần cho phiên 4.1

```
Theme: a dark thorny forest; moss-green and bark-brown robes, thorns, vines, mushrooms; grumpy forest rangers of the Council.
Row 1 "Thorn Guard": stocky soldier in bark armour covered in long thorns, a thorny round wooden shield, a short spear (tank; anyone who hits him gets pricked).
Row 2 "Vine Archer": lean hooded archer with a living vine bow, arrows with dripping green poison tips (ranged, poison). "attack" = shooting a green-tipped arrow to the left.
Row 3 "Spore Shaman": hunched old mage with a big mushroom cap as a hat, a staff topped with a glowing puffball, spores drifting around. "down" = bursting into a big green spore cloud.
Row 4 BOSS, drawn 1.5x bigger: "Warden Thornwick": tall stern forest warden-mage, antler crown made of black thorns, cloak of vines and dead leaves, holding a gnarled thorn staff. "attack" = stabbing the staff into the ground, black thorns burst up.
No other characters.
```

## Tờ T. Sân trận Rừng Gai Đen (cảnh nền) — cần cho phiên 4.1

```
SCENE: a battlefield in a dark thorny forest at night, seen from the front at a slight top-down angle, for a lane-based auto-battle game. SAME layout as the village and swamp battlefields above.
Bottom 70% of the image: one wide flat open forest clearing of dark mossy earth and fallen leaves, evenly lit and EMPTY, no trees, rocks or objects on it (a grid of 5 rows by 9 columns will be drawn over it). Slightly darker strip on the far left where the witch stands.
Top 30%: night sky through a canopy gap with a crescent moon, huge black thorny trees and bramble walls, glowing mushrooms, a small thorn-covered shrine in the distance. Far left edge: the same tattered purple banner-flag on a pole (the witch's side).
No people, no monsters, no units.
```

## Tờ U. Vùng 4, Mỏ Than Đỏ (hệ Lửa) — phiên 4.2

```
Theme: a red-hot coal mine; soot-black work clothes, orange glowing cracks, helmets with candles, sweaty and loud.
Row 1 "Forge Guard": big guard in thick iron apron armour with a huge glowing forge hammer (tank, gets angrier and hits harder when hurt).
Row 2 "Bomb Miner": tiny frantic miner carrying a lit bomb over his head, candle helmet (runs fast and explodes on contact). "down" = a small explosion puff with the helmet flying.
Row 3 "Coal Caster": skinny mage with a soot-covered robe and a lantern full of burning coal, "attack" = throwing a flaming coal lump to the left (ranged, burns).
Row 4 BOSS, drawn 1.5x bigger: "Foreman Cinder": huge mine foreman-mage with a molten-iron beard, smoking pipe, a clipboard of work quotas and a pickaxe glowing red-hot. "attack" = slamming the pickaxe, lava splashes.
No other characters.
```

## Tờ V. Sân trận Mỏ Than Đỏ (cảnh nền) — phiên 4.2

```
SCENE: a battlefield at the mouth of a red coal mine at night. SAME layout as the battlefields above.
Bottom 70%: one wide flat open ground of packed dark earth and coal dust, evenly lit and EMPTY, no rails, rocks or objects on it. Slightly darker strip on the far left where the witch stands.
Top 30%: a rocky cliff with a glowing mine entrance, mine-cart rails, wooden scaffolds, smoking chimneys, red-orange glow on the clouds. Far left edge: the same tattered purple banner-flag on a pole.
No people, no monsters, no units.
```

## Tờ W. Vùng 5, Cảng Băng Trôi (hệ Nước mạnh) — phiên 4.3

```
Theme: a frozen harbor navy; navy-blue and white coats, frost, icicles, salty sailors.
Row 1 "Frost Marine": big sailor-soldier in frozen plate armour with an anchor as a weapon (tank, freezes whoever hits him).
Row 2 "Harpoon Gunner": sailor with a big harpoon crossbow, "attack" = firing an ice harpoon to the left that pierces through.
Row 3 "Blizzard Mage": small mage in a puffy fur coat inside a tiny swirling snowstorm, "attack" = a burst of snowflakes (slows everyone around).
Row 4 BOSS, drawn 1.5x bigger: "Admiral Floe": proud old admiral-mage with an ice-crystal bicorne hat, a long frozen moustache, a telescope and an ice saber. "attack" = pointing the saber, a wave of ice freezes the ground.
No other characters.
```

## Tờ X. Sân trận Cảng Băng Trôi (cảnh nền) — phiên 4.3

```
SCENE: a battlefield on a frozen harbor pier at night. SAME layout as the battlefields above.
Bottom 70%: one wide flat open surface of snowy wooden pier planks and packed ice, evenly lit and EMPTY, no crates, ropes or objects on it. Slightly darker strip on the far left where the witch stands.
Top 30%: a dark sea full of drifting ice floes, a frozen warship with icy sails, a lighthouse with a cold blue light, aurora in the sky. Far left edge: the same tattered purple banner-flag on a pole.
No people, no monsters, no units.
```

## Tờ Y. Vùng 6, Thủ Đô Hội Pháp Sư (cả 5 hệ) + trùm cuối — phiên 4.4

```
Theme: the elite of the Mage Council in the capital; rich robes in white, gold and deep purple, very proud and dramatic.
Row 1 "Sun Paladin" (light): knight-mage in shining white-gold armour with a sun shield, puts a shining shield on nearby allies.
Row 2 "Night Cultist" (dark): hooded dark-purple mage with a skull lantern, "attack" = a purple curse bolt that drains life.
Row 3 "Prism Mage": flashy mage with a crystal staff, robe that shifts colours (red, green, blue), "attack" = a rainbow bolt.
Row 4 "Council Elder": old mage on a floating cushion, long white beard, reading a rulebook, "attack" = throwing a heavy rulebook (summons apprentices).
Row 5 FINAL BOSS, drawn 2x bigger: "Grand Archmage Solenne": the Guild's leader, tall and elegant, a huge pointed hat with five floating element gems (fire, wood, water, light, dark) circling it, long star-patterned cape, a staff with a big crystal. Add 2 extra poses at the end of the row: "phase 2" (furious, hat fallen, gems orbiting fast, cape torn) and "defeated" (sitting on the ground sulking, hat over her face).
No other characters.
```

## Tờ Z. Sân trận Thủ Đô (cảnh nền) — phiên 4.4

```
SCENE: a battlefield on the grand plaza of the Mage Council capital at night. SAME layout as the battlefields above.
Bottom 70%: one wide flat open marble plaza with a faint inlaid star pattern, evenly lit and EMPTY, no statues, fountains or objects on it. Slightly darker strip on the far left where the witch stands.
Top 30%: a huge white-and-gold mage tower with floating crystals, Guild banners (simple pictograms only, no text), city rooftops, fireworks of five colours. Far left edge: the same tattered purple banner-flag on a pole.
No people, no monsters, no units.
```

## Tờ AA. Lọ công thức bí mật + icon nổi loạn — phiên 4.5

Gửi trong cuộc chat đã vẽ tờ D và tờ R (lọ thuốc), để lọ cùng cỡ, cùng nét.

```
SHEET: more potion and map icons for the same game, same size and style as the potion bottles in the icon sheet above. Plain flat light-grey background, label under each.
Row 1, 4 rare "accidental invention" potions, each in a weird mismatched bottle: "chaos brew" (a lopsided flask with swirling rainbow liquid and a tiny lightning bolt), "bottled thunder" (a jar with a small storm cloud inside), "liquid gold" (a tiny fancy decanter of shining molten gold), "regret tonic" (a cracked grey bottle with a sad face bubble).
Row 2, map icons: "rebellion" (a small angry crowd sign: a raised pitchfork and torch crossed over a red flag), "rebellion small" (just a torch with a red exclamation mark), "notebook stamp" (a round purple ink stamp that says nothing, only a witch-hat emblem).
```

## Chưa xin ở đợt này

- Ảnh kết truyện: phiên 4.4 tớ dùng ảnh cảnh sẵn có + thoại; muốn có tranh kết riêng thì tớ viết prompt lúc làm 4.4.
- Đồ đổi hình phù thủy (mũ đổi màu, gậy đổi đầu): chưa có trong Đợt 4.
