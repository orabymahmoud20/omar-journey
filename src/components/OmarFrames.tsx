import React, { useEffect, useState } from 'react';
import { getOmarPoseImage } from '../services/assetManager';
import { OmarPose } from '../types/game';

export type FrameMood = 'idle' | 'talk' | 'happy' | 'walk' | 'wave' | 'cheer' | 'think';

const F = (n: string) => `${import.meta.env.BASE_URL}assets/frames/${n}.png`;
const pose = (p: OmarPose) => getOmarPoseImage(p);

// كل حالة = فريمات (صور عمر الأصلية + فريمات جديدة مولّدة بنفس الاستايل) بتتبدل بسرعة
const SEQUENCES: Record<FrameMood, { frames: string[]; ms: number }> = {
  idle: { frames: [pose('listen'), pose('listen'), pose('stand'), pose('listen')], ms: 700 },
  talk: { frames: [pose('talk'), pose('explain'), pose('talk'), pose('listen')], ms: 260 },
  walk: { frames: [pose('walk'), pose('stand'), pose('walk'), pose('stand')], ms: 320 },
  wave: { frames: [F('omar_wave_1'), F('omar_wave_2'), F('omar_wave_1'), F('omar_wave_2')], ms: 280 },
  cheer: { frames: [F('omar_cheer_1'), F('omar_cheer_2'), F('omar_cheer_1'), F('omar_cheer_2')], ms: 300 },
  happy: { frames: [F('omar_cheer_1'), F('omar_cheer_2'), pose('happy'), F('omar_cheer_2')], ms: 300 },
  think: { frames: [F('omar_think_1'), F('omar_think_1'), pose('listen'), F('omar_think_1')], ms: 650 },
};

interface Props {
  mood?: FrameMood;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
}

/** أنيميشن بالفريمات لعمر بنفس الاستايل والألوان */
export const OmarFrames: React.FC<Props> = ({ mood = 'idle', height = 260, className = '', style }) => {
  const [i, setI] = useState(0);
  const seq = SEQUENCES[mood];

  useEffect(() => {
    setI(0);
    const t = window.setInterval(() => setI((n) => (n + 1) % seq.frames.length), seq.ms);
    return () => window.clearInterval(t);
  }, [mood]);

  return (
    <div className={`omar-frames mood-${mood} ${className}`} style={{ height, ...style }}>
      {Array.from(new Set(seq.frames)).map((src) => (
        <img key={src} src={src} alt="" draggable={false} style={{ height, opacity: seq.frames[i] === src ? 1 : 0 }} />
      ))}
    </div>
  );
};
