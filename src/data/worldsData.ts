/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActivityDef, ActivityLevel, WorldDef } from '../types/game';
import { ASSETS, getWorldArtwork } from '../services/assetManager';

/**
 * كل عالم يحتوي على نشاط واحد فقط مقسّم إلى 3 مستويات بتدرّج صعوبة.
 * المستويات الثلاثة تعيد استخدام نصوص الأنشطة الأصلية (instructionText + spokenAudioText)
 * حتى تظل ملفات الصوت المسجّلة (manifest.json) مستخدمة كما هي دون تغيير.
 */
function buildLevels(
  worldId: 1 | 2 | 3 | 4 | 5,
  base: {
    id: string;
    type: ActivityDef['type'];
    title: string;
    storyConnection: string;
  },
  levels: ActivityLevel[],
): ActivityDef[] {
  return levels.map((lv) => ({
    id: `${base.id}-l${lv.level}`,
    worldId,
    activityNumber: lv.level,
    level: lv.level,
    totalLevels: levels.length,
    type: base.type,
    title: lv.title,
    arabicTitle: lv.arabicTitle,
    storyConnection: lv.storyConnection || base.storyConnection,
    instructionText: lv.instructionText,
    spokenAudioText: lv.spokenAudioText,
    soundCue: lv.soundCue,
    targetWord: lv.targetWord,
    missingCharIndex: lv.missingCharIndex,
    wordImage: lv.wordImage,
    hint: lv.hint,
    options: lv.options,
    pair: lv.pair,
    correctSequence: lv.correctSequence,
  }));
}

export const WORLDS_DATA: WorldDef[] = [
  // ==========================================
  // WORLD 1: عالم الأصوات الناقصة — نشاط واحد / 3 مستويات
  // ==========================================
  {
    id: 1,
    name: 'عالم الأصوات الناقصة',
    arabicName: 'غابة الأصوات',
    shortName: 'الغابة',
    subtitle: 'الوعي الصوتي والإغلاق السمعي',
    focus: 'تمييز الحروف الناقصة في الكلمات المألوفة واستكمالها بالاستماع الدقيق',
    theme: {
      accent: '#8ac926',
      shade: '#6c9d1e',
      accent2: '#ffc93c',
      bg: '#f6faea',
      stage: '#edf5d9',
      panel: '#e7f3ca',
      onAccent: '#2b2d42',
    },
    colorScheme: {
      primary: '#8AC926',
      light: '#EDF5D9',
      border: '#8AC926',
      accent: '#FFC93C',
    },
    bgImage: getWorldArtwork(1),
    introVideo: ASSETS.videos.scene3_forest,
    introNarration: 'أهلاً بك في عالم الأصوات الناقصة! ساعد عمر في إعادة الأصوات المفقودة لتفتح البوابة السحرية الأولى.',
    celebrationNarration: 'رائع جداً يا بطل! لقد استعدت جميع الأصوات الناقصة وفُتحت البوابة السحرية الأولى بنجاح!',
    activities: buildLevels(
      1,
      {
        id: 'w1-act',
        type: 'missing-sound',
        title: 'اختر الحرف الناقص',
        storyConnection: 'ساعد عمر في إعادة الصوت المفقود لتفتح البوابة السحرية!',
      },
      [
        {
          level: 1,
          title: 'ما الصوت الناقص؟',
          arabicTitle: 'ما الصوت الناقص في كلمة (أَسَد)؟',
          instructionText: 'استمع إلى الكلمة الناقصة، ثم اختر الحرف الأول الصحيح:',
          spokenAudioText: 'ـسد .. ما هو الصوت الناقص في أول كلمة أَسَد؟',
          soundCue: 'lion',
          targetWord: 'أَسَد',
          missingCharIndex: 0,
          wordImage: ASSETS.objects.lion,
          hint: 'الأسد يبدأ بصوت: أَ.. أَسَد',
          options: [
            { id: 'opt-alef', label: 'أَ', image: ASSETS.letters.alef, isCorrect: true },
            { id: 'opt-baa', label: 'بَ', image: ASSETS.letters.baa, isCorrect: false },
            { id: 'opt-noon', label: 'نَ', image: ASSETS.letters.noon, isCorrect: false },
          ],
        },
        {
          level: 2,
          title: 'لغز الكلمة الناقصة',
          arabicTitle: 'لغز الطائرة المحلقة',
          instructionText: 'استمع لصوت الطائرة واختر الحرف الذي تبدأ به:',
          spokenAudioText: 'ـائِرة .. ما هو الحرف الأول في كلمة طَائِرَة؟',
          soundCue: 'sparkle',
          targetWord: 'طَائِرَة',
          missingCharIndex: 0,
          wordImage: ASSETS.objects.plane,
          hint: 'حرف قوي ومفخم: طَـ.. طائرة',
          options: [
            { id: 'opt-taa-emph', label: 'ط', image: ASSETS.letters.taa_emphatic, isCorrect: true },
            { id: 'opt-taa', label: 'ت', image: ASSETS.letters.taa, isCorrect: false },
            { id: 'opt-zaa-emph', label: 'ظ', image: ASSETS.letters.zaa_emphatic, isCorrect: false },
            { id: 'opt-daal', label: 'د', image: ASSETS.letters.daal, isCorrect: false },
          ],
        },
        {
          level: 3,
          title: 'تحدي الكلمة المخفية',
          arabicTitle: 'تحدي الفراشة الذهبية',
          instructionText: 'استمع للكلمة الناقصة واختر الحرف المناسب بدقة:',
          spokenAudioText: 'ـَرَاشَة .. ما هو الحرف الناقص في كلمة فَرَاشَة؟',
          soundCue: 'magicGate',
          targetWord: 'فَرَاشَة',
          missingCharIndex: 0,
          wordImage: ASSETS.objects.butterfly,
          hint: 'حرف الفاء: فـَ.. فراشة',
          options: [
            { id: 'opt-faa', label: 'ف', image: ASSETS.letters.faa, isCorrect: true },
            { id: 'opt-qaaf', label: 'ق', image: ASSETS.letters.qaaf, isCorrect: false },
            { id: 'opt-ghayn', label: 'غ', image: ASSETS.letters.ghayn, isCorrect: false },
            { id: 'opt-baa2', label: 'ب', image: ASSETS.letters.baa, isCorrect: false },
            { id: 'opt-noon2', label: 'ن', image: ASSETS.letters.noon, isCorrect: false },
          ],
        },
      ],
    ),
  },

  // ==========================================
  // WORLD 2: عالم الذاكرة السمعية — نشاط واحد / 3 مستويات
  // ==========================================
  {
    id: 2,
    name: 'عالم الذاكرة السمعية',
    arabicName: 'مصنع الإيقاع',
    shortName: 'المصنع',
    subtitle: 'الذاكرة السمعية العاملة والتتابع',
    focus: 'تذكر تسلسل الأصوات والكلمات وترتيبها الدقيق',
    theme: {
      accent: '#ff9f1c',
      shade: '#c77c16',
      accent2: '#2ec4b6',
      bg: '#fff5e9',
      stage: '#ffe8c8',
      panel: '#ffe8c8',
      onAccent: '#2b2d42',
    },
    colorScheme: {
      primary: '#FF9F1C',
      light: '#FFE8C8',
      border: '#FF9F1C',
      accent: '#2EC4B6',
    },
    bgImage: getWorldArtwork(2),
    introVideo: ASSETS.videos.scene4_factory,
    introNarration: 'أهلاً بك في مصنع الذاكرة السمعية! التروس تدور والأنابيب ترسل تسلسلات صوتية.. استمع ورتب باحتراف!',
    celebrationNarration: 'مدهش يا بطل الذاكرة! لقد جمعت الترتيبات الصوتية الصحيحة وأضأت تروس المصنع العجيب!',
    activities: buildLevels(
      2,
      {
        id: 'w2-act',
        type: 'sound-cards-order',
        title: 'رتب تسلسل الأصوات',
        storyConnection: 'تبعثرت بطاقات الأصوات في المصنع.. ساعد عمر في ترتيبها كما سُمعت!',
      },
      [
        {
          level: 1,
          title: 'تذكر الأصوات',
          arabicTitle: 'تذكر تسلسل الأصوات',
          instructionText: 'استمع للتسلسل الصوتي: (جرس ثم سيارة)، ثم اختر الترتيب الصحيح:',
          spokenAudioText: 'استمع جيداً: الأول صوت الجرس، والثاني صوت السيارة!',
          hint: 'بدأنا بالجرس أولاً، ثم السيارة ثانياً!',
          correctSequence: ['bell', 'car'],
          options: [
            { id: 'seq-1', label: 'جرس ثم سيارة 🔔 🚗', visual: '🔔 ➜ 🚗', isCorrect: true },
            { id: 'seq-2', label: 'سيارة ثم جرس 🚗 🔔', visual: '🚗 ➜ 🔔', isCorrect: false },
            { id: 'seq-3', label: 'طائر ثم جرس 🐦 🔔', visual: '🐦 ➜ 🔔', isCorrect: false },
          ],
        },
        {
          level: 2,
          title: 'رتب بطاقات الأصوات',
          arabicTitle: 'رتب نغمات الحيوانات والمركبات',
          instructionText: 'استمع للتسلسل: (عصفور ثم حافلة ثم أسد) واختر الترتيب المطابق:',
          spokenAudioText: 'استمع للتسلسل الثلاثي: عصفور، ثم حافلة، ثم أسد!',
          hint: 'عصفور أولاً، حافلة في الوسط، وأسد في النهاية!',
          correctSequence: ['bird', 'bus', 'lion'],
          options: [
            { id: 'opt-order-correct', label: 'عصفور 🐦 ➜ حافلة 🚌 ➜ أسد 🦁', visual: '🐦 ➜ 🚌 ➜ 🦁', isCorrect: true },
            { id: 'opt-order-wrong1', label: 'أسد 🦁 ➜ عصفور 🐦 ➜ حافلة 🚌', visual: '🦁 ➜ 🐦 ➜ 🚌', isCorrect: false },
            { id: 'opt-order-wrong2', label: 'حافلة 🚌 ➜ عصفور 🐦 ➜ أسد 🦁', visual: '🚌 ➜ 🐦 ➜ 🦁', isCorrect: false },
            { id: 'opt-order-wrong3', label: 'عصفور 🐦 ➜ أسد 🦁 ➜ حافلة 🚌', visual: '🐦 ➜ 🦁 ➜ 🚌', isCorrect: false },
          ],
        },
        {
          level: 3,
          title: 'كنز الذاكرة',
          arabicTitle: 'فتح صندوق كنز الذاكرة',
          instructionText: 'استمع للتتابع: (طائرة ✈️ ➜ جرس 🔔 ➜ طائر 🐦) وافتح الكنز:',
          spokenAudioText: 'التتابع السري هو: طائرة، ثم جرس، ثم طائر تغرد!',
          hint: 'طائرة في البداية، وجرس في المنتصف، وطائر في الختام!',
          correctSequence: ['plane', 'bell', 'bird'],
          options: [
            { id: 'opt-treasure-correct', label: 'طائرة ✈️ ➜ جرس 🔔 ➜ طائر 🐦', visual: '✈️ ➜ 🔔 ➜ 🐦', isCorrect: true },
            { id: 'opt-treasure-w1', label: 'جرس 🔔 ➜ طائرة ✈️ ➜ طائر 🐦', visual: '🔔 ➜ ✈️ ➜ 🐦', isCorrect: false },
            { id: 'opt-treasure-w2', label: 'طائر 🐦 ➜ جرس 🔔 ➜ طائرة ✈️', visual: '🐦 ➜ 🔔 ➜ ✈️', isCorrect: false },
            { id: 'opt-treasure-w3', label: 'طائرة ✈️ ➜ طائر 🐦 ➜ جرس 🔔', visual: '✈️ ➜ 🐦 ➜ 🔔', isCorrect: false },
            { id: 'opt-treasure-w4', label: 'جرس 🔔 ➜ طائر 🐦 ➜ طائرة ✈️', visual: '🔔 ➜ 🐦 ➜ ✈️', isCorrect: false },
          ],
        },
      ],
    ),
  },

  // ==========================================
  // WORLD 3: عالم الانتباه السمعي — نشاط واحد / 3 مستويات
  // ==========================================
  {
    id: 3,
    name: 'عالم الانتباه السمعي',
    arabicName: 'قرية الألحان',
    shortName: 'القرية',
    subtitle: 'الانتباه السمعي الانتقائي والتركيز',
    focus: 'تصفية المشتتات والتركيز على الكلمات والأصوات المستهدفة',
    theme: {
      accent: '#ff6b6b',
      shade: '#c75353',
      accent2: '#f4b942',
      bg: '#fff1ec',
      stage: '#ffe0d9',
      panel: '#ffe0d9',
      onAccent: '#2b2d42',
    },
    colorScheme: {
      primary: '#FF6B6B',
      light: '#FFE0D9',
      border: '#FF6B6B',
      accent: '#F4B942',
    },
    bgImage: getWorldArtwork(3),
    introVideo: ASSETS.videos.scene5_music,
    introNarration: 'مرحباً في قرية الألحان! الأصوات الموسيقية كثيرة، ومهمتك هي التقاط الكلمات المطلوبة بدقة وذكاء!',
    celebrationNarration: 'أنت محقق سمعي بارع! استمعت بدقة فائقة وتجاوزت جميع المشتتات الصوتية بنجاح!',
    activities: buildLevels(
      3,
      {
        id: 'w3-act',
        type: 'target-word',
        title: 'استمع والتقط الكلمة',
        storyConnection: 'أصوات القرية كثيرة.. استمع جيداً والتقط الكلمة المطلوبة لتضيء المصباح السحري!',
      },
      [
        {
          level: 1,
          title: 'استمع للكلمة المطلوبة',
          arabicTitle: 'البحث عن كلمة (نُور)',
          instructionText: 'استمع للجملة التالية، وحدد الكلمة المطلوبة (نُور):',
          spokenAudioText: 'أشرقت الشمس وملأ النُّور أرجاء الحديقة الجميلة!',
          hint: 'استمع لكلمة: نُور.. ملأ النور أرجاء الحديقة',
          options: [
            { id: 'opt-w1', label: 'نُور ✨', visual: 'نُور ✨', isCorrect: true },
            { id: 'opt-w2', label: 'قَمَر 🌙', visual: 'قَمَر 🌙', isCorrect: false },
            { id: 'opt-w3', label: 'بَحْر 🌊', visual: 'بَحْر 🌊', isCorrect: false },
          ],
        },
        {
          level: 2,
          title: 'المحقق المستمع',
          arabicTitle: 'التقاط كلمة (كِتَاب)',
          instructionText: 'استمع وسط الأصوات واكتشف الكلمة التي قيلت بوضوح:',
          spokenAudioText: 'فتح التلميذ كِتَابَ العلوم في هدوء. ما هي الكلمة المهمة؟',
          hint: 'فتح التلميذ كِتَاب العلوم!',
          options: [
            { id: 'opt-book', label: 'كِتَاب 📖', visual: 'كِتَاب 📖', isCorrect: true },
            { id: 'opt-pen', label: 'قَلَم ✏️', visual: 'قَلَم ✏️', isCorrect: false },
            { id: 'opt-notebook', label: 'دَفْتَر 📓', visual: 'دَفْتَر 📓', isCorrect: false },
            { id: 'opt-door', label: 'بَاب 🚪', visual: 'بَاب 🚪', isCorrect: false },
          ],
        },
        {
          level: 3,
          title: 'استمع واختر',
          arabicTitle: 'إلى أين ذهب عمر؟',
          instructionText: 'استمع للقصة القصيرة وأجب عن السؤال:',
          spokenAudioText: 'مشى عمر صباحاً إلى المَدرَسَة وهو يحمل حقيبته الزرقاء. إلى أين ذهب عمر؟',
          hint: 'ذهب عمر صباحاً إلى المَدرَسَة!',
          options: [
            { id: 'opt-school', label: 'إلى المَدرَسَة 🏫', visual: 'المَدرَسَة 🏫', isCorrect: true },
            { id: 'opt-park', label: 'إلى الحَدِيقَة 🌳', visual: 'الحَدِيقَة 🌳', isCorrect: false },
            { id: 'opt-market', label: 'إلى السُّوق 🛒', visual: 'السُّوق 🛒', isCorrect: false },
            { id: 'opt-home', label: 'إلى البَيْت 🏠', visual: 'البَيْت 🏠', isCorrect: false },
            { id: 'opt-street', label: 'إلى الشَّارِع 🛣️', visual: 'الشَّارِع 🛣️', isCorrect: false },
          ],
        },
      ],
    ),
  },

  // ==========================================
  // WORLD 4: جسر الأصوات — نشاط واحد / 3 مستويات
  // ==========================================
  {
    id: 4,
    name: 'جسر الأصوات',
    arabicName: 'الجسر البلّوري',
    shortName: 'الجسر',
    subtitle: 'التمييز السمعي والمقارنة',
    focus: 'المقارنة بين الأصوات المتشابهة والمختلفة ومصادر الأصوات البيئية',
    theme: {
      accent: '#5ab8ff',
      shade: '#4690c7',
      accent2: '#ff8fd0',
      bg: '#eff8ff',
      stage: '#dcefff',
      panel: '#dcefff',
      onAccent: '#2b2d42',
    },
    colorScheme: {
      primary: '#5AB8FF',
      light: '#DCEFFF',
      border: '#5AB8FF',
      accent: '#FF8FD0',
    },
    bgImage: getWorldArtwork(4),
    introVideo: ASSETS.videos.scene5_music,
    introNarration: 'أمام عمر جسر الكريستال المتلألئ! كل درجة في الجسر تتطلب تمييزاً سمعياً متقناً لكي تضيء وتعبر بأمان.',
    celebrationNarration: 'أحسنت يا بطل! لقد أضاءت جميع بلورات الجسر الكريستالي وعبرت إلى ضفة الأمان!',
    activities: buildLevels(
      4,
      {
        id: 'w4-act',
        type: 'same-different',
        title: 'متشابه أم مختلف؟',
        storyConnection: 'بلورات الجسر تسأل عن التطابق الصوتي لتضيء.. استمع وقارن!',
      },
      [
        {
          level: 1,
          title: 'متشابه أم مختلف؟',
          arabicTitle: 'هل الصّوتان متشابهان أم مختلفان؟',
          instructionText: 'استمع إلى الكلمتين: (بَاب) و (بَاب).. هل هما متشابهتان؟',
          spokenAudioText: 'استمع: بَاب ... بَاب. هل هما متشابهتان أم مختلفتان؟',
          hint: 'الكلمتان متطابقتان تماماً: بَاب وبَاب!',
          pair: ['بَاب', 'بَاب'],
          options: [
            { id: 'opt-same', label: 'متشابهان', visual: '✅', isCorrect: true },
            { id: 'opt-diff', label: 'مختلفان', visual: '❌', isCorrect: false },
          ],
        },
        {
          level: 2,
          title: 'قارن بين الكلمات',
          arabicTitle: 'المقارنة بين (قَلْب) و (كَلْب)',
          instructionText: 'استمع للكلمتين: (قَلْب) و (كَلْب).. هل هما متشابهتان أم مختلفتان؟',
          spokenAudioText: 'استمع بدقة: قَلْب ... كَلْب. هل هما نفس الكلمة؟',
          hint: 'الصوت الأول مفخم (ق)، والصوت الثاني مرقق (ك).. إذن هما مختلفتان!',
          pair: ['قَلْب', 'كَلْب'],
          options: [
            { id: 'opt-diff2', label: 'متشابهان', visual: '✅', isCorrect: false },
            { id: 'opt-same2', label: 'مختلفان', visual: '❌', isCorrect: true },
          ],
        },
        {
          level: 3,
          title: 'أي كلمة تطابق ما سمعت؟',
          arabicTitle: 'التطابق الصوتي التام (سَمَاء)',
          instructionText: 'استمع لكلمة (سَمَاء).. أي خيار يتطابق معها تماماً في النطق؟',
          spokenAudioText: 'الكلمة هي: سَمَاء .. اختر الكلمة المطابقة تماماً:',
          hint: 'سَمَاء تبدأ بالسين والماء!',
          options: [
            { id: 'opt-samaa', label: 'سَمَاء ☁️', visual: 'سَمَاء ☁️', isCorrect: true },
            { id: 'opt-maa', label: 'مَاء 💧', visual: 'مَاء 💧', isCorrect: false },
            { id: 'opt-hawaa', label: 'هَوَاء 💨', visual: 'هَوَاء 💨', isCorrect: false },
          ],
        },
      ],
    ),
  },

  // ==========================================
  // WORLD 5: قلعة الاستماع والذاكرة — نشاط واحد / 3 مستويات
  // ==========================================
  {
    id: 5,
    name: 'قلعة الاستماع والذاكرة',
    arabicName: 'قلعة الكنوز',
    shortName: 'القلعة',
    subtitle: 'الفهم السمعي واتباع التعليمات والتكامل',
    focus: 'الفهم السمعي العميق واتباع التعليمات المركبة وحل التحدي الختامي',
    theme: {
      accent: '#7b4fd6',
      shade: '#603ea7',
      accent2: '#f4b942',
      bg: '#f5efff',
      stage: '#e9ddf9',
      panel: '#e9ddf9',
      onAccent: '#ffffff',
    },
    colorScheme: {
      primary: '#7B4FD6',
      light: '#E9DDF9',
      border: '#7B4FD6',
      accent: '#F4B942',
    },
    bgImage: getWorldArtwork(5),
    introVideo: ASSETS.videos.scene6_castle,
    introNarration: 'أهلاً بك في قلعة الاستماع والذاكرة العظمى! هنا التحديات الكبرى التي توجك بطلاً حقيقياً للأصوات العربية.',
    celebrationNarration: 'ألف مبارك يا بطل الأبطال! لقد أتممت جميع التحديات الـ 15 بنجاح باهر وأعدت السلام والتناغم لكل العوالم!',
    activities: buildLevels(
      5,
      {
        id: 'w5-act',
        type: 'listen-do',
        title: 'استمع ونفّذ',
        storyConnection: 'تمثال الحكيم يطلب منك تنفيذ أمر سمعي محدد لفتح قاعة العرش!',
      },
      [
        {
          level: 1,
          title: 'استمع ونفذ',
          arabicTitle: 'تنفيذ التعليمة السحرية الأولى',
          instructionText: 'استمع للأمر الصوتي بدقة ونفذه بالضغط على الصورة المطلوبة:',
          spokenAudioText: 'اختر صورة الحَافِلَة المدرسية الصفراء!',
          hint: 'المطلوب: صورة الحَافِلَة الصفراء ذات العجلات!',
          options: [
            { id: 'opt-bus', label: 'الحَافِلَة الصفراء 🚌', image: ASSETS.objects.bus, isCorrect: true },
            { id: 'opt-plane', label: 'الطائرة ✈️', image: ASSETS.objects.plane, isCorrect: false },
            { id: 'opt-lion', label: 'الأسد 🦁', image: ASSETS.objects.lion, isCorrect: false },
          ],
        },
        {
          level: 2,
          title: 'اتبع التعليمات',
          arabicTitle: 'تعليمة مركبة من خطوتين',
          instructionText: 'استمع جيداً للتعليمة المركبة:',
          spokenAudioText: 'اختر أولاً صورة الفَرَاشَة الملونة، ثم اختر باب القلعة!',
          hint: 'أولاً: الفراشة 🦋، وثانياً: الباب 🚪',
          correctSequence: ['butterfly', 'door'],
          options: [
            { id: 'opt-seq-correct', label: 'الفَرَاشَة 🦋 أولاً، ثم البَاب 🚪', visual: '🦋 ➜ 🚪', isCorrect: true },
            { id: 'opt-seq-wrong1', label: 'البَاب 🚪 أولاً، ثم الفَرَاشَة 🦋', visual: '🚪 ➜ 🦋', isCorrect: false },
            { id: 'opt-seq-wrong2', label: 'الأسد 🦁 أولاً، ثم الحافلة 🚌', visual: '🦁 ➜ 🚌', isCorrect: false },
          ],
        },
        {
          level: 3,
          title: 'المغامرة الأخيرة',
          arabicTitle: 'تحدي كرة الحكمة السحرية الكبرى',
          instructionText: 'استمع لصوت الحرف الأخير في كلمة (عُمَر) وتوّج رحلتك بالنجاح:',
          spokenAudioText: 'ما هو الحرف الأخير في اسم بطلنا الشجاع: عُمَر؟',
          soundCue: 'fanfare',
          targetWord: 'عُمَر',
          missingCharIndex: 2,
          hint: 'اسم عمر ينتهي بصوت الراء: رَ.. عُمَر',
          options: [
            { id: 'opt-final-raa', label: 'الراء (ر)', image: ASSETS.letters.raa, visual: 'ر', isCorrect: true },
            { id: 'opt-final-daal', label: 'الدال (د)', image: ASSETS.letters.daal, visual: 'د', isCorrect: false },
            { id: 'opt-final-meem', label: 'الميم (م)', image: ASSETS.letters.meem, visual: 'م', isCorrect: false },
            { id: 'opt-final-noon', label: 'النون (ن)', image: ASSETS.letters.noon, visual: 'ن', isCorrect: false },
            { id: 'opt-final-laam', label: 'اللام (ل)', image: ASSETS.letters.laam, visual: 'ل', isCorrect: false },
          ],
        },
      ],
    ),
  },
];

export function getWorldById(id: number): WorldDef | undefined {
  return WORLDS_DATA.find((w) => w.id === id);
}

export function getActivityById(id: string): { activity: ActivityDef; world: WorldDef } | undefined {
  for (const world of WORLDS_DATA) {
    const activity = world.activities.find((a) => a.id === id);
    if (activity) {
      return { activity, world };
    }
  }
  return undefined;
}

/** إجمالي عدد المستويات في اللعبة (3 لكل عالم) */
export const TOTAL_LEVELS = WORLDS_DATA.reduce((sum, w) => sum + w.activities.length, 0);