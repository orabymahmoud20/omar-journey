/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { SceneDef } from '../types/game';
import { audioManager } from '../services/audioManager';
import { BookTopBar, useStageScale } from './BookShell';
import './book.css';

/**
 * كتاب قصة بسحب باليد (react-pageflip) لمشاهد الفيديو.
 *
 * - كل مشهد = صفحتين (الشمال: فيديو، اليمين: النص).
 * - الاتجاه عربي: المكتبة مفيهاش RTL، فبنعكس ترتيب الصفحات ونبدأ من آخر صفحة،
 *   فيبقى "التالي" عندنا = flipPrev عندها، والسحب من الشمال لليمين.
 * - مفيش transform: scale فوق الكتاب نفسه (عشان إحداثيات السحب). بنكبّر الأبعاد
 *   الحقيقية بالـ scale، ومحتوى كل صفحة بس هو اللي بيتكبّر بـ transform.
 * - الأزرار برّه الكتاب عشان السحب ميتعارضش معاها.
 */

const PAGE_W = 628;
const PAGE_H = 686;

interface Props {
  scenes: SceneDef[];
  startIndex?: number;
  stars?: number;
  onToggleSound?: () => void;
  isMuted?: boolean;
  onBackToMap?: () => void;
  /** بيتنادى لما الطفل يضغط "متابعة" على آخر مشهد (أو في أي مشهد) */
  onFinish: (sceneIndex: number) => void;
}

const Page = React.forwardRef<
  HTMLDivElement,
  { side: 'left' | 'right'; scale: number; children: React.ReactNode }
>(({ side, scale, children }, ref) => (
  <div ref={ref} className={`book-page-${side}`} style={{ overflow: 'hidden' }}>
    <div
      style={{
        width: PAGE_W,
        height: PAGE_H,
        padding: '28px 30px',
        boxSizing: 'border-box',
        direction: 'rtl',
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
      }}
    >
      {children}
    </div>
  </div>
));
Page.displayName = 'Page';

export const BookFlipStory: React.FC<Props> = ({
  scenes,
  startIndex = 0,
  stars,
  isMuted,
  onToggleSound,
  onBackToMap,
  onFinish,
}) => {
  const scale = useStageScale();
  const n = scenes.length;
  const bookRef = useRef<any>(null);
  const [current, setCurrent] = useState(startIndex);
  const currentRef = useRef(startIndex);
  const speakTimer = useRef<number | null>(null);

  const pageW = Math.round(PAGE_W * scale);
  const pageH = Math.round(PAGE_H * scale);

  // ترتيب الصفحات معكوس عشان الاتجاه العربي
  const pages = useMemo(() => {
    const list: React.ReactNode[] = [];
    for (let i = n - 1; i >= 0; i--) {
      const s = scenes[i];
      const active = i === current;
      list.push(
        <Page key={`${s.id}-v`} side="left" scale={scale}>
          <div className="book-video-page">
            <div className="book-video-frame">
              {active ? (
                <video src={s.video} poster={s.bgFallback} autoPlay muted playsInline loop />
              ) : (
                <img src={s.bgFallback} alt={s.title} />
              )}
            </div>
            {s.subtitleAr && <p className="book-caption">{s.subtitleAr}</p>}
          </div>
        </Page>,
        <Page key={`${s.id}-t`} side="right" scale={scale}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div><span className="book-tag">مَشْهَدٌ {s.order}</span></div>
            <h2 className="book-title">{s.title}</h2>
            <div className="book-text-card">
              <span style={{ fontSize: 28 }}>{s.narration}</span>
            </div>
          </div>
        </Page>,
      );
    }
    return list;
  }, [scenes, current, n, scale]);

  const speak = useCallback(
    (index: number) => {
      if (speakTimer.current) window.clearTimeout(speakTimer.current);
      audioManager.stopSpeech();
      const text = scenes[index]?.narration;
      if (!text || audioManager.getMuted()) return;
      speakTimer.current = window.setTimeout(() => audioManager.speakArabic(text), 500);
    },
    [scenes],
  );

  useEffect(() => {
    speak(current);
    return () => {
      if (speakTimer.current) window.clearTimeout(speakTimer.current);
      audioManager.stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFlip = useCallback(
    (e: { data: number }) => {
      const idx = n - 1 - Math.floor(e.data / 2);
      if (idx === currentRef.current) return;
      currentRef.current = idx;
      setCurrent(idx);
      audioManager.playSynthesizedSound('click');
      speak(idx);
    },
    [n, speak],
  );

  const next = () => bookRef.current?.pageFlip().flipPrev(); // التالي عندنا = السابق عندها
  const prev = () => bookRef.current?.pageFlip().flipNext();
  const isLast = current === n - 1;

  return (
    <div className="book-viewport select-none" style={{ flexDirection: 'column' }}>
      {/* الشريط العلوي */}
      <div style={{ position: 'relative', width: 1440 * scale, height: 56 * scale }}>
        <div className="book-stage" style={{ transform: `scale(${scale})`, height: 56 }}>
          <div className="book-topbar">
            <BookTopBar
              title="مَشْهَدٌ سِينِمَائِيّ"
              stars={stars}
              isMuted={isMuted}
              onToggleSound={onToggleSound}
              onHome={
                onBackToMap
                  ? () => {
                      audioManager.stopSpeech();
                      onBackToMap();
                    }
                  : undefined
              }
            />
          </div>
        </div>
      </div>

      {/* الإطار الخشبي (أبعاد حقيقية مش transform) */}
      <div
        className="book-frame"
        style={{
          position: 'relative',
          left: 0,
          top: 0,
          width: 1300 * scale,
          height: 730 * scale,
          padding: 22 * scale,
          borderRadius: 34 * scale,
          margin: `${4 * scale}px auto 0`,
        }}
      >
        <HTMLFlipBook
          key={pageW} // يعيد البناء لو الشاشة اتغيرت
          ref={bookRef}
          width={pageW}
          height={pageH}
          size="fixed"
          minWidth={pageW}
          maxWidth={pageW}
          minHeight={pageH}
          maxHeight={pageH}
          startPage={2 * (n - 1 - current)}
          showCover={false}
          usePortrait={false}
          drawShadow
          maxShadowOpacity={0.45}
          flippingTime={800}
          mobileScrollSupport={false}
          useMouseEvents
          disableFlipByClick
          swipeDistance={20}
          showPageCorners
          startZIndex={0}
          autoSize={false}
          clickEventForward
          style={{}}
          className="book-flip"
          onFlip={handleFlip}
        >
          {pages}
        </HTMLFlipBook>
      </div>

      {/* أزرار التنقل برّه الكتاب */}
      <div
        style={{
          position: 'fixed',
          bottom: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 12,
          zIndex: 50,
          direction: 'rtl',
        }}
      >
        <button
          className="book-btn3d"
          style={{ background: '#E4F7FF', boxShadow: '0 5px 0 #B9E9FA' }}
          onClick={prev}
          disabled={current === 0}
        >
          <ChevronRight size={22} />
          <span>السابق</span>
        </button>

        {isLast ? (
          <button
            className="book-btn3d"
            style={{ background: '#54CD9E', boxShadow: '0 5px 0 #2B8A64' }}
            onClick={() => {
              audioManager.stopSpeech();
              onFinish(current);
            }}
          >
            <span>مُتَابَعَةُ التَّحَدِّي</span>
            <Sparkles size={20} />
          </button>
        ) : (
          <button
            className="book-btn3d"
            style={{ background: '#38B6E3', color: '#fff', boxShadow: '0 5px 0 #1E8BB5' }}
            onClick={next}
          >
            <span>التالي</span>
            <ChevronLeft size={22} />
          </button>
        )}
      </div>
    </div>
  );
};
