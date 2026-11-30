/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Home, Star, Volume2, VolumeX } from 'lucide-react';
import { getWorldArtwork } from '../services/assetManager';
import { ar } from './GameUI';
import { BrassCorners } from './BookCover';
import './book.css';

export const STAGE_W = 1440;
export const STAGE_H = 810;
export const FLIP_MS = 900;

export function useStageScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const calc = () => setScale(Math.max(0.25, Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)));
    calc();
    window.addEventListener('resize', calc);
    window.addEventListener('orientationchange', calc);
    return () => {
      window.removeEventListener('resize', calc);
      window.removeEventListener('orientationchange', calc);
    };
  }, []);
  return scale;
}

/** خلفية المتصفح = صورة العالم، وتتبدّل بتمويه ناعم عند الانتقال لعالم تاني. */
export const WorldBackdrop: React.FC<{ worldId: number }> = ({ worldId }) => {
  const id = Math.min(5, Math.max(1, worldId || 1)); // مشاهد المقدمة (0) = العالم الأول، والنهاية (6) = العالم الخامس
  const [prev, setPrev] = useState<number | null>(null);
  const last = useRef(id);

  useEffect(() => {
    if (last.current === id) return;
    setPrev(last.current);
    last.current = id;
    const t = window.setTimeout(() => setPrev(null), 950);
    return () => window.clearTimeout(t);
  }, [id]);

  return (
    <div className="world-backdrop" aria-hidden="true">
      {prev !== null && (
        <div className="world-backdrop-layer" style={{ backgroundImage: `url('${getWorldArtwork(prev)}')` }} />
      )}
      <div
        key={id}
        className="world-backdrop-layer world-backdrop-in"
        style={{ backgroundImage: `url('${getWorldArtwork(id)}')` }}
      />
      <div className="world-backdrop-veil" />
    </div>
  );
};

export const BookTopBar: React.FC<{
  title?: string;
  subtitle?: string;
  stars?: number;
  isMuted?: boolean;
  onToggleSound?: () => void;
  onHome?: () => void;
}> = ({ title, subtitle, stars, isMuted, onToggleSound, onHome }) => (
  <>
    <div className="book-topbar-group">
      {onHome && (
        <button className="book-icon-btn" onClick={onHome} title="خريطة العوالم" aria-label="خريطة العوالم">
          <Home size={26} />
        </button>
      )}
      {onToggleSound && (
        <button className="book-icon-btn" onClick={onToggleSound} title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}>
          {isMuted ? <VolumeX size={26} /> : <Volume2 size={26} />}
        </button>
      )}
    </div>
    {(title || subtitle) && (
      <div className="book-pill">
        {title && <span>{title}</span>}
        {subtitle && <span style={{ color: '#26A8D7' }}>{subtitle}</span>}
      </div>
    )}
    {typeof stars === 'number' && (
      <div className="book-pill">
        <Star size={24} fill="#F4B942" color="#F4B942" />
        <span>{ar(stars)}</span>
      </div>
    )}
  </>
);

interface BookShellProps {
  /** اختياري (الخلفية بتتحكم فيها WorldBackdrop من App.tsx) */
  worldId?: number;
  /** أي تغيير في القيمة دي = تقليب صفحة (مثلاً scene.id أو activity.id) */
  flipKey: string;
  left: React.ReactNode;
  right: React.ReactNode;
  topBar?: React.ReactNode;
  overlay?: React.ReactNode;
  onFlip?: () => void;
  /** تقليب صفحة عند دخول الشاشة (بين الفيديو واللعب) */
  flipOnMount?: boolean;
  /** يسمح بسحب زاوية الصفحة الشمال لتقليبها (الصفحة التالية) */
  canFlipNext?: boolean;
  onFlipNext?: () => void;
}

const PEEL_MAX = 320;     // أقصى حجم لطيّة الزاوية
const PEEL_COMMIT = 150;  // لو السحب وصل لده → تتقلب الصفحة

export const BookShell: React.FC<BookShellProps> = ({ flipKey, left, right, topBar, overlay, onFlip, flipOnMount = true, canFlipNext = false, onFlipNext }) => {
  const scale = useStageScale();
  const [flipCount, setFlipCount] = useState(flipOnMount ? 1 : 0);
  const [flipping, setFlipping] = useState(flipOnMount);
  const lastKey = useRef(flipKey);

  // ----- سحب الزاوية -----
  const [peel, setPeel] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const maxDx = useRef(0);

  const commitFlip = () => {
    setPeel(PEEL_MAX);
    onFlipNext?.();
    window.setTimeout(() => setPeel(0), 250);
  };
  const onPeelDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canFlipNext || flipping) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startX.current = e.clientX;
    maxDx.current = 0;
    setDragging(true);
  };
  const onPeelMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = Math.max(0, (e.clientX - startX.current) / scale);
    maxDx.current = Math.max(maxDx.current, dx);
    setPeel(Math.min(PEEL_MAX, dx * 1.2));
  };
  const onPeelUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (maxDx.current < 6 || peel >= PEEL_COMMIT) commitFlip(); // نقرة بسيطة أو سحب كفاية
    else setPeel(0);
  };

  useEffect(() => {
    if (!flipOnMount) return;
    const t = window.setTimeout(() => setFlipping(false), FLIP_MS + 40);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (lastKey.current === flipKey) return;
    lastKey.current = flipKey;
    onFlip?.();
    setFlipCount((c) => c + 1);
    setFlipping(true);
    const t = window.setTimeout(() => setFlipping(false), FLIP_MS + 40);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipKey]);

  return (
    <div className="book-viewport select-none">
      <div className="book-stage-wrap" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
        <div className="book-stage" style={{ transform: `scale(${scale})` }}>
          {topBar && <div className="book-topbar">{topBar}</div>}

          <div className="book-frame">
            <BrassCorners />
            <div className="book-spread">
              <section className="book-page book-page-left">{left}</section>
              <section className="book-page book-page-right">{right}</section>
              <div className="book-spine" />

              {flipping && (
                <>
                  <div key={`rc-${flipCount}`} className="book-right-cover" />
                  <div key={`leaf-${flipCount}`} className="book-leaf">
                    <div className="book-leaf-face" />
                    <div className="book-leaf-face book-leaf-back" />
                  </div>
                </>
              )}
            </div>
          </div>

          {overlay && <div className="book-overlay">{overlay}</div>}

          {/* زاوية الصفحة الشمال: اسحبها (أو اضغط عليها) لتقليب الصفحة */}
          {canFlipNext && !flipping && (
            <>
              <div
                className={`book-peel${peel === 0 ? ' hint' : ''}${dragging ? ' dragging' : ''}`}
                style={peel > 0 ? { width: peel, height: peel } : undefined}
                aria-hidden="true"
              >
                <div className="peel-under" />
                <div className="peel-flap" />
              </div>
              {peel === 0 && <span className="book-peel-label">اسحب الزاوية لتقلب الصفحة</span>}
              <div
                className="book-peel-zone"
                role="button"
                aria-label="تقليب الصفحة"
                onPointerDown={onPeelDown}
                onPointerMove={onPeelMove}
                onPointerUp={onPeelUp}
                onPointerCancel={onPeelUp}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};