# Prompt ChatGPT: hình cho Đợt 8 (việc chill lúc chờ cây chín)

Đợt 8 có 3 phiên: **8.1 sai thuộc hạ đi làm**, **8.2 nấu ăn + cho thuộc hạ ăn**, **8.3 câu cá**. Kế hoạch ở `VIEC-TREO.md` (mục Đợt 8).

Cần 5 ảnh, xin một lượt (Clair chốt 17/12: "cứ viết hết một lượt"):

| Tờ | Là gì | Dùng ở phiên |
|---|---|---|
| **AK** | Cảnh **Căng tin thuộc hạ** (bàn ăn dài, góc bếp, bảng việc trên tường) | 8.1 + 8.2 |
| **AL** | Tờ rời **việc làm**: icon 6 việc, ba lô, túi đồ mang về, cuộn báo cáo | 8.1 |
| **AM** | Tờ rời **bếp + 12 món ăn** + icon no bụng | 8.2 |
| **AN** | Cảnh **Bờ ao** (nhìn ra mặt ao từ cầu gỗ) | 8.3 |
| **AO** | Tờ rời **đồ câu + 16 thứ câu được** | 8.3 |

Chưa có ảnh thì phiên đó vẫn làm được bằng hình tạm, có ảnh thì tớ thay.

## Cách gửi

1. **Cảnh (AK, AN):** gửi trong **cuộc chat ChatGPT đã vẽ các cảnh** (Vườn, Lò, Tiệm, sân trận). Chat mới thì đính kèm `4-nu-tre.png` và `1-vuon.png` làm mẫu nét. Dán **khối STYLE CẢNH** trong `prompt-canh.md` (đoạn đầu file đó), rồi dán cảnh.
2. **Tờ rời (AL, AM, AO):** gửi trong **cuộc chat đã vẽ tờ icon** (tờ D, L hay AA). Chat mới thì đính kèm `to-d-icon.png` làm mẫu. Dán khối STYLE TỜ RỜI dưới đây, rồi dán tờ.
3. Gửi tớ ảnh nào tớ soát ảnh đó: đủ món chưa, có dính chữ thừa không, có lỡ vẽ người vào cảnh không.

## Khối STYLE TỜ RỜI (giống mọi tờ trước)

```
STYLE: same art style as the icon and item sheets above: detailed chibi pixel art, crisp dark outline (#1c1426), soft 3-4 shade ramps, purple-leaning shadows, warm gold highlights. Sprite sheet on a plain flat light-grey background, every item separated with plenty of space and a small English label under it. No text except the labels. Fully original, not based on any existing game.
```

## Tờ AK. Cảnh Căng tin thuộc hạ (dán sau khối STYLE CẢNH)

```
SCENE: the minions' staff canteen, a shabby but cosy wooden mess hall behind the witch's hut, at night, warm lantern light. Dark wooden plank walls, wooden floor.
Centre: ONE long, low wooden dining table seen from the front, with EMPTY mismatched stools and crates along the front side (about 8 seats, spaced evenly, nothing on them), a few empty chipped bowls and a jug on the table. Minions will be placed sitting at it later, so keep the seats and the floor in front of the table clear.
Left corner: a small cooking corner: a squat iron stove with an EMPTY flat stovetop (no pan, no fire inside, a pan and fire are added later), a shelf of jars and hanging dried fish, garlic and chili strings, a chopping block.
Right wall: a big cork notice board with pinned blank paper notes and pictogram cards (a watering can, a coin bag, a magnifying glass, a letter, a pickaxe, a broom), plus a row of empty wall hooks with tiny backpacks.
Back wall: a round window showing the purple night sky and moon, a crooked "staff only" style door with only a pictogram of a little horned head (no text).
Details: string lights, a lazy steaming kettle, a mouse hole, a faded motivational poster with only a pictogram of a flexing arm (no text).
```

## Tờ AL. Việc làm (tờ rời)

```
SHEET: items for the "send minions to work" feature. Icon size, all items the same scale, front view.
Row 1 (job icons, square-ish, each one object on a small round dark-purple badge): "garden duty" (watering can with a carrot), "street selling" (a tray of potion bottles on a strap), "scavenging" (magnifying glass over a pile of junk), "delivery" (sealed letter with wings), "mine shift" (pickaxe and a coal lump), "cleaning" (broom and bucket).
Row 2: "backpack" (small patched backpack, closed), "loot sack" (bulging sack tied with string, a coin peeking out), "report scroll" (a rolled scroll with a wax seal), "report scroll open" (unrolled scroll with only scribbled lines and a doodle of a crying face, no readable text), "away sign" (a tiny wooden door sign with a pictogram of a walking foot), "timer" (a small hourglass with purple sand).
Row 3: "small chest" (wooden), "rare chest" (gold-trimmed, glowing), "fish bait" (a tin can of wriggly purple worms).
```

## Tờ AM. Bếp + món ăn (tờ rời)

```
SHEET: cooking items for the minions' canteen. Dishes all the same plate size, slight top-down 3/4 view, looking delicious but a bit spooky and funny.
Row 1 (kitchen): "frying pan" (empty, iron, side view), "frying pan sizzling" (with a little oil and steam), "stove fire" (small blue-orange flames to sit under the pan, 2 frames: "fire 1", "fire 2"), "smoke puff", "burnt mess" (a black charred lump with a sad face in the smoke).
Row 2 (dishes 1-6): "grilled fish" (a whole charred purple fish on a plate), "mushroom soup" (bowl of glowing purple mushroom soup), "seaweed salad" (dark blue-green seaweed with sesame), "thorn hotpot" (small clay hotpot, red broth, thorny vines and chili, bubbling), "lotus cake" (pale blue lotus-shaped cakes), "double chili stir-fry" (red chilies fried with more red chilies, a tiny fire on top).
Row 3 (dishes 7-12): "moldy rice ball" (rice ball with a cute fuzzy green mold spot, a little leaf on top), "old boot soup" (a bowl of soup with an old boot sticking out, still somehow appetising), "braised fish clay pot" (caramel-brown fish in a small clay pot, steam), "fog dessert" (a glass cup of layered misty sweet soup with jelly cubes), "ghost crab skewers" (skewers of translucent pale crabs), "chaos hotpot" (big pot overflowing with everything: fish tail, mushroom, chili, a boot, sparkles).
Row 4 (feeding UI): "full meter icon" (a drumstick on a round badge), "empty meter icon" (bone only), "heart" (small pink heart), "favourite star" (gold star with a tiny fork), "burp cloud" (small round cloud puff), "empty bowl" (licked clean, shiny).
```

## Tờ AN. Cảnh Bờ ao (dán sau khối STYLE CẢNH)

```
SCENE: the murky teal pond at the edge of the witch's garden, close-up, seen from the end of a short wooden dock at night. The whole image is mostly calm dark pond water.
Bottom-left corner: the end of an old wooden dock (planks, a rope post, a small bucket and a tin can), cut off by the image edge as if the viewer stands on it. Keep the bottom-left area simple; a fishing rod will be drawn over it later.
Centre: a WIDE, EMPTY, open area of calm dark teal water with a soft moon reflection, nothing floating there (the bobber and splashes are added later).
Around the edges: lily pads with a few glowing flowers, reeds and cattails on the left and right banks, a sunken old boot and a broken rowboat half under water on the right, a few fireflies, distant dark pine hills and the purple sky with a crescent moon at the top.
The far bank shows the crooked hut's glowing window very small in the distance.
```

## Tờ AO. Đồ câu + thứ câu được (tờ rời)

```
SHEET: fishing items. Catches drawn side view, each about the size of a large icon, all on the same scale, facing LEFT.
Row 1 (gear): "fishing rod" (a crooked wooden witch's rod with a bat-wing reel, drawn diagonally from bottom-left to top-right, line NOT drawn), "bobber" (red-and-white with a tiny skull on top), "bobber dip" (half sunk, small ripple), "splash" (big water splash), "ripple ring" (flat teal ring on water, 2 sizes: "ripple small", "ripple big"), "exclamation burst" (a yellow spiky burst shape, no letters).
Row 2 (common fish): "bog minnow" (tiny grey fish with big worried eyes), "purple perch" (stripy purple fish), "mudskipper" (brown, grumpy face), "frog-faced carp" (fat carp with a frog face), "candle eel" (thin eel with a little flame on its head).
Row 3 (uncommon and rare): "ghost crab" (translucent pale crab), "moon koi" (white-gold koi with a crescent mark), "bat ray" (small dark ray with bat wings), "witch's catfish" (catfish with a tiny pointy hat), "pond king" (big golden fish wearing a crown, smug, rare, a soft glow).
Row 4 (junk and oddities): "old boot", "rusty tin can", "love letter in a bottle" (a bottle with a heart-sealed note), "lost sock" (stripy), "cursed rubber duck" (a black rubber duck with red eyes), "treasure pouch" (small pouch of gold coins tied with seaweed).
```
