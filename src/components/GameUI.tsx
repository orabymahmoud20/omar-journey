/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { CSSProperties } from 'react';

// ============================================================
// ICONS
// ============================================================
interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
}

export function StarIcon({ size = 24, color = '#f4b942', strokeWidth = 1.6, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 2.8 14.9 8.6l6.4.9-4.6 4.5 1.1 6.3L12 17.4l-5.8 2.9 1.1-6.3L2.7 9.5l6.4-.9Z"
        fill={color}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SoundIcon({ size = 32, color = '#2b2d42', className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path d="M4 12.5h4.2L14 7.6v16.8l-5.8-4.9H4z" fill={color} />
      <path d="M18.6 10.4a7 7 0 0 1 0 11.2" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M22.4 7a12 12 0 0 1 0 18" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function HomeIcon({ size = 32, color = '#2b2d42', className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5.5 14.2 16 5.6l10.5 8.6"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 13.6v10.9c0 .9.7 1.6 1.6 1.6h12.4c.9 0 1.6-.7 1.6-1.6V13.6"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13.2 26v-6.5h5.6V26" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

export function ReplayIcon({ size = 32, color = '#2b2d42', className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M26 16a10 10 0 1 1-3.2-7.3"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M27 4.5v6.2h-6.2"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlayIcon({ size = 32, color = '#2b2d42', className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M11 6.8 25 16 11 25.2Z" fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function LockIcon({ size = 32, color = '#2b2d42', className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect x="6.5" y="14" width="19" height="13" rx="3.4" stroke={color} strokeWidth="2.4" />
      <path d="M10.5 14v-3.2a5.5 5.5 0 0 1 11 0V14" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="20.5" r="2" fill={color} />
    </svg>
  );
}

// ============================================================
// ARABIC DIGITS HELPER
// ============================================================
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
export function ar(n: number | string): string {
  return String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}

// ============================================================
// UI COMPONENTS
// ============================================================

export function StarCounter({ count, style }: { count: number; style?: CSSProperties }) {
  return (
    <div className="star-counter" style={style}>
      <span className="star-counter-icon">
        <StarIcon size={28} />
      </span>
      <span className="star-counter-count">{ar(count)}</span>
    </div>
  );
}

type IconKind = 'sound' | 'home' | 'replay' | 'play' | 'lock';

export function IconButton({
  kind,
  onClick,
  style,
  label,
  muted,
}: {
  kind: IconKind;
  onClick?: () => void;
  style?: CSSProperties;
  label?: string;
  muted?: boolean;
}) {
  const Icon =
    kind === 'sound'
      ? SoundIcon
      : kind === 'home'
        ? HomeIcon
        : kind === 'replay'
          ? ReplayIcon
          : kind === 'play'
            ? PlayIcon
            : LockIcon;
  return (
    <button
      type="button"
      className={`icon-btn${muted && kind === 'sound' ? ' is-muted' : ''}`}
      aria-label={label ?? kind}
      onClick={onClick}
      style={style}
    >
      <span className="icon-btn-face">
        <Icon size={28} />
      </span>
    </button>
  );
}

export function PrimaryButton({
  label,
  onClick,
  style,
  width,
  height = 68,
  faceHeight,
  radius = 24,
  color = '#8ac926',
  shade = '#6c9d1e',
  textColor = '#2b2d42',
  fontSize = 24,
  disabled,
}: {
  label: string | React.ReactNode;
  onClick?: () => void;
  style?: CSSProperties;
  width?: number | string;
  height?: number;
  faceHeight?: number;
  radius?: number;
  color?: string;
  shade?: string;
  textColor?: string;
  fontSize?: number;
  disabled?: boolean;
}) {
  const face = faceHeight ?? height - 8;
  return (
    <button
      type="button"
      className={`btn3d${disabled ? ' is-disabled' : ''}`}
      onClick={disabled ? undefined : onClick}
      style={{
        ...style,
        width: width ?? 'auto',
        height,
        borderRadius: radius,
        background: disabled ? '#c8cfd6' : shade,
      }}
    >
      <span
        className="btn3d-face"
        style={{
          height: face,
          borderRadius: radius,
          background: disabled ? '#e4e8ed' : color,
          color: disabled ? '#626879' : textColor,
          fontSize,
        }}
      >
        {label}
      </span>
    </button>
  );
}

export function ProgressDots({
  filled,
  accent = '#8ac926',
  total = 3,
}: {
  filled: number;
  accent?: string;
  total?: number;
}) {
  const dots = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <div className="progress-dots" aria-label={`المستوى ${ar(filled)} من ${ar(total)}`}>
      {dots.map((step) => (
        <span
          key={step}
          className="progress-dot"
          style={{
            background: step <= filled ? accent : '#e2e8d6',
            transform: step === filled ? 'scale(1.2)' : 'scale(1)',
          }}
        />
      ))}
    </div>
  );
}

export function DecorativeStar({
  size,
  color,
  style,
  rotate = 0,
  animate = true,
}: {
  size: number;
  color: string;
  style: CSSProperties;
  rotate?: number;
  animate?: boolean;
}) {
  return (
    <span
      className={animate ? 'deco-star twinkle' : 'deco-star'}
      style={{ ...style, width: size, height: size, transform: `rotate(${rotate}deg)` }}
    >
      <StarIcon size={size} color={color} strokeWidth={2} />
    </span>
  );
}

export function Confetti({ count = 26 }: { count?: number }) {
  const colors = ['#ffc93c', '#2ec4b6', '#8ac926', '#7b4fd6', '#ff6b6b', '#f4b942'];
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 37) % 100;
        const delay = ((i * 13) % 100) / 100;
        const dur = 1.8 + ((i * 17) % 100) / 60;
        const size = 8 + (i % 4) * 4;
        return (
          <span
            key={i}
            style={{
              left: `${left}%`,
              width: size,
              height: size * (i % 3 === 0 ? 1.6 : 0.8),
              background: colors[i % colors.length],
              animationDelay: `${delay}s`,
              animationDuration: `${dur}s`,
              borderRadius: i % 2 ? '50%' : '2px',
            }}
          />
        );
      })}
    </div>
  );
}

export function FeedbackModal({
  kind,
  theme,
  isLastLevel = false,
  onPrimary,
}: {
  kind: 'success' | 'retry';
  theme: {
    accent: string;
    shade: string;
    accent2: string;
    onAccent: string;
  };
  isLastLevel?: boolean;
  onPrimary: () => void;
}) {
  const success = kind === 'success';

  return (
    <div className="scrim animate-fade-in" onClick={(e) => e.stopPropagation()}>
      <div className="feedback-panel">
        {success && <Confetti count={22} />}

        {/* Scout Top Badge */}
        <div className="scout" style={{ background: success ? '#fff5d6' : '#def6f2' }}>
          {success ? (
            <StarIcon size={76} color="#ffc93c" strokeWidth={2.4} />
          ) : (
            <span className="icon-btn-face" style={{ width: 68, height: 68 }}>
              <ReplayIcon size={32} color="#2b2d42" />
            </span>
          )}
          <span className="absolute top-2 left-2">
            <StarIcon size={24} color="#2ec4b6" />
          </span>
          <span className="absolute bottom-2 right-2">
            <StarIcon size={20} color="#8ac926" />
          </span>
        </div>

        {/* Title */}
        <h2 className="text-2xl md:text-3xl font-black text-[#2b2d42] mb-2">
          {success ? (isLastLevel ? 'رائع جداً يا بطل!' : 'أحسنت يا بطل!') : 'حاول مرة أخرى!'}
        </h2>

        {/* Message */}
        <p className="text-base md:text-lg text-[#556987] font-bold mb-6">
          {success
            ? isLastLevel
              ? 'لقد أكملت جميع مستويات هذا العالم بنجاح!'
              : 'إجابة صحيحة ورائعة، تابع إنجازك!'
            : 'استمع جيداً للأصوات وركّز معي، يمكنك فعلها!'}
        </p>

        {/* Action Button */}
        <PrimaryButton
          label={success ? (isLastLevel ? 'إتمام العالم  🏆' : 'المستوى التالي  ←') : 'حاول مرّة أخرى  ↻'}
          onClick={onPrimary}
          width={240}
          height={72}
          radius={24}
          color={success ? theme.accent : theme.accent2}
          shade={success ? theme.shade : '#c79d2f'}
          textColor={success ? theme.onAccent : '#2b2d42'}
          fontSize={24}
        />
      </div>
    </div>
  );
}
