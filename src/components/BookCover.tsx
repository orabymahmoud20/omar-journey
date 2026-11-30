import React from 'react';
import { Star, BookOpen, Home } from 'lucide-react';
import { OmarFrames } from './OmarFrames';
import { AnimalFrames } from './AnimalFrames';
import { useStageScale, STAGE_W, STAGE_H } from './BookShell';
import './book.css';

const Corner: React.FC<{ pos: string }> = ({ pos }) => (
  <svg className={`brass-corner brass-${pos}`} viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <linearGradient id={`bg-${pos}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff1b0" /><stop offset=".35" stopColor="#e2a93b" />
        <stop offset=".7" stopColor="#a8741c" /><stop offset="1" stopColor="#f3cf6a" />
      </linearGradient>
    </defs>
    <path d="M4 4 H88 Q60 14 46 46 Q14 60 4 88 Z" fill={`url(#bg-${pos})`} stroke="#6b4310" strokeWidth="2.5" />
    <path d="M14 14 H64 Q44 22 34 34 Q22 44 14 64 Z" fill="none" stroke="#7a4f12" strokeWidth="1.8" opacity=".6" />
    <circle cx="26" cy="26" r="7" fill="#fff0a8" stroke="#6b4310" strokeWidth="2" />
    <circle cx="24" cy="24" r="2.5" fill="#fff" opacity=".9" />
  </svg>
);

/** إطار جلد + زوايا نحاس (بيتحط جوه أي عنصر position:relative/absolute) */
export const BrassCorners: React.FC = () => (
  <>
    <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
  </>
);

interface Props {
  kind: 'front' | 'back';
  stars?: number;
  onNext: () => void;
}

export const BookCover: React.FC<Props> = ({ kind, stars = 0, onNext }) => {
  const scale = useStageScale();
  const front = kind === 'front';
  return (
    <div className="book-viewport select-none">
      <div className="book-stage-wrap" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
        <div className="book-stage" style={{ transform: `scale(${scale})` }}>
          <div className="cover-book" onClick={onNext} role="button" aria-label={front ? 'افتح الكتاب' : 'رجوع'}>
            <div className="cover-leather">
              <div className="cover-stitch" />
              <BrassCorners />
              <div className="cover-emboss">
                {front ? (
                  <>
                    <div className="cover-stars">★ ★ ★</div>
                    <h1 className="cover-title">رحلة عمر</h1>
                    <div className="cover-art">
                      <OmarFrames mood="wave" height={380} />
                      <AnimalFrames animal="bfly" size={130} className="cover-bfly" />
                    </div>
                  </>
                ) : (
                  <>
                    <h1 className="cover-title">النهاية</h1>
                    <div className="cover-art">
                      <OmarFrames mood="cheer" height={380} />
                      <AnimalFrames animal="lion" size={190} className="cover-lion" />
                    </div>
                    <div className="cover-starrow">
                      {[0, 1, 2].map((i) => (<Star key={i} size={54} fill="#FFD84D" color="#B8860B" />))}
                    </div>
                  </>
                )}
              </div>
              <div className="cover-button">{front ? <BookOpen size={44} /> : <Home size={44} />}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
