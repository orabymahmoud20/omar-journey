/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';

export interface MagicDustBackgroundProps {
  particleCount?: number;
  className?: string;
  zIndex?: number;
}

interface DustParticle {
  id: number;
  type: 'star4' | 'star5' | 'orb' | 'diamond';
  x: number; // percentage
  y: number; // percentage
  size: number; // pixels
  color: string;
  behavior: 'float' | 'driftUp';
  duration: number; // seconds
  delay: number; // negative seconds so it starts pre-warmed
  sway: number; // px
  maxOpacity: number;
  minOpacity: number;
}

const PASTEL_PALETTE = [
  '#FFCB72', // Reward Gold
  '#FFE3A8', // Warm Soft Yellow
  '#45BDE5', // Cyan
  '#B9E9FA', // Sky Blue
  '#75D6AE', // Mint Green
  '#D4F4EA', // Soft Mint
  '#E8E0FF', // Soft Lavender
  '#FFFFFF', // Pure White Sparkle
  '#FFE0CE', // Soft Peach
];

export const MagicDustBackground: React.FC<MagicDustBackgroundProps> = ({
  particleCount = 38,
  className = '',
  zIndex = 1,
}) => {
  // Memoize stable particle arrangement across renders so they drift continuously
  const particles = useMemo<DustParticle[]>(() => {
    const list: DustParticle[] = [];
    const types: DustParticle['type'][] = ['star4', 'star4', 'star5', 'orb', 'orb', 'diamond'];

    for (let i = 0; i < particleCount; i++) {
      // Deterministic pseudo-random distribution
      const pseudoRand = (seed: number) => {
        const x = Math.sin(seed + i * 9.31) * 10000;
        return x - Math.floor(x);
      };

      const type = types[i % types.length];
      const color = PASTEL_PALETTE[i % PASTEL_PALETTE.length];
      const size = 9 + Math.floor(pseudoRand(1) * 15); // 9px to 24px
      const x = 2 + pseudoRand(2) * 96; // 2% to 98%
      const y = 3 + pseudoRand(3) * 94; // 3% to 97%
      const behavior: DustParticle['behavior'] = i % 3 === 0 ? 'driftUp' : 'float';
      const duration = 14 + pseudoRand(4) * 14; // 14s to 28s slow floating
      const delay = -(pseudoRand(5) * duration); // negative delay spreads them out immediately
      const sway = (pseudoRand(6) - 0.5) * 36; // -18px to +18px horizontal sway
      const maxOpacity = 0.45 + pseudoRand(7) * 0.35; // 0.45 to 0.8
      const minOpacity = 0.12 + pseudoRand(8) * 0.15; // 0.12 to 0.27

      list.push({
        id: i,
        type,
        x,
        y,
        size,
        color,
        behavior,
        duration,
        delay,
        sway,
        maxOpacity,
        minOpacity,
      });
    }

    return list;
  }, [particleCount]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none overflow-hidden select-none ${className}`}
      style={{ zIndex }}
    >
      {/* SVG Defs for soft ambient glow filter */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="soft-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
      </svg>

      {particles.map((p) => {
        const animClass =
          p.behavior === 'driftUp' ? 'animate-magic-dust-up' : 'animate-magic-dust-float';

        return (
          <div
            key={p.id}
            className={`absolute ${animClass}`}
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                color: p.color,
                '--dust-duration': `${p.duration.toFixed(1)}s`,
                '--dust-delay': `${p.delay.toFixed(1)}s`,
                '--sway-x': `${p.sway.toFixed(1)}px`,
                '--dust-max-opacity': p.maxOpacity.toFixed(2),
                '--dust-min-opacity': p.minOpacity.toFixed(2),
              } as React.CSSProperties
            }
          >
            {p.type === 'star4' && (
              <svg
                viewBox="0 0 24 24"
                fill={p.color}
                className="w-full h-full filter drop-shadow-[0_0_3px_rgba(255,255,255,0.8)]"
              >
                {/* 4-pointed sparkle diamond star */}
                <path d="M12 0 C12 6.6 6.6 12 0 12 C6.6 12 12 17.4 12 24 C12 17.4 17.4 12 24 12 C17.4 12 12 6.6 12 0 Z" />
              </svg>
            )}

            {p.type === 'star5' && (
              <svg
                viewBox="0 0 24 24"
                fill={p.color}
                className="w-full h-full filter drop-shadow-[0_0_2px_rgba(255,203,114,0.6)]"
              >
                {/* 5-pointed whimsical cartoon star */}
                <polygon points="12,1.5 15.2,8.5 22.8,9.5 17.3,14.7 18.7,22.2 12,18.5 5.3,22.2 6.7,14.7 1.2,9.5 8.8,8.5" />
              </svg>
            )}

            {p.type === 'orb' && (
              <svg viewBox="0 0 16 16" className="w-full h-full">
                {/* Luminous soft glowing fairy dust circle */}
                <circle
                  cx="8"
                  cy="8"
                  r="5"
                  fill={p.color}
                  className="filter drop-shadow-[0_0_4px_currentColor]"
                  opacity="0.9"
                />
                <circle cx="6.5" cy="6.5" r="1.8" fill="#FFFFFF" opacity="0.8" />
              </svg>
            )}

            {p.type === 'diamond' && (
              <svg viewBox="0 0 16 16" fill={p.color} className="w-full h-full">
                {/* Slender diamond sparkle */}
                <polygon
                  points="8,1 15,8 8,15 1,8"
                  className="filter drop-shadow-[0_0_3px_rgba(69,189,229,0.5)]"
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
