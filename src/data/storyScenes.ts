/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SceneDef } from '../types/game';
import { ASSETS } from '../services/assetManager';

export const STORY_SCENES: SceneDef[] = [
  {
    id: 'scene-intro-1',
    worldId: 0,
    order: 1,
    title: 'في الفصل المدرسي',
    video: ASSETS.videos.scene1_sleep,
    bgFallback: ASSETS.backgrounds.classroom,
    narration: 'في يوم هادئ داخل الفصل المدرسي، جلس عمر يتابع درسه.. شعر بالنعاس الشديد وأغمض عينيه بهدوء.',
    subtitleAr: 'عمر يستغرق في النوم داخل الفصل.. لتبدأ رحلة الخيال!',
    nextSceneId: 'scene-intro-2',
  },
  {
    id: 'scene-intro-2',
    worldId: 0,
    order: 2,
    title: 'توهج كتاب الحروف السحري',
    video: ASSETS.videos.scene2_book,
    bgFallback: ASSETS.backgrounds.classroom2,
    narration: 'وفجأة، انبعث نور ذهبي من صفحات كتاب الحروف! طارت الأصوات والكلمات في الهواء، وفُتحت بوابة سحرية نحو عالم عجيب!',
    subtitleAr: 'كتاب الحروف يفتح بوابة سحرية نحو عوالم الأصوات!',
    associatedActivityId: 'w1-act1',
  },
  {
    id: 'scene-w1-forest',
    worldId: 1,
    order: 3,
    title: 'غابة الأصوات الناقصة',
    video: ASSETS.videos.scene3_forest,
    bgFallback: ASSETS.backgrounds.forest,
    narration: 'استيقظ عمر في غابة خضراء ساحرة! ظهرت له فراشة مضيئة وقالت: مرحباً بك يا عمر، لقد ضاعت بعض الأصوات السحرية، ونحتاج لمساعدتك لإعادتها!',
    subtitleAr: 'مرحباً بك يا عمر في غابة الأصوات الناقصة!',
    associatedActivityId: 'w1-act1',
  },
  {
    id: 'scene-w2-factory',
    worldId: 2,
    order: 4,
    title: 'مصنع الحروف والذاكرة',
    video: ASSETS.videos.scene4_factory,
    bgFallback: ASSETS.backgrounds.factory,
    narration: 'انتقل عمر إلى مصنع الحروف والذاكرة العجيب! هنا التروس تدور والأنابيب السحرية تحتفظ بتسلسل الأصوات. ساعد عمر في تذكر الترتيب الصحيح!',
    subtitleAr: 'مصنع الحروف والذاكرة.. حيث نتذكر تسلسل الأصوات!',
    associatedActivityId: 'w2-act1',
  },
  {
    id: 'scene-w3-music',
    worldId: 3,
    order: 5,
    title: 'قرية الألحان والانتباه',
    video: ASSETS.videos.scene5_music,
    bgFallback: ASSETS.backgrounds.musicVillage,
    narration: 'وصل عمر إلى قرية الألحان الزاهية! النغمات تملأ الشوارع، لكن هناك كلمات سرية تحتاج إلى أذن حذرة وتركيز عالٍ لالتقاطها!',
    subtitleAr: 'قرية الألحان الزاهية.. استمع بانتباه شديد!',
    associatedActivityId: 'w3-act1',
  },
  {
    id: 'scene-w4-bridge',
    worldId: 4,
    order: 6,
    title: 'جسر الكريستال الصوتي',
    video: ASSETS.videos.scene5_music,
    bgFallback: ASSETS.backgrounds.crystalBridge,
    narration: 'أمام عمر نهر متلألئ وجسر كريستالي بديع! لن تضيء درجات الجسر إلا عندما يميّز عمر بين الأصوات المتشابهة والمختلفة بنجاح.',
    subtitleAr: 'جسر الكريستال.. التمييز الصوتي يعبر بك إلى الضفة الأخرى!',
    associatedActivityId: 'w4-act1',
  },
  {
    id: 'scene-w5-castle',
    worldId: 5,
    order: 7,
    title: 'قلعة الاستماع والذاكرة',
    video: ASSETS.videos.scene6_castle,
    bgFallback: ASSETS.backgrounds.castle,
    narration: 'وأخيراً وصل عمر إلى قلعة الاستماع والذاكرة العظمى! ها هي كرة الحكمة الذهبية تتوهج وتنتظر البطل ليحل التحديات الأخيرة!',
    subtitleAr: 'قلعة الاستماع الكبرى.. التحدي النهائي لاكتمال الكنز!',
    associatedActivityId: 'w5-act1',
  },
  {
    id: 'scene-finale',
    worldId: 6,
    order: 8,
    title: 'احتفال النصر والعودة',
    video: ASSETS.videos.scene6_castle,
    bgFallback: ASSETS.backgrounds.classroom,
    narration: 'مبارك يا بطل! لقد استعدت جميع أصوات وكلمات العالم السحري. استيقظ عمر في فصله وهو يشعر بالفخر والسعادة، ممتناً لمساعدتك الرائعة!',
    subtitleAr: 'أحسنت يا بطل! اكتملت رحلة عمر بنجاح باهر!',
  },
];

export function getSceneById(id: string): SceneDef | undefined {
  return STORY_SCENES.find((s) => s.id === id);
}
