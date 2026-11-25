/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';

export interface SparkleConfettiProps {
  isActive: boolean;
  duration?: number; // ms
  particleCount?: number;
  origin?: { x: number; y: number }; // percentage 0-100
 
}

interface Particle {
  id: number;
  type: 'star4' | 'star5' | 'diamond' | 'ribbon' | 'circle';
  color: string;
  size: number;
  dx: number; // horizontal distance in px
  dy: number; // vertical distance in px
  rotation: number; // degrees
  delay: number; // seconds
  animDuration: number; // seconds
}

const PALETTE = [
  '#FFCB72', // Reward Gold
  '#FFE3A8', // Warm Yellow
  '#45BDE5', // Cyan
  '#B9E9FA', // Sky Blue
  '#75D6AE', // Mint Green
  '#D4F4EA', // Soft Mint
  '#E8E0FF', // Soft Lavender
  '#FF94B9', // Light Pink
  '#FFE0CE', // Soft Peach
];

export const SparkleConfetti: React.FC<SparkleConfettiProps> = ({
  isActive,
  duration = 2400,
  particleCount = 48,
  origin = { x: 50, y: 50 },
}) => {
  const [visible, setVisible] = useState(false);

useEffect(() => {
  if (isActive) {
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timer);
  } else {
    setVisible(false);
  }
}, [isActive, duration]);
  // Generate particle parameters once per active trigger
  const particles = useMemo<Particle[]>(() => {
    if (!isActive && !visible) return [];

    const types: Particle['type'][] = ['star4', 'star5', 'diamond', 'ribbon', 'circle'];
    const list: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
      const distance = 90 + Math.random() * 260;

      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 40 - Math.random() * 60;

      list.push({
        id: i,
        type: types[i % types.length],
        color: PALETTE[i % PALETTE.length],
        size: 14 + Math.random() * 16,
        dx,
        dy,
        rotation: (Math.random() - 0.5) * 720,
        delay: Math.random() * 0.15,
        animDuration: 1.2 + Math.random() * 0.8,
      });
    }

    return list;
  }, [isActive, visible, particleCount]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="absolute w-0 h-0"
        style={{
          left: `${origin.x}%`,
          top: `${origin.y}%`,
        }}
      >
        {particles.map((p) => {
          return (
            <div
              key={p.id}
              className="absolute animate-sparkle-burst"
              style={
                {
                  '--dx': `${p.dx}px`,
                  '--dy': `${p.dy}px`,
                  '--rot': `${p.rotation}deg`,
                  animationDuration: `${p.animDuration}s`,
                  animationDelay: `${p.delay}s`,
                  animationFillMode: 'forwards',
                  animationTimingFunction: 'cubic-bezier(0.12, 0.8, 0.32, 1)',
                  color: p.color,
                } as React.CSSProperties
              }
            >
              <svg
                width={p.size}
                height={p.size}
                viewBox="0 0 24 24"
                className="filter drop-shadow-sm"
              >
                {p.type === 'star4' && (
                  <path
                    d="M12 0 C12 7 7 12 0 12 C7 12 12 17 12 24 C12 17 17 12 24 12 C17 12 12 7 12 0 Z"
                    fill="currentColor"
                  />
                )}
                {p.type === 'star5' && (
                  <polygon
                    points="12,1 15,8 23,9 17,14 19,22 12,17 5,22 7,14 1,9 9,8"
                    fill="currentColor"
                  />
                )}
                {p.type === 'diamond' && (
                  <polygon points="12,1 22,12 12,23 2,12" fill="currentColor" />
                )}
                {p.type === 'ribbon' && (
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="10"
                    rx="3"
                    fill="currentColor"
                  />
                )}
                {p.type === 'circle' && (
                  <circle cx="12" cy="12" r="7" fill="currentColor" />
                )}
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};