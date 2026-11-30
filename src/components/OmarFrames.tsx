import React, { useEffect, useState } from 'react';
import { getOmarPoseImage } from '../services/assetManager';
import { OmarPose } from '../types/game';

export type FrameMood = 'idle' | 'talk' | 'happy' | 'walk';

// كل حالة = مجموعة فريمات (نفس صور عمر الأصلية) بتتبدل بسرعة + حركة خفيفة بالـ CSS
const SEQUENCES: Record<FrameMood, { poses: OmarPose[]; ms: number }> = {
  idle: { poses: ['listen', 'listen', 'stand', 'listen'], ms: 700 },
  talk: { poses: ['talk', 'explain', 'talk', 'listen'], ms: 260 },
  happy: { poses: ['happy', 'stand', 'happy', 'explain'], ms: 320 },
  walk: { poses: ['walk', 'stand', 'walk', 'stand'], ms: 320 },
};

interface Props {
  mood?: FrameMood;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
}

/** أنيميشن بالفريمات لعمر: بيقلب بين صوره بنفس الاستايل والألوان */
export const OmarFrames: React.FC<Props> = ({ mood = 'idle', height = 260, className = '', style }) => {
  const [i, setI] = useState(0);
  const seq = SEQUENCES[mood];

  useEffect(() => {
    setI(0);
    const t = window.setInterval(() => setI((n) => (n + 1) % seq.poses.length), seq.ms);
    return () => window.clearInterval(t);
  }, [mood]);

  return (
    <div className={`omar-frames mood-${mood} ${className}`} style={{ height, ...style }}>
      {/* كل الفريمات متحمّلة مسبقاً عشان مفيش وميض */}
      {Array.from(new Set(seq.poses)).map((p) => (
        <img
          key={p}
          src={getOmarPoseImage(p)}
          alt=""
          draggable={false}
          style={{ height, opacity: seq.poses[i] === p ? 1 : 0 }}
        />
      ))}
    </div>
  );
};
