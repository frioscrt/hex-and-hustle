# Prompt ChatGPT: 6 phù thủy cho người chơi chọn

6 tờ, mỗi tờ một nhân vật: 3 nam, 3 nữ, mỗi giới trẻ / trung niên / già. Cả 6 tờ dùng **chung một khuôn tư thế** để tớ vẽ lại cho đều. Ngoại hình dưới đây là nháp của tớ, cậu sửa thoải mái trước khi gửi.

Cách gửi: mỗi lần dán **khối STYLE + khối KHUÔN TƯ THẾ + phần riêng của một nhân vật**, xin một ảnh. Tờ nào ra lệch khuôn (thiếu tư thế, đổi màu áo giữa các ô) thì bảo ChatGPT vẽ lại tờ đó.

## Khối STYLE (dán đầu mọi tờ)

```
STYLE: original pixel art character sheet for a cozy-evil witch game. Rich late-handheld-era RPG look: crisp pixels, 3-4 shade ramps per colour, shadows lean purple, highlights lean warm gold, subtle dithering, no anti-aliasing, no blur. Chibi proportions, head about 1/3 of body, about 48px tall at native size, shown enlarged with hard pixel edges. Moody magical palette: night purple #2b1d3a, banner purple #6b3fa0, moss green #4f6b3a, swamp teal #2f5d5a, fire orange #e0763a, potion gold #f2c94c. One dark outline colour #1c1426 everywhere. Every character wears a tall crooked witch hat and a cloak with some purple in it. Smug, mischievous, a bit broke-looking: evil but cute and funny. Fully original design, not based on any existing game, anime or film character, no logos, no text on clothes. Plain flat light-grey background, every pose separated with space and a small English label under it.
```

## Khối KHUÔN TƯ THẾ (dán sau STYLE, giống hệt cho cả 6 tờ)

```
LAYOUT (same for every sheet, same character, same outfit and colours in every cell, full body, facing 3/4 to the right unless noted):
Row 1: "portrait" large bust portrait facing front with smug grin (for the character select screen) · "front" full body standing facing the viewer · "back" full body seen from behind.
Row 2: "idle 1" standing, relaxed · "idle 2" same but breathing in (shoulders and head 1 pixel higher, hat tip sways) · "blink" same as idle 1 with eyes closed.
Row 3: "stir 1" and "stir 2" stirring a big pot with a long wooden ladle (draw only the ladle, no pot) · "water 1" and "water 2" tipping a small battered watering can, drops falling.
Row 4: "hand over" holding a glowing potion bottle out with one hand, other hand open for coins · "exploded" after a furnace blast: soot-black face, frizzy smoking hair, hat crumpled and smoking, dazed spiral eyes · "cast" battle pose casting a purple spell from the staff · "throw" throwing a potion bottle overhand · "hurt" knocked back, wincing.
Keep proportions, hat shape and outfit identical across all cells. No pot, no background scenery.
```

## Phần riêng từng nhân vật (chọn một, dán cuối)

**1. Nam trẻ (~19 tuổi)**
```
CHARACTER: young male witch, about 19. Messy dark-teal hair sticking out under the hat, light freckles, warm medium-tan skin, cheeky lopsided grin, one fang showing. Oversized hooded purple cloak with sleeves too long, patched in two places, worn over a moss-green tunic and baggy trousers, scuffed boots with mismatched laces. Hat a bit too big and slipping, with a cheap tin star pin. Staff: a crooked branch with a glass bottle-cap jewel. Energy: broke student who thinks he is a dark lord.
```

**2. Nam trung niên (~40 tuổi)**
```
CHARACTER: middle-aged male witch, about 40. Neat slicked-back black hair with one grey streak, short pointed goatee, light skin, tired eyes with dark under-eye bags, thin round spectacles, sly half-smile. High-collared dark plum cloak lined with banner purple, tidy waistcoat with a gold pocket-watch chain, a small ledger book tucked in his belt. Hat tall and very straight except the tip, which bends sharply. Staff: a black cane with a gold potion-bottle top. Energy: overworked office manager of evil, always calculating costs.
```

**3. Nam già (~75 tuổi)**
```
CHARACTER: elderly male witch, about 75, slightly hunched. Bald under the hat, huge bushy white eyebrows, very long white beard tucked into his belt, deep brown skin, crinkly grin with one tooth missing. Faded purple robe with moss-green patches and a frayed hem, many pouches on a rope belt, fuzzy slippers instead of boots. Huge droopy wide-brim hat with two tiny mushrooms growing on it. Staff: a gnarled walking stick that doubles as a cane, a small lantern hanging from it. Energy: ancient grumpy grandpa who has been plotting world domination for 50 years and still has not started.
```

**4. Nữ trẻ (~18 tuổi)**
```
CHARACTER: young female witch, about 18. Lavender-pink hair in two messy space buns with loose strands, sharp winged eyeliner, light skin, confident smirk, small heart-shaped mole under one eye. Short cropped purple cloak over a dark teal pleated skirt, striped black and purple stockings, chunky platform boots. Hat short-ish and bent sideways, decorated with a gold crescent charm and a stitched-on bat patch. Staff: a slim wand with a star-shaped potion-gold tip. Energy: bratty genius who brews potions to fund her takeover and her snack habit.
```

**5. Nữ trung niên (~38 tuổi)**
```
CHARACTER: middle-aged female witch, about 38, tall and elegant. Long wavy wine-red hair over one shoulder, warm brown skin, beauty mark near her lips, gold hoop earrings, heavy-lidded villain smile. Floor-length dark purple gown-cloak with a high pointed collar, fire-orange lining, gold belt with a skull-shaped buckle, pointed heeled boots. Hat very tall and sharply crooked, with a wide brim and a fire-orange ribbon. Staff: a long black staff topped with a caged flame. Energy: classic glamorous villainess who is secretly stressed about rent.
```

**6. Nữ già (~70 tuổi)**
```
CHARACTER: elderly female witch, about 70, small and hunched. White hair in a tight bun poking out under the hat, light olive skin, big crooked nose with a tiny wart, sharp twinkling eyes, wide toothy cackle. Patched moss-green shawl over a faded purple dress, apron with potion stains, striped socks and worn ankle boots. Hat crumpled and leaning, with a black crow feather tucked in the band. Staff: a crooked cane with a small cauldron-shaped charm. Energy: sweet-looking granny who is actually the most evil one and haggles over every coin.
```
