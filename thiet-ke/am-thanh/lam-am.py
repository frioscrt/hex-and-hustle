#!/usr/bin/env python3
"""Tải + cắt âm thanh cho game (cần ffmpeg).

Mọi file đều CC0 (tặng công cộng): lấy từ OpenGameArt và Kenney, qua bản lưu trên GitHub
của zuujis-cc0 (máy Claude không vào được opengameart.org). Nguồn từng file ghi ở am-thanh/NGUON.md.

  python3 thiet-ke/am-thanh/lam-am.py            # làm lại am-thanh/hu + am-thanh/nhac + NGUON.md
  python3 thiet-ke/am-thanh/lam-am.py --nghe DIR # cắt 45 giây đầu mỗi bài ứng viên để nghe thử

Đổi bài cho một cảnh: sửa NHAC bên dưới (tên trong UNG_VIEN) rồi chạy lại.
"""
import os, re, subprocess, sys, urllib.parse, urllib.request

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TAI = os.path.join(GOC, "thiet-ke", "am-thanh", ".tai")
GH = "https://raw.githubusercontent.com/zuujis-cc0/{}/HEAD/{}"
OGA = "https://opengameart.org/content/{}"

# ---------- nguồn: khoá -> (kho, đường dẫn trong kho, tên gốc, tác giả, trang gốc OpenGameArt) ----------
KN = "opengameart-kenney-sound-effect"
UI = "interface-sounds/kenney_interfaceSounds/Audio/"
RPG = "50-rpg-sound-effects/RPGsounds_Kenney/OGG/"
SE = "opengameart-sound-effect"
NGUON = {
  # Kenney
  "click": (KN, UI + "click_002.ogg", "Interface Sounds", "Kenney", "interface-sounds"),
  "error4": (KN, UI + "error_004.ogg", "Interface Sounds", "Kenney", "interface-sounds"),
  "error2": (KN, UI + "error_002.ogg", "Interface Sounds", "Kenney", "interface-sounds"),
  "open": (KN, UI + "open_001.ogg", "Interface Sounds", "Kenney", "interface-sounds"),
  "close": (KN, UI + "close_001.ogg", "Interface Sounds", "Kenney", "interface-sounds"),
  "pluck": (KN, UI + "pluck_001.ogg", "Interface Sounds", "Kenney", "interface-sounds"),
  "coins": (KN, RPG + "handleCoins.ogg", "50 RPG sound effects", "Kenney", "50-rpg-sound-effects"),
  "pot": (KN, RPG + "metalPot1.ogg", "50 RPG sound effects", "Kenney", "50-rpg-sound-effects"),
  "door": (KN, RPG + "doorClose_2.ogg", "50 RPG sound effects", "Kenney", "50-rpg-sound-effects"),
  # OpenGameArt
  "whoosh": (SE + "-3", "air-whoosh/whoosh2_0.wav", "Air whoosh", "pyranostudios", "air-whoosh"),
  "sow": (SE + "-9", "sow-seeds/sow_0.ogg", "Sow seeds", "themightyglider", "sow-seeds"),
  "shovel": (SE + "-9", "shovel-sound/shovel_0.ogg", "Shovel Sound", "themightyglider", "shovel-sound"),
  "anvil": (SE + "-9", "hammer-on-anvil/forger_0.ogg", "Hammer on Anvil", "themightyglider", "hammer-on-anvil"),
  "water": (SE + "-9", "waterflow-sound/waterflow.mp3", "Waterflow Sound", "TyberiusGames", "waterflow-sound"),
  "coin5": (SE + "-9", "12-coin-sound-effects/coins_-_starninjas/coin.5.ogg", "12 Coin Sound Effects", "StarNinjas", "12-coin-sound-effects"),
  "coin1": (SE + "-9", "12-coin-sound-effects/coins_-_starninjas/coin.1.ogg", "12 Coin Sound Effects", "StarNinjas", "12-coin-sound-effects"),
  "bubble2": (SE + "-9", "bubble-sound-effects/bubbles-single2.wav", "Bubble Sound Effects", "BMacZero", "bubble-sound-effects"),
  "bubbleloop": (SE + "-9", "bubble-sound-effects/bubbles-loop1-amp.wav", "Bubble Sound Effects", "BMacZero", "bubble-sound-effects"),
  "magic1": (SE + "-11", "magic-spell-sfx/magical_1_0.ogg", "Magic Spell SFX", "JaggedStone", "magic-spell-sfx"),
  "magic3": (SE + "-11", "magic-spell-sfx/magical_3.ogg", "Magic Spell SFX", "JaggedStone", "magic-spell-sfx"),
  "magic5": (SE + "-11", "magic-spell-sfx/magical_5.ogg", "Magic Spell SFX", "JaggedStone", "magic-spell-sfx"),
  "explo": (SE + "-11", "chunky-explosion/Chunky Explosion.mp3", "Chunky Explosion", "Joth", "chunky-explosion"),
  "doorbell": (SE + "-11", "doorbell-ring/doorbell-old-tring.ogg", "Doorbell ring", "qubodup", "doorbell-ring"),
  "glass": (SE + "-11", "glass-break/glass_breaking.wav", "Glass Break", "TinyWorlds", "glass-break"),
  "bell": (SE + "-11", "bell-dingschimes/bell_ding3.wav", "Bell dings/chimes", "PWL", "bell-dingschimes"),
  "crow": (SE, "crow/crow_0.ogg", "Crow", "fvcalderan", "crow"),
  "laugh1": (SE + "-11", "evil-laughter/qubodupevillaughter.flac", "Evil laughter", "qubodup", "evil-laughter"),
  "laugh2": (SE + "-11", "evil-laughter-0/eviljest.flac", "evil laughter", "VennStone", "evil-laughter-0"),
}
# ---------- nhạc ứng viên: khoá -> (kho, đường dẫn, tên bài, tác giả, trang gốc) ----------
M = "opengameart-music-"
UNG_VIEN = {
  "mb-waltz": (M + "45", "4-music-box-tracks/4_music_box_tracks_ogg/musicbox1_spooky_waltz.ogg", "Music Box: Spooky Waltz", "Aureolus_Omicron", "4-music-box-tracks"),
  "mb-polka": (M + "45", "4-music-box-tracks/4_music_box_tracks_ogg/musicbox4_happy_polka.ogg", "Music Box: Happy Polka", "Aureolus_Omicron", "4-music-box-tracks"),
  "witch-kesiah": (M + "10", "witch-kesiah/witch_kesiah_0.mp3", "Witch Kesiah", "ShggothSlave", "witch-kesiah"),
  "spooky-tune": (M + "24", "spooky-tune/spooky_tune_1.mp3", "Spooky Tune", "tamesu", "spooky-tune"),
  "good-night": (M + "4", "fantasy-good-night/fantasy_good_night.mp3", "Fantasy, good night", "haruta", "fantasy-good-night"),
  "hullabaloo": (M + "64", "halloween-hullabaloo/Halloween Hullabaloo.mp3", "Halloween Hullabaloo", "StarlightFrost", "halloween-hullabaloo"),
  "spooky-fester": (M + "24", "spooky-fester/spooky_2.mp3", "Spooky Fester", "Eldritch Grim", "spooky-fester"),
  "sneaking": (M + "54", "sneaking-around/sneaking_around_.wav", "Sneaking Around", "Umplix", "sneaking-around"),
  "magician-village": (M + "19", "magician-village-loop/magician_village_in_game.ogg", "Magician Village Loop", "beardalaxy", "magician-village-loop"),
  "welcome-shop": (M + "45", "welcome-to-the-item-shop/welcome_to_the_item_shop_1.ogg", "Welcome to the Item Shop", "congusbongus", "welcome-to-the-item-shop"),
  "item-shop": (M + "77", "item-shop/Item Shop_0.mp3", "Item Shop", "controllerhead", "item-shop"),
  "quirky-jazz": (M + "39", "quirky-jazz/quirky_jazz_0.mp3", "Quirky Jazz", "Spring Spring", "quirky-jazz"),
  "med-explore": (M + "59", "medieval-exploration/Exploration_0.mp3", "Medieval: Exploration", "RandomMind", "medieval-exploration"),
  "overworld": (M + "6", "overworld-theme-0/platformer_0.ogg", "Overworld Theme", "Louswan", "overworld-theme-0"),
  "happy-swamp": (M + "5", "happy-swamp/happy_swamp_0.mp3", "Happy Swamp", "ShggothSlave", "happy-swamp"),
  "iremos-forest": (M + "18", "iremos-forest-theme-loop/iremos_forest_in_game.ogg", "Iremos Forest Theme Loop", "beardalaxy", "iremos-forest-theme-loop"),
  "med-battle": (M + "59", "medieval-battle/battle_8.mp3", "Medieval: Battle", "RandomMind", "medieval-battle"),
  "fierce": (M + "4", "fierce-battle/fierce_battle_3.mp3", "fierce battle!", "haruta", "fierce-battle"),
  "uphill": (M + "61", "uphill-battle/Uphill Battle.ogg", "Uphill Battle", "congusbongus", "uphill-battle"),
  "unique-boss": (M + "9", "unique-boss-battle/unique_boss_battle_5.mp3", "unique boss battle", "haruta", "unique-boss-battle"),
}
NGUON.update(UNG_VIEN)

# ---------- bài đang dùng cho từng cảnh (ruộng nghe chung nhạc vườn) ----------
NHAC = {"vuon": "mb-waltz", "lo": "hullabaloo", "tiem": "welcome-shop", "ban-do": "med-explore", "tran": "med-battle"}

# ---------- hiệu ứng: tên trong game -> (nguồn, dài tối đa giây, bộ lọc thêm, đỉnh dB) ----------
HU = {
  "bam": ("click", None, "", -6),
  "khong": ("error4", None, "", -6),
  "mo": ("open", None, "", -5),
  "dong": ("close", None, "", -5),
  "chuyen": ("whoosh", 0.7, "", -6),
  "gieo": ("sow", None, "", -3),
  "tuoi": ("water", 1.4, "afade=t=in:d=0.1", -4),
  "thu": ("pluck", None, "", -3),
  "quy": ("magic3", None, "", -3),
  "xu": ("coin5", None, "", -4),
  "xu-to": ("coins", None, "", -1),
  "tra": ("coin1", None, "", -4),
  "mua": ("pot", None, "", -3),
  "don-dat": ("shovel", None, "", -3),
  "khuay-giua": ("magic5", None, "", -3),
  "khuay-vung": ("bubble2", None, "", -3),
  "khuay-truot": ("error2", None, "", -5),
  "nau-dung": ("magic1", None, "", -3),
  "nau-hong": ("bubbleloop", 1.2, "asetrate=44100*0.75,aresample=44100", -3),
  "no": ("explo", 2.2, "", -1),
  "sua": ("anvil", 1.2, "", -4),
  "khach-toi": ("doorbell", 1.6, "", -4),
  "khach-di": ("door", None, "", -5),
  "bi-bat": ("glass", 1.1, "", -4),
  "don-xong": ("bell", 1.3, "", -4),
  "qua": ("crow", None, "", -3),
  "bu-nhin": ("laugh2", 1.8, "asetrate=44100*1.25,aresample=44100", -4),
  "phu-thuy": ("laugh1", 2.6, "", -3),
  "gieng": ("bubble2", None, "aecho=0.8:0.6:180|360:0.5|0.3,apad=pad_dur=0.6", -4),
}


def tai(khoa):
    kho, duong = NGUON[khoa][:2]
    dich = os.path.join(TAI, kho, duong)
    if not os.path.exists(dich):
        os.makedirs(os.path.dirname(dich), exist_ok=True)
        url = GH.format(kho, urllib.parse.quote(duong))
        print("tải", url)
        urllib.request.urlretrieve(url, dich)
    return dich


def ff(*a):
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *a], check=True)


def lam_hu(ra):
    os.makedirs(ra, exist_ok=True)
    for ten, (k, dai, loc, dinh) in HU.items():
        f = [loc] if loc else []
        f.append("silenceremove=start_periods=1:start_threshold=-50dB")
        if dai:
            f.append(f"atrim=0:{dai},afade=t=out:st={max(dai - 0.25, 0)}:d=0.25")
        fl = ",".join(f)
        src = tai(k)
        o = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", fl + ",volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
        mx = float(re.search(r"max_volume: (-?[\d.]+)", o).group(1))
        ff("-i", src, "-af", f"{fl},volume={dinh - mx}dB", "-ac", "1", "-ar", "44100", "-b:a", "64k", os.path.join(ra, ten + ".mp3"))


def lam_nhac(ra, ds, giay=None):
    os.makedirs(ra, exist_ok=True)
    for ten, k in ds.items():
        cat = ["-t", str(giay)] if giay else []
        mo = f",afade=t=out:st={giay - 3}:d=3" if giay else ""
        ff("-i", tai(k), *cat, "-af", "loudnorm=I=-18:TP=-1.5" + mo, "-ar", "44100", "-ac", "2", "-b:a", "96k", os.path.join(ra, ten + ".mp3"))


def ghi_nguon():
    dung = {k for k, *_ in HU.values()} | set(NHAC.values())
    hang = ["# Nguồn âm thanh", "", "Mọi file trong thư mục này là **CC0** (tặng công cộng, dùng tự do, không bắt ghi công). "
            "Vẫn ghi lại để biết lấy từ đâu. Làm lại bằng `thiet-ke/am-thanh/lam-am.py`.", "",
            "## Nhạc nền", ""]
    for canh, k in NHAC.items():
        _, _, ten, tg, trang = NGUON[k]
        hang.append(f"- `nhac/{canh}.mp3`: \"{ten}\" của {tg} · {OGA.format(trang)}")
    hang += ["", "## Hiệu ứng", ""]
    for ten, (k, *_) in HU.items():
        _, _, goc, tg, trang = NGUON[k]
        hang.append(f"- `hu/{ten}.mp3`: \"{goc}\" của {tg} · {OGA.format(trang)}")
    open(os.path.join(GOC, "am-thanh", "NGUON.md"), "w").write("\n".join(hang) + "\n")


if __name__ == "__main__":
    if "--nghe" in sys.argv:
        lam_nhac(sys.argv[sys.argv.index("--nghe") + 1], {k: k for k in UNG_VIEN}, giay=45)
    else:
        lam_hu(os.path.join(GOC, "am-thanh", "hu"))
        lam_nhac(os.path.join(GOC, "am-thanh", "nhac"), NHAC)
        ghi_nguon()
