import { ASSETS } from './assetManager';

/** يحمّل الصور الصغيرة (حروف، كائنات، إجابات، أيقونات) مبكراً عشان تظهر فوراً حتى على نت بطيء. */
export function preloadActivityImages() {
  const groups = [ASSETS.letters, ASSETS.objects, ASSETS.answers, ASSETS.icons] as Record<string, string>[];
  const urls = new Set<string>();
  groups.forEach((g) => Object.values(g).forEach((u) => typeof u === 'string' && urls.add(u)));
  [ASSETS.ui?.checkCorrect, ASSETS.ui?.wrongCross].forEach((u) => u && urls.add(u as string));
  const list = Array.from(urls);
  let i = 0;
  const next = () => {
    if (i >= list.length) return;
    const img = new Image();
    img.onload = img.onerror = next;
    img.src = list[i++];
  };
  // 3 طلبات متوازية بحيث لا تزاحم باقي التحميل
  next(); next(); next();
}
