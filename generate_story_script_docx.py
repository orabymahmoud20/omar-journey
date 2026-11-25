# -*- coding: utf-8 -*-
"""Generate STORY_SCRIPT.docx — سيناريو لعبة رحلة عمر بتنسيق وورد عربي RTL."""
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

NAVY = "1E3A5F"; BLUE = "45BDE5"; PURPLE = "9D85FF"; GOLD = "FFCB72"; LIGHT = "E4F7FF"
FONT = "Simplified Arabic"

def set_rtl(paragraph):
    pPr = paragraph._p.get_or_add_pPr()
    bidi = OxmlElement('w:bidi'); pPr.append(bidi)
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT

def set_run(run, size=14, bold=False, color="1E3A5F", font=FONT):
    run.font.name = font; run.font.size = Pt(size); run.font.bold = bold
    run.font.color.rgb = RGBColor.from_string(color)
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = OxmlElement('w:rFonts'); rPr.append(rFonts)
    for attr in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'):
        rFonts.set(qn(attr), font)
    szCs = OxmlElement('w:szCs'); szCs.set(qn('w:val'), str(int(size * 2))); rPr.append(szCs)

def set_cell_bg(cell, hex_fill):
    shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear'); shd.set(qn('w:fill'), hex_fill)
    cell._tc.get_or_add_tcPr().append(shd)

doc = Document()

# Page setup: A4, RTL section
for section in doc.sections:
    section.page_width, section.page_height = Cm(21), Cm(29.7)
    section.top_margin = section.bottom_margin = Cm(2)
    section.left_margin = section.right_margin = Cm(2)
    sectPr = section._sectPr
    bidi = OxmlElement('w:bidi'); sectPr.append(bidi)

# Base style
normal = doc.styles['Normal']
normal.font.name = FONT; normal.font.size = Pt(14)
normal.paragraph_format.space_before = Pt(4); normal.paragraph_format.space_after = Pt(6)

def para(text, size=14, bold=False, color="1E3A5F", space_after=6):
    p = doc.add_paragraph(); set_rtl(p); p.paragraph_format.space_after = Pt(space_after)
    r = p.add_run(text); set_run(r, size, bold, color)
    return p

def h1(text):
    p = doc.add_paragraph(); set_rtl(p)
    p.paragraph_format.space_before = Pt(18); p.paragraph_format.space_after = Pt(8)
    pPr = p._p.get_or_add_pPr()
    pPr.append(OxmlElement('w:pageBreakBefore') if False else OxmlElement('w:keepNext'))
    r = p.add_run(text); set_run(r, 22, True, NAVY)
    # underline accent
    pPr2 = p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr'); bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single'); bottom.set(qn('w:sz'), '12'); bottom.set(qn('w:space'), '2'); bottom.set(qn('w:color'), BLUE)
    pBdr.append(bottom); pPr2.append(pBdr)

def h2(text):
    p = doc.add_paragraph(); set_rtl(p)
    p.paragraph_format.space_before = Pt(12); p.paragraph_format.space_after = Pt(6)
    p._p.get_or_add_pPr().append(OxmlElement('w:keepNext'))
    r = p.add_run(text); set_run(r, 17, True, PURPLE)

def bullet(text, bold_prefix=None):
    p = doc.add_paragraph(); set_rtl(p)
    p.paragraph_format.right_indent = Cm(0.75); p.paragraph_format.space_after = Pt(3)
    r0 = p.add_run('•  '); set_run(r0, 14, True, BLUE)
    if bold_prefix:
        r1 = p.add_run(bold_prefix); set_run(r1, 14, True, NAVY)
    r2 = p.add_run(text); set_run(r2, 14, False, "1E3A5F")

def quote(text):
    p = doc.add_paragraph(); set_rtl(p)
    p.paragraph_format.right_indent = Cm(1.0); p.paragraph_format.left_indent = Cm(0.5)
    p.paragraph_format.space_after = Pt(6)
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear'); shd.set(qn('w:fill'), LIGHT); pPr.append(shd)
    r = p.add_run(text); set_run(r, 13, False, NAVY)

def make_table(headers, rows, widths, header_bg=NAVY, header_color="FFFFFF", size=12):
    t = doc.add_table(rows=len(rows) + 1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    for i, (w) in enumerate(widths):
        for row in t.rows:
            row.cells[i].width = Cm(w)
    for i, htext in enumerate(headers):
        cell = t.cell(0, i); set_cell_bg(cell, header_bg)
        cp = cell.paragraphs[0]; set_rtl(cp); cp.paragraph_format.space_after = Pt(2)
        r = cp.add_run(htext); set_run(r, size, True, header_color)
    for ri, row in enumerate(rows):
        for ci, cell_text in enumerate(row):
            cell = t.cell(ri + 1, ci)
            if ri % 2 == 1: set_cell_bg(cell, "F3EFFF")
            cp = cell.paragraphs[0]; set_rtl(cp); cp.paragraph_format.space_after = Pt(2)
            r = cp.add_run(cell_text); set_run(r, size, False, "1E3A5F")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t

# ---------- Cover ----------
para("", 12, space_after=30)
para("رحلة عمر", 44, True, NAVY, space_after=0)
para("OMAR'S JOURNEY", 16, True, BLUE, space_after=16)
para("سيناريو القصة الكامل للعبة التعليمية", 20, True, PURPLE, space_after=40)
para("لعبة قصصية تفاعلية للأطفال (5–8 سنوات) تدعم مهارات الوعي الصوتي والذاكرة السمعية والاستماع في 5 عوالم سحرية", 14, False, "555555", space_after=120)
make_table(["بيانات الوثيقة"], [
    ["العنوان: سيناريو لعبة «رحلة عمر» — Omar's Journey"],
    ["اللغة: العربية الفصحى المبسطة"],
    ["الفئة العمرية: 5 – 8 سنوات"],
    ["الشكل: سرد + حوارات + ربط كل مشهد بالأنشطة التعليمية الخمسة لكل عالم"],
    ["الاستخدام: مرجع الإنتاج الصوتي (TTS/تسجيل) ومشاهد الفيديو والاحتفالات والتطبيق"],
], [15], header_bg=NAVY, size=13)
doc.add_page_break()

# ---------- 1. نظرة عامة ----------
h1("١. نظرة عامة على القصة")
para("عمر، طفل في المدرسة، يستغرق في النوم أثناء الحصة، فيجد نفسه في حلمٍ سحري داخل «عالم الأصوات والكلمات».")
para("انبعث نور ذهبي من كتاب الحروف، وانفتحت بوابة نحو خمسة عوالم، في كل عالم صوتٌ ضائع أو تحدٍّ سمعي يجب حلّه.")
para("في النهاية يستعيد عمر كل الأصوات، ويستيقظ في فصله فخوراً بنفسه.")
para("الرسالة التربوية: الاستماع الدقيق مهارة تُكتسب بالمتعة، وكل حرف وصوت له روح وذاكرة.", bold=True, color=PURPLE)

# ---------- 2. الشخصيات ----------
h1("٢. الشخصيات")
make_table(["الشخصية", "الدور", "نبرة الصوت"], [
    ["عمر", "بطل الرحلة، طفل فضولي شجاع", "متحمس، بريء، يسأل كثيراً"],
    ["الفراشة الذهبية (لولو)", "المرشدة السحرية في غابة الأصوات", "حانية، مرحة، تشجع دائماً"],
    ["الأستاذ/الحكيم نور", "صوت الحكمة في بداية الحلم ونهايته", "دافئ، هادئ، مطمئن"],
    ["التروس والأنابيب (المصنع)", "شخصيات ميكانيكية مرحة في مصنع الذاكرة", "أصوات معدنية مرحة + ضحكات"],
    ["عازف القرية / ساعة القرية", "أهل قرية الألحان", "غنائية، إيقاعية"],
    ["بلورات الجسر", "حراس جسر الكريستال", "أصوات بلورية صافية"],
    ["كرة الحكمة الذهبية / التاج", "حارس القلعة الأخير", "مهيب ودافئ، مثل بطل خارق"],
], [4.5, 6.0, 5.5])

# ---------- 3. الافتتاح ----------
h1("٣. المشهد الافتتاحي (بروموغ)")

h2("المشهد ١ — «في الفصل المدرسي»  (scene-intro-1)")
bullet("photo_scen_1_sleep_boy — الفيديو: ", bold_prefix="")
bullet("في يوم هادئ داخل الفصل المدرسي، جلس عمر يتابع درسه.. شعر بالنعاس الشديد وأغمض عينيه بهدوء.", bold_prefix="السرد: ")
bullet("عمر يستغرق في النوم داخل الفصل.. لتبدأ رحلة الخيال!", bold_prefix="الترجمة على الشاشة: ")
quote("عمر: (يتثاءب) ما أجمل هذا الفصل.. لكن عيوني تنغلق من النعاس..")

h2("المشهد ٢ — «توهج كتاب الحروف السحري»  (scene-intro-2)")
bullet(" scen_2_book", bold_prefix="الفيديو:")
bullet("وفجأة، انبعث نور ذهبي من صفحات كتاب الحروف! طارت الأصوات والكلمات في الهواء، وفُتحت بوابة سحرية نحو عالم عجيب!", bold_prefix="السرد: ")
bullet("كتاب الحروف يفتح بوابة سحرية نحو عوالم الأصوات!", bold_prefix="الترجمة على الشاشة: ")
quote("نور (الحكيم): يا عمر.. لطالما فقدت الحروف أصواتها في العالم السحري. هل تقبل أن تعيدها؟")
quote("عمر: (يفتح عينيه مندهشاً) أنا؟! طبعاً أقبل!")
quote("نور: إذن خذ هذه البوصلة السحرية.. فقط المستمع الجيد يجد طريقه.")

# ---------- 4. العالم 1 ----------
h1("٤. العالم الأول — «غابة الأصوات الناقصة»")
para("المهارة المستهدفة: الوعي الصوتي والإغلاق السمعي", bold=True, color=BLUE)
bullet("استيقظ عمر في غابة خضراء ساحرة! ظهرت له فراشة مضيئة وقالت: مرحباً بك يا عمر، لقد ضاعت بعض الأصوات السحرية، ونحتاج لمساعدتك لإعادتها!", bold_prefix="مشهد الدخول (scene-w1-forest): ")

h2("حوار الدخول")
quote("لولو (الفراشة): أهلاً بك في غابة الأصوات الناقصة! أنا لولو، مرشدتك في هذه الرحلة.")
quote("عمر: لماذا أصوات الغابة غريبة؟")
quote("لولو: لأن أول أصوات الكلمات ضاعت! التمثال لا يقول «أَسد» بل «ـسد».. والمصباح لا يقول «نُور» بل «ـور»!")
quote("عمر: إذن عليّ أن أرد كل صوت لصاحبه؟!")
quote("لولو: بالضبط! هل أنت مستعد؟")

h2("ربط الأنشطة الخمسة بالقصة")
bullet("التمثال الحجري للأسد فقد صوته الأول، فلا يستطيع حراسة باب الغابة. — لولو: اسمع جيداً يا عمر.. «ـسد».. من الذي يزأر في الغابة؟ — عند الإجابة الصحيحة: يزأر الأسد بابتهاج، ويضيء التمثال، وينفتح الباب الحجري.", bold_prefix="w1-act1 — ما الصوت الناقص في (أَسَد)؟ ")
bullet("باب خشبي مزخرف بمقبض ذهبي لا يدور إلا بالصوت الناقص. — لولو: المقبض لا يفتح إلا بالصوت الأول.. «ـاب».. من يبدأ بهذه؟ — عند النجاح: يدور المقبض ببطء وينبعث منه نور أخضر.", bold_prefix="w1-act2 — أكمل اسم الباب السحري (بَاب) ")
bullet("صوت رياح سحرية صافية يتردد بين الأشجار. — لولو: أصغِ.. هذا صوت السين كصفير الرياح الهادئة.. سَـ.. سَـ.. — عند النجاح: تتمايل الأشجار مع نغمة السين.", bold_prefix="w1-act3 — ما الصوت الذي سمعته؟ (سَ) ")
bullet("طائرة حروف ورقية لا تطير إلا بحرف الطاء. — لولو: الطائرة تهتز ولا تقلع! صوتها المفقود: «ـائِرة».. ما الحرف القوي المفخم؟ — عند النجاح: تحلق الطائرة فوق رقاب الأشجار وتنشر بريقاً ذهبياً.", bold_prefix="w1-act4 — لغز الطائرة (طَائِرَة) ")
bullet("لولو: بقي التحدي الأخير! أنا فراشة.. اسمي ينقصه صوتي الأول! — عمر: «ـَرَاشَة».. بالطبع! أنتِ فَـراشة! — عند النجاح: تضيء لولو بقوة، وتنفتح البوابة الكبرى نحو المصنع.", bold_prefix="w1-act5 — تحدي الكلمة المخفية (فَرَاشَة) ")

h2("مشهد الخروج (احتفال)")
quote("لولو: رائع جداً يا بطل! لقد استعدت جميع الأصوات الناقصة وفُتحت البوابة السحرية الأولى بنجاح!")
quote("عمر: إلى أين الآن يا لولو؟")
quote("لولو: اتبع الضوء البنفسجي.. فهناك مصنع الحروف والذاكرة!")

# ---------- 5. العالم 2 ----------
h1("٥. العالم الثاني — «مصنع الحروف والذاكرة»")
para("المهارة المستهدفة: الذاكرة السمعية العاملة والتتابع", bold=True, color=BLUE)
bullet("انتقل عمر إلى مصنع الحروف والذاكرة العجيب! هنا التروس تدور والأنابيب السحرية تحتفظ بتسلسل الأصوات. ساعد عمر في تذكر الترتيب الصحيح!", bold_prefix="مشهد الدخول (scene-w2-factory): ")

h2("حوار الدخول")
quote("صوت المصنع (تروس مرحة): أهلاً.. أهلاً.. بالمستمع الصغير!")
quote("عمر: من يتكلم؟!")
quote("بُرغي (الترس الكبير): أنا بُرغي! هذا المصنع يحفظ كل تسلسل سمعته منذ سنوات!")
quote("عمر: وماذا حدث؟")
quote("بُرغي: جميع الترتيبات اختلطت! صمام الأمان لن يفتح إلا إذا رتبت الأصوات كما سُمعت بالضبط!")

h2("ربط الأنشطة الخمسة بالقصة")
bullet("أنبوبتان تصفران: جرس ثم سيارة. — بُرغي: أطلقنا صوتين متتاليين! من سمع الأول ومن سمع الثاني؟ — عند النجاح: ينقر صمام الأمان نقرة أولى.", bold_prefix="w2-act1 — تذكر تسلسل الأصوات (جرس ← سيارة) ")
bullet("بطاقات تبعثرت على الأرض قرب الرافعة. — بُرغي: ثلاثة أصوات.. عصفور، حافلة، أسد! رتبها كما سمعت! — عند النجاح: تتجمع البطاقات على الحبل كاللافتة.", bold_prefix="w2-act2 — رتب بطاقات الأصوات (عصفور ← حافلة ← أسد) ")
bullet("حروف الباء والألف تتبعثر في الهواء فوق المسار. — بُرغي: حروف «بَاب» تائهة! رتبها من اليمين لليسار: ب ← ا ← ب! — عند النجاح: تلتحم الحروف وتتوهج فوق واجهة المصنع.", bold_prefix="w2-act3 — كوّن كلمة (بَاب) من الحروف المبعثرة ")
bullet("الرافعة تنتظر الصوت الأول لتعمل. — بُرغي: الرافعة لا تتحرك إلا للصوت الأول! ماذا كان أول صوت؟ — عند النجاح: تهدر الرافعة وترفع صندوق التروس.", bold_prefix="w2-act4 — ماذا سمعت أولاً؟ ")
bullet("صندوق نحاسي بقفل رقمي يتكون من ثلاثة رموز صوتية. — بُرغي: آخر مهمة! ثلاثة أصوات بالترتيب.. لا تنسَ أي صوت! — عند النجاح: ينفتح الصندوق وتطير منه قطع تروس ذهبية نحو السماء.", bold_prefix="w2-act5 — فتح صندوق كنز الذاكرة (3 أصوات) ")

h2("مشهد الخروج (احتفال)")
quote("بُرغي: مدهش يا بطل الذاكرة! لقد جمعت الترتيبات الصوتية الصحيحة وأضأت تروس المصنع العجيب!")
quote("عمر: المصنع يعمل الآن! كل شيء ينتظم!")
quote("بُرغي: اتبع الدخان الملون.. ستصل إلى قرية الألحان الزاهية!")

# ---------- 6. العالم 3 ----------
h1("٦. العالم الثالث — «قرية الألحان والانتباه»")
para("المهارة المستهدفة: الانتباه الانتقائي", bold=True, color=BLUE)
bullet("وصل عمر إلى قرية الألحان الزاهية! النغمات تملأ الشوارع، لكن هناك كلمات سرية تحتاج إلى أذن حذرة وتركيز عالٍ لالتقاطها!", bold_prefix="مشهد الدخول (scene-w3-music): ")

h2("حوار الدخول")
quote("عازف القرية (أستاذ دندن): أهلاً بك في قرية الألحان! الموسيقى هنا جميلة، لكنها تصنع ضجيجاً يخفي الكلمات السرية!")
quote("عمر: كلمات سرية؟")
quote("دندن: كل صباح تختبئ كلمة مهمة داخل النشيد والضجيج! من يلتقطها يفوز بمصباح القرية!")
quote("ساعة القرية (رنّة): دِن.. دِن.. الكلمة تتكرر مرتين كل نشيد!")
quote("عمر: إذن أذنايَ ستكونان حذِرتين اليوم!")

h2("ربط الأنشطة الخمسة بالقصة")
bullet("النشيد يعزف مراراً وكلمة «نُور» تختبئ بين المقاطع. — دندن: اسمع النشيد جيداً.. متى تقول «نُور»؟ — عند النجاح: يضيء المصباح الذهبي في ميدان القرية.", bold_prefix="w3-act1 — البحث عن كلمة (نُور) داخل النشيد ")
bullet("ساعة القرية تدق والنغمة تحتوي كلمة مكررة مرتين. — رنّة: عرّف الكلمة التي قلتها مرتين! — عند النجاح: تدق الساعة نغمة النصر.", bold_prefix="w3-act2 — اكتشف الكلمة التي تكررت ")
bullet("صوت دليل القرية يرن في الميدان وفيه وجهة محددة. — دندن: الدليل أخبرك بالوجهة! أين طلب منك أن تذهب؟ — عند النجاح: تظهر لافتة سحرية تشير للطريق.", bold_prefix="w3-act3 — إلى أين ذهب عمر؟ (صوت الدليل) ")
bullet("آلة عزف فيها نغمة واحدة نشاز بين أربع نغمات متطابقة. — دندن: آلة العزف تحتاج معلماً! أي نغمة هي النشاز؟ — عند النجاح: تعزف الآلة لحن الانسجام كاملاً.", bold_prefix="w3-act4 — أي حرف صوته مختلف؟ (النغمة الشاذة) ")
bullet("سوق القرية صاخب، وهمسة واحدة تحمل كلمة السر. — دندن: في وسط كل هذا الضجيج.. من يستطيع التقاط «كِتَاب»؟ — عند النجاح: ينفتح ممر من الضوء بين أكشاك السوق.", bold_prefix="w3-act5 — المحقق المستمع: التقاط كلمة (كِتَاب) ")

h2("مشهد الخروج (احتفال)")
quote("دندن: أنت أذن القرية الذهبية! لقد التقطت كل الكلمات السرية بتركيز!")
quote("عمر: أشعر أن أذنيّ أصبحتا أقوى!")
quote("دندن: الطريق الآن نحو الجسر.. جسر الكريستال الصوتي بانتظارك!")

# ---------- 7. العالم 4 ----------
h1("٧. العالم الرابع — «جسر الكريستال الصوتي»")
para("المهارة المستهدفة: التمييز السمعي", bold=True, color=BLUE)
bullet("أمام عمر نهر متلألئ وجسر كريستالي بديع! لن تضيء درجات الجسر إلا عندما يميّز عمر بين الأصوات المتشابهة والمختلفة بنجاح.", bold_prefix="مشهد الدخول (scene-w4-bridge): ")

h2("حوار الدخول")
quote("بلورة الجسر الأولى (صافية): أيها القادم.. الجسر لن يحملنا فوق النهر إلا بمن يميز الأصوات!")
quote("عمر: كيف أميز؟")
quote("بلورة الجسر الثانية (لامعة): استمع جيداً! إن تشابه الصوتان قلنا «متشابهان»، وإن اختلفا قلنا «مختلفان»!")
quote("عمر: فهمت! الأذنان الدقيقتان تعبران النهر!")

h2("ربط الأنشطة الخمسة بالقصة")
bullet("البلورة الأولى تختبر التطابق الصوتي. — صافية: صوتان.. هل هما التوأم أم الغريم؟ — عند النجاح: تشتعل الدرجة البلورية الأولى.", bold_prefix="w4-act1 — هل الصوتان متشابهان أم مختلفان؟ ")
bullet("البلورة الثانية تعرض مجموعة حروف ونغمة واحدة نشاز. — لامعة: بين هذه الحروف نغمة غريبة.. أوجدها! — عند النجاح: تشتعل الدرجة الثانية.", bold_prefix="w4-act2 — أي حرف نغمته مختلفة؟ ")
bullet("صوت هادر يتردد من الكهف القريب. — عمر: هذا زئير.. الأسد أسَد! — عند النجاح: ينفتح باب الكهف ويرحب بالأسد.", bold_prefix="w4-act3 — صوت من هذا الكائن؟ (صوت الأسد) ")
bullet("القاف والكاف: حرفان متقاربان في المخرج. — صافية: القاف من الحلق، والكاف من سقف الحلق.. أيهما سمعت؟ — عند النجاح: تكتمل ثلاث درجات من الجسر.", bold_prefix="w4-act4 — المقارنة بين (قَلْب) و (كَلْب) ")
bullet("الخطوة الأخيرة نحو الضفة الأخرى: اختيار الكلمة المطابقة تماماً. — لامعة: آخر درجة! اختر الكلمة التي تطابق ما سمعت بالضبط! — عند النجاح: يكتمل الجسر بالكامل، وتضيء القلعة في الأفق.", bold_prefix="w4-act5 — العبور النهائي لجسر الكريستال ")

h2("مشهد الخروج (احتفال)")
quote("صافية: عبَرْتَ الجسر بأذنيك فقط! هذا لا يفعله إلا بطل التمييز!")
quote("عمر: أرى قلعة كبيرة! هل هذه نهاية الرحلة؟")
quote("لامعة: هذه قلعة الاستماع والذاكرة الكبرى.. كرة الحكمة تنتظرك!")

# ---------- 8. العالم 5 ----------
h1("٨. العالم الخامس — «قلعة الاستماع والذاكرة»")
para("المهارة المستهدفة: فهم المسموع", bold=True, color=BLUE)
bullet("وأخيراً وصل عمر إلى قلعة الاستماع والذاكرة العظمى! ها هي كرة الحكمة الذهبية تتوهج وتنتظر البطل ليحل التحديات الأخيرة!", bold_prefix="مشهد الدخول (scene-w5-castle): ")

h2("حوار الدخول")
quote("كرة الحكمة الذهبية (بصوت مهيب دافئ): أهلاً بك يا عمر.. لقد سمعتُ عنك من الغابة والمصنع والقرية والجسر!")
quote("عمر: هل أنتِ حارسة القلعة؟")
quote("كرة الحكمة: أنا حارسة الأصوات. هنا تُختبر حاسة الاستماع كاملة: الفهم، والترتيب، والتنفيذ!")
quote("عمر: أنا مستعد لأي تحدٍّ!")
quote("كرة الحكمة: أثبت أنك المستمع الأعظم.. وافتح أبواب العرش!")

h2("ربط الأنشطة الخمسة بالقصة")
bullet("تمثال الحكيم يطلب أمراً سمعياً محدداً لفتح القاعة. — كرة الحكمة: اسمع التعليمة.. ثم نفذ بالضبط ما أمرتك به! — عند النجاح: تنفتح أبواب قاعة العرش.", bold_prefix="w5-act1 — تنفيذ التعليمة السحرية الأولى ")
bullet("البوابة الذهبية تتطلب خطوتين متتاليتين بالترتيب. — كرة الحكمة: خطوة ثم خطوة! لا تسبق الثانية قبل الأولى! — عند النجاح: تُفتح البوابة الذهبية ببطء.", bold_prefix="w5-act2 — تعليمة مركبة من خطوتين ")
bullet("الحارس يهمس بجملة معلوماتية. — كرة الحكمة: حارس القاعة همس بمعلومة.. هل فهمت ماذا قال؟ — عند النجاح: ينحني الحارس إجلالاً ويمرّ عمر.", bold_prefix="w5-act3 — فهم الجملة المسموعة (حارس القاعة) ")
bullet("سجل القلعة التاريخي يرتب خطوات وصوله السحرية. — كرة الحكمة: سجل القلعة لا يكتب إلا الأحداث مرتبة.. رتّب رحلتك من البداية! — عند النجاح: يمتلئ السجل بحروف الذهب.", bold_prefix="w5-act4 — ترتيب أحداث مغامرة عمر ")
bullet("التاج السحري والكرة الذهبية ينتظران آخر جواب. — كرة الحكمة: هذا آخر تحدٍّ يا بطل! كل ما تعلمته في رحلة الأصوات كلها! — عمر: إذن.. أنا جاهز! — عند النجاح: يضيء التاج، تتطاير شرارات ذهبية، وتنفتح نافذة للعودة إلى العالم الحقيقي.", bold_prefix="w5-act5 — تحدي كرة الحكمة الكبرى (التحدي النهائي) ")

h2("مشهد الختام (scene-finale) — «احتفال النصر والعودة»")
bullet("scen_6_castle (ثم العودة إلى الفصل)", bold_prefix="الفيديو: ")
bullet("مبارك يا بطل! لقد استعدت جميع أصوات وكلمات العالم السحري. استيقظ عمر في فصله وهو يشعر بالفخر والسعادة، ممتناً لمساعدتك الرائعة!", bold_prefix="السرد: ")
bullet("أحسنت يا بطل! اكتملت رحلة عمر بنجاح باهر!", bold_prefix="الترجمة على الشاشة: ")
quote("عمر: (يفتح عينيه) الفصل..! كنت أحلم! لكن الكنز ما زال في جيبي!")
quote("المعلم: عمر؟ هل سمعت الدرس؟")
quote("عمر: (يبتسم ويخرج دفتره) نعم يا أستاذ.. كل حرف، كل صوت، كل كلمة!")
quote("نور (همسة أخيرة): وسيبقى في أذنيك إلى الأبد..")
para("الشاشة الأخيرة: «أحسنت! رحلة عمر اكتملت بفضل استماعك الرائع» + عرض عدد النجوم + زر «العب مرة أخرى».", bold=True, color=PURPLE)

# ---------- 9. الاحتفالات ----------
h1("٩. نصوص الاحتفالات بين العوالم (Celebration Narrations)")
make_table(["اللحظة", "النص"], [
    ["إنهاء العالم 1", "رائع جداً يا بطل! لقد استعدت جميع الأصوات الناقصة وفُتحت البوابة السحرية الأولى بنجاح!"],
    ["إنهاء العالم 2", "مدهش يا بطل الذاكرة! لقد جمعت الترتيبات الصوتية الصحيحة وأضأت تروس المصنع العجيب!"],
    ["إنهاء العالم 3", "أنت أذن القرية الذهبية! التقطت كل الكلمات السرية بتركيز عالٍ!"],
    ["إنهاء العالم 4", "عبَرْتَ جسر الكريستال بأذنيك وحدهما! أنت بطل التمييز الصوتي!"],
    ["إنهاء العالم 5", "مبارك يا بطل! التاج على رأسك وكرة الحكمة تتوهج باسمك!"],
], [4, 12])

# ---------- 10. ملاحظات الإخراج ----------
h1("١٠. ملاحظات الإخراج والتنفيذ")
bullet("(أقل من ١٥ كلمة) لتناسب TTS العربية والطفل الصغير.", bold_prefix="الجمل قصيرة ")
bullet("كل صوت/كلمة تُذكر مرتين («سَـ.. سَـ..») لدعم الذاكرة السمعية.", bold_prefix="التكرار مقصود: ")
bullet("بعد كل نجاح تشجيع، وبعد كل خطأ توجيه لطيف («لا بأس.. حاول مرة أخرى»).", bold_prefix="التغذية الراجعة: ")
bullet("لولو (الفراشة)، بُرغي (الترس)، دندن (العازف)، رنّة (الساعة)، صافية ولامعة (بلورتا الجسر)، كرة الحكمة.", bold_prefix="الأسماء موحدة: ")
bullet("شرارة سحرية (sparkle)، بوابة حجرية، تروس معدنية، ضحكة مصنع، نغمة عود، لحن انتصار.", bold_prefix="أصوات المؤثرات: ")
bullet("scen_1 إلى scen_6 + photo_scen_1 + gate_open + gate_round_to_move_boy — يمكن مطابقة كل مشهد مع أقرب فيديو متاح.", bold_prefix="الفيديوهات المتاحة: ")

# ---------- 11. جدول المشاهد ----------
h1("١١. جدول مشاهد اللعبة (مرجع سريع)")
make_table(["الترتيب", "المشهد", "العالم", "الانتقال بعده"], [
    ["١", "scene-intro-1 (الفصل)", "تمهيد", "scene-intro-2"],
    ["٢", "scene-intro-2 (كتاب الحروف)", "تمهيد", "scene-w1-forest"],
    ["٣", "scene-w1-forest (الغابة)", "١", "أنشطة العالم ١"],
    ["٤", "scene-w2-factory (المصنع)", "٢", "أنشطة العالم ٢"],
    ["٥", "scene-w3-music (قرية الألحان)", "٣", "أنشطة العالم ٣"],
    ["٦", "scene-w4-bridge (جسر الكريستال)", "٤", "أنشطة العالم ٤"],
    ["٧", "scene-w5-castle (قلعة الاستماع)", "٥", "أنشطة العالم ٥"],
    ["٨", "scene-finale (العودة للفصل)", "ختام", "خريطة / الشاشة الرئيسية"],
], [2, 6, 2.5, 5.5])

# ---------- 12. دليل نصوص الأسئلة وصورها ----------
import json, re, os, unicodedata

with open(r"D:\omar-journey\activities_dump.json", encoding="utf-8") as f:
    DUMP = json.load(f)

LETTER_NAMES = {
    "alef": "ألف", "baaa": "باء", "taaa": "تاء", "thaaa": "ثاء", "geem": "جيم",
    "haaa": "حاء", "haaee": "خاء", "daal": "دال", "zaal": "ذال", "raaa": "راء",
    "zeen": "زاي", "seen": "سين", "sheen": "شين", "thadee": "صاد", "daadeed": "ضاد",
    "toaaa": "طاء", "zouaaa": "ظاء", "ayen": "عين", "ghaan": "غين", "faaa": "فاء",
    "qaaf": "قاف", "kaaf": "كاف", "laam": "لام", "meeme": "ميم", "none": "نون",
    "waw": "واو", "yaaa": "ياء",
}
OBJECT_NAMES = {
    "lion": "أسد", "door": "باب خشبي سحري بمقبض ذهبي", "plane": "طائرة حروف ورقية",
    "buterfly": "فراشة ذهبية مرشدة (لولو)", "bus": "حافلة", "gate_open": "البوابة السحرية مفتوحة",
    "gate_round_to_move_boy": "عمر أمام بوابة مستديرة للعبور",
}
BG_NAMES = {
    "background_scen_2": "خلفية مشهد الغابة الخضراء الساحرة (العالم ١)",
    "photo_scen_3_factory": "خلفية مشهد مصنع الحروف والذاكرة (العالم ٢)",
    "backgronud_scen_4": "خلفية مشهد قرية الألحان الزاهية (العالم ٣)",
    "background_scen_5": "خلفية مشهد جسر الكريستال فوق النهر المتلألئ (العالم ٤)",
    "castel": "خلفية مشهد قلعة الاستماع والذاكرة (العالم ٥)",
    "class_948d3a87": "خلفية الفصل المدرسي (البداية والنهاية)",
    "class_2_ac42f8c4": "خلفية الفصل المدرسي — زاوية ثانية (مشهد كتاب الحروف)",
    "reviver": "النهر المتلألئ تحت جسر الكريستال",
    "back_ground_game": "الخلفية العامة للعبة",
}
VIDEO_NAMES = {
    "scen_1_e5698958": "فيديو: عمر يستغرق في النوم داخل الفصل",
    "scen_2_02b94b44": "فيديو: كتاب الحروف يتوهج وتنفتح البوابة",
    "scen_3_caf41cc6": "فيديو: الغابة الخضراء ولقاء لولو",
    "scen_4_21728683": "فيديو: مصنع الحروف والذاكرة",
    "scen_5_47e0d641": "فيديو: قرية الألحان الزاهية",
    "scen_6_f9da1471": "فيديو: قلعة الاستماع الكبرى / النهاية",
    "photo_scen_1_sleep_boy_41ab53a4": "صورة: عمر نائم على مكتبه في الفصل",
}

def strip_hash(filename):
    stem, ext = os.path.splitext(filename)
    stem = re.sub(r'_[0-9a-f]{8}$', '', stem)
    return stem, ext

def describe_image(path):
    if not path:
        return "—"
    filename = path.split('/')[-1]
    stem, ext = strip_hash(filename)
    if stem in LETTER_NAMES:
        return f"صورة كرتونية ثلاثية الأبعاد للحرف «{LETTER_NAMES[stem]}» ({ext.lstrip('.').upper()})"
    if stem in OBJECT_NAMES:
        return f"صورة كرتونية 3D: {OBJECT_NAMES[stem]}"
    if stem in BG_NAMES:
        return BG_NAMES[stem]
    if stem in VIDEO_NAMES:
        return VIDEO_NAMES[stem]
    for key, desc in BG_NAMES.items():
        if stem.startswith(key):
            return desc
    return f"أصل مرئي من أصول اللعبة: {stem}"

def short_file(path):
    return path.split('/')[-1] if path else "—"

h1("١٢. دليل نصوص الأسئلة — النص المنطوق والتعليمات والصور لكل سؤال")
para("هذا القسم يجمع كل ما يُعرَض على الشاشة أو يُنطَق صوتياً في أسئلة اللعبة الخمسة والعشرين، مع وصف الصورة المرتبطة بكل سؤال والإجابة الصحيحة. يُستخدم كمرجع لتسجيل الأصوات (TTS/Voice Over) وللتأكد من مطابقة الملفات المرئية.", color="555555")

for w in DUMP:
    h2(f"العالم {w['id']} — {w['name']} ({w['subtitle']})")
    para(f"التركيز: {w['focus']}", size=12, color="555555", space_after=2)
    para(f"سرد البداية: {w['introNarration']}", size=12, space_after=2)
    para(f"سرد الاحتفال بالنهاية: {w['celebrationNarration']}", size=12, space_after=2)
    para(f"خلفية العالم: {short_file(w['bgImage'])} — {describe_image(w['bgImage'])}", size=12, space_after=2)
    para(f"فيديو الدخول: {short_file(w['introVideo'])} — {describe_image(w['introVideo'])}", size=12, space_after=8)

    for a in w['activities']:
        p = doc.add_paragraph(); set_rtl(p); p.paragraph_format.space_before = Pt(6); p.paragraph_format.space_after = Pt(2)
        p._p.get_or_add_pPr().append(OxmlElement('w:keepNext'))
        r = p.add_run(f"السؤال {a['num']} ({a['id']}) — {a['title']}"); set_run(r, 14, True, NAVY)

        rows = [
            ["نوع النشاط", a['type']],
            ["الربط بأحداث القصة", a['storyConnection']],
            ["التعليمات على الشاشة", a['instructionText']],
            ["النص المنطوق (TTS)", a['spokenAudioText']],
        ]
        if a.get('targetWord'):
            rows.append(["الكلمة المستهدفة", a['targetWord']])
        if a.get('soundCue'):
            rows.append(["المؤثر الصوتي (Cue)", a['soundCue']])
        rows.append(["التلميح عند الخطأ", a['hint']])
        if a.get('wordImage'):
            rows.append(["الصورة الرئيسية للسؤال", f"{short_file(a['wordImage'])} — {describe_image(a['wordImage'])}"])
        if a.get('correctSequence'):
            rows.append(["التسلسل الصحيح", " ← ".join(a['correctSequence'])])
        if a.get('steps'):
            steps_txt = " ثم ".join(f"({i+1}) {s['instruction']}" for i, s in enumerate(a['steps']))
            rows.append(["خطوات التنفيذ", steps_txt])
        make_table(["الحقل", "المحتوى"], rows, [4.5, 12], header_bg=PURPLE, size=11)

        opt_rows = []
        for i, o in enumerate(a['options']):
            img = o.get('image')
            img_cell = f"{short_file(img)} — {describe_image(img)}" if img else "بدون صورة (نص/إيموجي فقط)"
            mark = "✔ صحيحة" if o['isCorrect'] else "✘ خاطئة"
            opt_rows.append([str(i + 1), o['label'], img_cell, mark])
        make_table(["#", "الاختيار", "الصورة والوصف", "الحكم"], opt_rows, [1, 2.5, 10.5, 2.5], header_bg=NAVY, size=10)

h1("١٣. فهرس الصور والوسائط المذكورة في أسئلة اللعبة")
para("جدول شامل بكل ملف مرئي/صوتي ظهر في القسم السابق، مع وصفه — لسهولة المراجعة والاستبدال.", color="555555")

media = []
for w in DUMP:
    media.append((short_file(w['bgImage']), w['bgImage'], "خلفية", f"العالم {w['id']} — {w['name']}"))
    media.append((short_file(w['introVideo']), w['introVideo'], "فيديو", f"فيديو دخول العالم {w['id']}"))
    for a in w['activities']:
        if a.get('wordImage'):
            media.append((short_file(a['wordImage']), a['wordImage'], "صورة سؤال", f"{a['id']}: {a['title']}"))
        for o in a['options']:
            if o.get('image'):
                media.append((short_file(o['image']), o['image'], "صورة اختيار", f"{a['id']} — اختيار: {o['label']}"))

seen = {}
for fn, path, kind, usage in media:
    seen.setdefault(fn, {"path": path, "kind": kind, "usages": []})
    if usage not in seen[fn]["usages"]:
        seen[fn]["usages"].append(usage)

rows = [[fn, info["kind"], describe_image(info["path"]), "؛ ".join(info["usages"])] for fn, info in sorted(seen.items())]
make_table(["اسم الملف", "النوع", "الوصف", "مواضع الاستخدام"], rows, [4.2, 2, 4.3, 6.5], header_bg=BLUE, header_color="1E3A5F", size=9)

para("— النهاية —", 14, True, BLUE).alignment = WD_ALIGN_PARAGRAPH.CENTER

doc.save(r"D:\omar-journey\STORY_SCRIPT.docx")
print("saved")
