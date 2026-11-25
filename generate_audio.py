"""
يولّد كل تعليقات اللعبة الصوتية كملفات MP3 مرة واحدة.

التشغيل (من جذر المشروع):
    pip install gtts
    python generate_audio.py            # يولّد الملفات الناقصة فقط
    python generate_audio.py --list     # يعرض النصوص بدون توليد
    python generate_audio.py --force    # يعيد توليد الكل

الناتج:  public/audio/*.mp3  +  public/audio/manifest.json
"""
import hashlib, json, os, re, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(ROOT, "public", "audio")
DATA_FILES = [
    os.path.join(ROOT, "src", "data", "worldsData.ts"),
    os.path.join(ROOT, "src", "data", "storyScenes.ts"),
]
# لو ملفات data عندك مش في src/data، السكربت يدوّر هنا كمان
ALT_DIRS = [ROOT, os.path.join(ROOT, "data")]

STRIP_TASHKEEL = False  # لو القراءة بالتشكيل غريبة، خليها True
TASHKEEL = re.compile(r"[\u064B-\u065F\u0670\u0640]")

# نصوص ثابتة بتتنطق من الكود (حافظ عليها مطابقة للكود)
STATIC_TEXTS = [
    "أَهْلًا بِكَ فِي رِحْلَةِ عُمَر! هَيَّا بِنَا نَبْدَأُ الْمُغَامَرَة",  # TitleScreen
    "تَقْرِيرُ الْإِنْجَاز",                                                   # TitleScreen
    # adaptiveEngine.getEncouragingMessage
    "أحسنت يا بطل! استماع رائع وذكي!",
    "رائع جداً! لقد ساعدت عمر في استعادة الصوت!",
    "ممتاز! أذنك السحرية تسمع بدقة فائقة!",
    "عمل مبهر! البوابة السحرية تفرح بك!",
    "بطل الاستماع! خطوة جديدة نحو الكنز!",
    "أنت تقترب جداً! دعنا نستمع مرة أخرى معاً.",
    "حاول ثانية يا بطل، أنت قادر على اكتشافها!",
    "لا بأس، الاستماع يحتاج إلى هدوء وتركيز!",
    "ركز في الصوت جيداً.. أنت تستطيع فعلها!",
]

STR = r"'((?:[^'\\]|\\.)*)'"
def field(name):
    return re.compile(r"\b" + name + r"\s*:\s*" + STR)

def unescape(s):
    return s.replace("\\'", "'").replace('\\"', '"').replace("\\n", " ")

def find_files():
    found = []
    for p in DATA_FILES:
        if os.path.exists(p):
            found.append(p)
    if len(found) < 2:
        for d in ALT_DIRS:
            for n in ("worldsData.ts", "storyScenes.ts"):
                p = os.path.join(d, n)
                if os.path.exists(p) and p not in found:
                    found.append(p)
    return found

def collect_texts():
    texts = list(STATIC_TEXTS)
    for path in find_files():
        src = open(path, encoding="utf-8").read()

        # مشاهد القصة + مقدمات واحتفالات العوالم
        for name in ("narration", "introNarration", "celebrationNarration"):
            texts += [unescape(m) for m in field(name).findall(src)]

        # الأنشطة: النص الكامل زي ما ActivityShell بيركّبه
        # نقسم الملف على بلوكات الأنشطة بالـ id
        blocks = re.split(r"\n\s*\{\s*\n\s*id:\s*'w\d-act\d'", src)[1:]
        for b in blocks:
            ins = field("instructionText").search(b)
            spk = field("spokenAudioText").search(b)
            hint = field("hint").search(b)
            if ins and spk:
                texts.append(f"{unescape(ins.group(1))} .. {unescape(spk.group(1))}")
            if hint:
                texts.append(f"تلميح: {unescape(hint.group(1))}")
            for m in field("label").findall(b):
                texts.append(unescape(m))
            for m in field("instruction").findall(b):  # خطوات متعددة إن وُجدت
                texts.append(unescape(m))

    seen, out = set(), []
    for t in texts:
        t = t.strip()
        if t and t not in seen:
            seen.add(t)
            out.append(t)
    return out

EMOJI = re.compile(
    "[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u2705\u274C]"
)

def clean_for_speech(text):
    """يشيل الإيموجي والرموز اللي gTTS مش بينطقها، ويحوّل ➜ إلى (ثم)."""
    t = text.replace("➜", " ثم ").replace("+", "،")
    t = EMOJI.sub("", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t

def file_name(text):
    return hashlib.md5(text.encode("utf-8")).hexdigest()[:16] + ".mp3"

def main():
    texts = collect_texts()
    if "--list" in sys.argv:
        for i, t in enumerate(texts, 1):
            print(f"{i:3}. {t}")
        print(f"\nالمجموع: {len(texts)} جملة")
        return

    from gtts import gTTS
    os.makedirs(OUT_DIR, exist_ok=True)
    force = "--force" in sys.argv
    manifest, failed = {}, []

    for i, text in enumerate(texts, 1):
        name = file_name(text)
        path = os.path.join(OUT_DIR, name)
        manifest[text] = name
        if os.path.exists(path) and not force:
            print(f"[{i}/{len(texts)}] موجود  {text[:40]}")
            continue
        spoken = clean_for_speech(text)
        if STRIP_TASHKEEL:
            spoken = TASHKEEL.sub("", spoken)
        ok = False
        for attempt in range(3):
            try:
                gTTS(text=spoken, lang="ar", slow=False).save(path)
                ok = True
                break
            except Exception as e:
                print(f"   محاولة {attempt + 1} فشلت: {e}")
                time.sleep(2 * (attempt + 1))
        if ok:
            print(f"[{i}/{len(texts)}] تم     {text[:40]}")
            time.sleep(0.6)  # لتجنب الحظر المؤقت من جوجل
        else:
            failed.append(text)
            manifest.pop(text, None)

    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\nانتهى: {len(manifest)} ملف جاهز، {len(failed)} فشل")
    for t in failed:
        print("  فشل:", t)

if __name__ == "__main__":
    main()
    