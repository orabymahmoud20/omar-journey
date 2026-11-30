import React, { useEffect, useState } from 'react';

export type Animal = 'lion' | 'bfly' | 'cat' | 'bird';

const F = (n: string) => `${import.meta.env.BASE_URL}assets/frames/${n}.png`;
const SEQ: Record<Animal, { frames: string[]; ms: number }> = {
  lion: { frames: ['lion_1', 'lion_2', 'lion_3', 'lion_1'].map(F), ms: 520 },
  bfly: { frames: ['bfly_1', 'bfly_2', 'bfly_3', 'bfly_2'].map(F), ms: 180 },
  cat: { frames: ['cat_1', 'cat_1', 'cat_2', 'cat_1'].map(F), ms: 600 },
  bird: { frames: ['bird_1', 'bird_2', 'bird_1', 'bird_2'].map(F), ms: 380 },
};

/** كائنات لطيفة بتتحرك بالفريمات (نفس استايل اللعبة) */
export const AnimalFrames: React.FC<{ animal: Animal; size?: number; excited?: boolean; className?: string; style?: React.CSSProperties }> = ({
  animal, size = 110, excited = false, className = '', style,
}) => {
  const [i, setI] = useState(0);
  const seq = SEQ[animal];
  useEffect(() => {
    const t = window.setInterval(() => setI((n) => (n + 1) % seq.frames.length), excited ? seq.ms * 0.6 : seq.ms);
    return () => window.clearInterval(t);
  }, [animal, excited]);
  return (
    <div className={`animal-frames animal-${animal}${excited ? ' excited' : ''} ${className}`} style={{ width: size, height: size, ...style }}>
      {Array.from(new Set(seq.frames)).map((src) => (
        <img key={src} src={src} alt="" draggable={false} style={{ opacity: seq.frames[i] === src ? 1 : 0 }} />
      ))}
    </div>
  );
};

export const WORLD_ANIMAL: Record<number, Animal> = { 0: 'bfly', 1: 'bfly', 2: 'cat', 3: 'bird', 4: 'bfly', 5: 'lion' };
