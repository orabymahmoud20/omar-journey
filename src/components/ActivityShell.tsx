/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Check, Home, Lightbulb, RotateCcw, Star, Volume2, VolumeX, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ActivityDef, ActivityOption, DifficultyLevel, WorldDef } from '../types/game';
import { audioManager } from '../services/audioManager';
import { adaptiveEngine } from '../services/adaptiveEngine';
import { ASSETS, getWorldArtwork } from '../services/assetManager';

interface ActivityShellProps {
  world: WorldDef;
  activity: ActivityDef;
  difficulty: DifficultyLevel;
  stars: number;
  isMuted: boolean;
  onToggleSound: () => void;
  onActivityComplete: (wasCorrectFirstTry: boolean, hintsUsed: number) => void;
  onBackToMap: () => void;
}

export const TASK_HINTS: Record<ActivityDef['type'], string> = {
  'missing-sound': 'استمع، ثم اختر الحرف المناسب.',
  'complete-word': 'استمع، ثم اختر الحرف المناسب.',
  'sound-choice': 'استمع، ثم اختر الإجابة الصحيحة.',
  'word-puzzle': 'استمع، ثم اختر الحرف المناسب.',
  'hidden-word': 'استمع، ثم اختر الحرف المناسب.',
  'sound-memory': 'استمع إلى الترتيب، ثم اختر البطاقة الصحيحة.',
  'sound-cards-order': 'استمع إلى الترتيب، ثم اختر البطاقة الصحيحة.',
  'build-word': 'استمع، ثم رتّب الحروف.',
  'what-first': 'استمع إلى الترتيب، ثم اختر البطاقة الصحيحة.',
  'memory-treasure': 'استمع إلى الترتيب، ثم اختر البطاقة الصحيحة.',
  'target-word': 'استمع جيدًا، ثم اختر الكلمة المطلوبة.',
  'repeated-word': 'استمع جيدًا، ثم اختر الكلمة المطلوبة.',
  'listen-choose': 'استمع جيدًا، ثم اختر الإجابة الصحيحة.',
  'odd-sound': 'استمع، ثم اختر الصوت المختلف.',
  'listening-detective': 'استمع جيدًا، ثم اختر الكلمة المطلوبة.',
  'same-different': 'استمع جيدًا، ثم اختر.',
  'which-sound-different': 'استمع، ثم اختر الصوت المختلف.',
  'sound-source': 'استمع، ثم اختر صاحب الصوت.',
  'compare-words': 'استمع جيدًا، ثم اختر.',
  'sound-bridge': 'استمع جيدًا، ثم اختر.',
  'listen-do': 'استمع، ثم اختر الصورة المناسبة.',
  'follow-instructions': 'استمع، ثم اختر الصورة المناسبة.',
  'sentence-memory': 'استمع جيدًا، ثم اختر الإجابة الصحيحة.',
  'listen-remember-order': 'استمع إلى الترتيب، ثم اختر البطاقة الصحيحة.',
  'final-adventure': 'استمع، ثم اختر الإجابة الصحيحة.',
};

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const ar = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

function useStageScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const calc = () => {
      const s = Math.min(window.innerWidth / 1440, window.innerHeight / 810);
      setScale(Math.max(0.25, s));
    };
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

function parseOption(visual?: string, label?: string) {
  const combined = visual || label || '';
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}➜]+/gu;
  const match = combined.match(emojiRegex);
  const emojis = match ? match.join(' ') : null;
  const text = (label || visual || '').replace(emojiRegex, '').replace(/[()]/g, '').trim();
  return { emojis, text };
}

// تحويل الإيموجي إلى صور الأصول
const EMOJI_IMAGES: Record<string, string> = {
  // موجودة عندك أصلاً
  '🐱': ASSETS.icons.cat,
  '🐶': ASSETS.icons.dog,
  '🐦': ASSETS.icons.bird,
  '🍎': ASSETS.icons.apple,
  '🔔': ASSETS.icons.bell,
  '🥁': ASSETS.icons.drum,
  '⏰': ASSETS.icons.alarmclock,
  '🏆': ASSETS.icons.trophy,

  // عالم 2 و5 (صور عندك أصلاً)
  '🚌': ASSETS.objects.bus,
  '🦁': ASSETS.objects.lion,
  '✈': ASSETS.objects.plane,
  '🦋': ASSETS.objects.butterfly,
  '🚪': ASSETS.objects.door,
  '🚗': ASSETS.answers.car,

  // عالم 3
  '✨': ASSETS.answers.nur,
  '🌙': ASSETS.answers.moon,
  '🌊': ASSETS.answers.sea,
  '📖': ASSETS.answers.book,
  '✏': ASSETS.answers.pen,
  '📓': ASSETS.answers.notebook,
  '🏫': ASSETS.answers.school,
  '🌳': ASSETS.answers.park,
  '🛒': ASSETS.answers.market,
  '🏠': ASSETS.answers.home,
  '🛣': ASSETS.answers.street,

  // عالم 4
  '☁': ASSETS.answers.sky,
  '💧': ASSETS.answers.water,
  '💨': ASSETS.answers.wind,
  '✅': ASSETS.ui.checkCorrect,
  '❌': ASSETS.ui.wrongCross,
};

function EmojiOrImage({ char, size, k = 1.4 }: { char: string; size: number; k?: number }) {
  const src = EMOJI_IMAGES[char];
  if (src) {
    return (
      <img
        src={src}
        alt=""
        style={{
          width: size * k,
          height: size * k,
          objectFit: 'contain',
          filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.15))',
        }}
      />
    );
  }
  return <span style={{ fontSize: size, lineHeight: 1.15 }}>{char}</span>;
}

function renderEmojiRow(raw: string, size: number, forceK?: number) {
  const chars = Array.from(raw.replace(/\uFE0F/g, '')).filter((c) => c.trim());
  // صورة واحدة: كبيرة. عنصرين/ثلاثة: متوسطة. تسلسل كامل (مع الأسهم): أصغر
  const k = forceK ?? (chars.length <= 1 ? 3 : chars.length <= 3 ? 2.2 : 1.8);
  return chars.map((c, i) => <EmojiOrImage key={i} char={c} size={size} k={k} />);
}

export function renderCardContent(
  option: ActivityOption,
  cardWidth: number,
  cardHeight: number,
  hasWord: boolean,
) {
  if (option.image) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full gap-2 p-2">
        <span
          className="activity-card-img"
          style={{
            width: '100%',
            height: hasWord ? 140 : 180,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <img
            src={option.image}
            alt={option.label}
            style={{ maxWidth: '92%', maxHeight: '92%', objectFit: 'contain' }}
          />
        </span>
        {option.label && (
          <span
            className="activity-card-label"
            style={{
              fontSize: hasWord ? '34px' : cardWidth >= 300 ? '28px' : '22px',
              fontWeight: 800,
              color: '#1E3A5F',
              textAlign: 'center',
              lineHeight: 1.2,
              maxWidth: '100%',
              wordBreak: 'break-word',
            }}
          >
            {option.label}
          </span>
        )}
      </div>
    );
  }

  // بطاقات التسلسل (عالم 2 و عالم 5 مستوى 2): صور كبيرة مرقمة بدل سطر أيقونات
  if (option.visual && option.visual.includes('➜')) {
    const items = Array.from(option.visual.replace(/\uFE0F/g, '')).filter(
      (c) => c.trim() && c !== '➜',
    );
    const gap = 6;
    const pad = 6;
    // كارت عريض: الصور جنب بعض (أكبر). كارت طويل: فوق بعض.
    const wide = cardWidth >= cardHeight * 1.15;
    const slots = Math.max(3, items.length);
    const tile = wide
      ? Math.min(cardHeight - pad * 2 - 8, (cardWidth - pad * 2 - gap * (slots - 1)) / slots)
      : Math.min(cardWidth - pad * 2 - 8, (cardHeight - pad * 2 - gap * (slots - 1)) / slots);

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: wide ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap,
          width: '100%',
          height: '100%',
          padding: pad,
        }}
      >
        {items.map((c, i) => {
          const src = EMOJI_IMAGES[c];
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                width: tile,
                height: tile,
                borderRadius: 22,
                background: '#F4F9FD',
                boxShadow: 'inset 0 0 0 3px rgba(30,58,95,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {src ? (
                <img
                  src={src}
                  alt=""
                  style={{ width: '94%', height: '94%', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ fontSize: tile * 0.55, lineHeight: 1 }}>{c}</span>
              )}
              <span
                style={{
                  position: 'absolute',
                  top: -8,
                  right: -8,
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#1E3A5F',
                  color: '#fff',
                  fontSize: 22,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #fff',
                }}
              >
                {ar(i + 1)}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  const { emojis, text } = parseOption(option.visual, option.label);
  if (emojis) {
    const partsCount = emojis.split(/\s+/).length;
    let emojiSize = 48;
    let textSize = 24;

    if (partsCount <= 1) {
      emojiSize = cardWidth >= 300 ? 68 : 56;
      textSize = cardWidth >= 300 ? 28 : 22;
    } else if (partsCount <= 3) {
      emojiSize = cardWidth >= 300 ? 50 : 38;
      textSize = cardWidth >= 300 ? 24 : 20;
    } else {
      // 5 parts: 3 emojis + 2 arrows
      emojiSize = cardWidth >= 300 ? 38 : cardWidth >= 260 ? 32 : 26;
      textSize = cardWidth >= 300 ? 22 : 18;
    }

    return (
      <div className="flex flex-col items-center justify-center text-center w-full h-full gap-3 px-2 py-3 overflow-hidden">
        <span
          className="activity-card-icon"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            maxWidth: '100%',
            overflow: 'hidden',
          }}
        >
          {renderEmojiRow(emojis, emojiSize)}
        </span>
        {text && (
          <span
            className="activity-card-label"
            style={{
              fontSize: `${textSize}px`,
              fontWeight: 800,
              color: '#1E3A5F',
              lineHeight: 1.25,
              maxWidth: '100%',
              wordBreak: 'break-word',
            }}
          >
            {text}
          </span>
        )}
      </div>
    );
  }

  return (
    <span
      className="activity-card-text"
      style={{
        fontSize: (option.visual || option.label).length > 12 ? '24px' : cardWidth >= 300 ? '40px' : '32px',
        fontWeight: 800,
        color: '#1E3A5F',
        maxWidth: '100%',
        wordBreak: 'break-word',
        padding: '0 8px',
      }}
    >
      {option.visual || option.label}
    </span>
  );
}

export function WordWithBlank({
  word,
  index,
  revealed,
}: {
  word: string;
  index?: number;
  revealed: boolean;
}) {
  if (index === undefined) return <>{word}</>;
  const chars = Array.from(word);
  return (
    <>
      {chars.map((ch, i) =>
        i === index ? (
          <span key={i} className="activity-word-blank">
            {revealed ? ch : '؟'}
          </span>
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </>
  );
}

export const ActivityShell: React.FC<ActivityShellProps> = ({
  world,
  activity,
  difficulty,
  stars,
  isMuted,
  onToggleSound,
  onActivityComplete,
  onBackToMap,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'success' | 'retry'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const timers = useRef<number[]>([]);
  const completedRef = useRef(false);
  const resultRef = useRef({ firstTry: false, hints: 0 });
  const runRef = useRef(0);

  const scale = useStageScale();
  const theme = world.colorScheme;
  const totalLevels = activity.totalLevels ?? 3;
  const level = activity.level ?? activity.activityNumber ?? 1;
  const options = activity.options;

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const playAudio = () => {
    clearTimers();
    runRef.current += 1;
    audioManager.stopSpeech();
    setIsSpeaking(true);
    if (activity.soundCue) {
      audioManager.playSynthesizedSound(activity.soundCue as never);
    }
    const fullText = `${activity.instructionText} .. ${activity.spokenAudioText}`;
    const id = activity.id;
    const t = window.setTimeout(
      () => {
        audioManager.speakArabic(fullText, () => {
          if (id === activity.id) setIsSpeaking(false);
        });
      },
      activity.soundCue ? 420 : 80,
    );
    timers.current.push(t);
  };

  useEffect(() => {
    setSelectedId(null);
    setPhase('idle');
    setShowHint(false);
    setHintsUsed(0);
    setAttempts(0);
    setIsSpeaking(false);
    completedRef.current = false;
    resultRef.current = { firstTry: false, hints: 0 };

    const t = window.setTimeout(playAudio, 450);
    return () => {
      window.clearTimeout(t);
      clearTimers();
      runRef.current += 1;
      audioManager.stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activity.id]);

  const handleSelect = (option: ActivityOption) => {
    if (phase !== 'idle') return;
    audioManager.stopSpeech();
    setIsSpeaking(false);
    audioManager.playSynthesizedSound('click');
    setSelectedId(option.id);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (option.isCorrect) {
      audioManager.playSynthesizedSound('correct');
      resultRef.current = { firstTry: nextAttempts === 1, hints: hintsUsed };
      setPhase('success');
      try {
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.65 },
          colors: [theme.primary, theme.accent, '#FFC93C', '#2EC4B6', '#FF6B6B'],
        });
      } catch {
        /* ignore */
      }
      const msg = adaptiveEngine.getEncouragingMessage(true);
      if (option.label) {
        audioManager.speakArabic(option.label, () => {
          audioManager.speakArabic(msg);
        });
      } else {
        audioManager.speakArabic(msg);
      }
    } else {
      audioManager.playSynthesizedSound('wrong');
      setPhase('retry');
      audioManager.speakArabic(adaptiveEngine.getEncouragingMessage(false));
    }
  };

  const handleSuccessContinue = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    audioManager.stopSpeech();
    onActivityComplete(resultRef.current.firstTry, resultRef.current.hints);
  };

  const handleRetryContinue = () => {
    setPhase('idle');
    setSelectedId(null);
    playAudio();
  };

  const handleHint = () => {
    if (showHint || phase !== 'idle') return;
    setShowHint(true);
    setHintsUsed((h) => h + 1);
    audioManager.playSynthesizedSound('sparkle');
    audioManager.speakArabic(`تلميح: ${activity.hint}`);
  };

  const handleReplay = () => {
    audioManager.playSynthesizedSound('click');
    playAudio();
  };

  const handleHome = () => {
    audioManager.playSynthesizedSound('click');
    audioManager.stopSpeech();
    onBackToMap();
  };

  const isPair = options.length === 2 && !!activity.pair;
  const hasWord = !!activity.wordImage;
  const count = options.length;
  const showSpeaker = !hasWord && count === 3;

  let cardWidth = 330;
  let cardTop = 275;
  let cardHeight = 330;
  let cardLefts: number[] = [];

  if (hasWord) {
    // Missing word activities (World 1): Question card is CENTERED on TOP, options row centered BELOW
    cardTop = 412;
    cardHeight = 250;
    if (count === 3) {
      cardWidth = 300;
      cardLefts = [210, 570, 930];
    } else if (count === 4) {
      cardWidth = 250;
      cardLefts = [185, 465, 745, 1025];
    } else {
      cardWidth = 215;
      cardLefts = [140, 380, 620, 860, 1100];
    }
  } else {
    // Normal activities (Worlds 2-5)
    cardTop = 275;
    cardHeight = 330;
    if (count === 2) {
      cardWidth = 420;
      cardHeight = 300;
      cardTop = 300;
      cardLefts = [260, 760];
    } else if (count === 3) {
      if (showSpeaker) {
        cardWidth = 330;
        cardLefts = [295, 665, 1035];
      } else {
        cardWidth = 360;
        cardLefts = [130, 540, 950];
      }
    } else if (count === 4) {
      cardWidth = 280;
      cardLefts = [121, 427, 733, 1039];
    } else {
      cardWidth = 236;
      cardLefts = [94, 348, 602, 856, 1110];
    }
  }

  const wordCard = hasWord
    ? { left: 440, top: 220, width: 560, height: 165 }
    : null;

  return (
    <div
      className="activity-viewport"
      style={{ backgroundImage: `url('${getWorldArtwork(world.id)}')` }}
      data-difficulty={difficulty}
    >
      <div className="activity-viewport-overlay" />
      <div className="activity-stage-wrap" style={{ width: 1440 * scale, height: 810 * scale }}>
        <div
          className="activity-stage"
          style={
            {
              transform: `scale(${scale})`,
              backgroundImage: `url('${getWorldArtwork(world.id)}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              '--act-primary': theme.primary,
              '--act-light': theme.light,
              '--act-accent': theme.accent,
            } as React.CSSProperties
          }
        >
          {/* Header */}
          <header className="activity-header" style={{ zIndex: 10 }}>
            <div className="activity-star-counter">
              <span className="activity-star-icon">
                <Star size={34} fill="#F4B942" color="#F4B942" />
              </span>
              <span className="activity-star-count">{ar(stars)}</span>
            </div>
            <div className="activity-header-title">
              <span className="activity-header-world">{world.arabicName}</span>
              <span className="activity-header-level">
                المستوى {ar(level)} من {ar(totalLevels)}
              </span>
            </div>
            <div className="activity-progress-dots" aria-label={`المستوى ${ar(level)} من ${ar(totalLevels)}`}>
              {Array.from({ length: totalLevels }).map((_, i) => (
                <span
                  key={i}
                  className="activity-progress-dot"
                  style={{ background: i < level ? theme.primary : '#E2E8D6' }}
                />
              ))}
            </div>
            <button
              className="activity-icon-btn"
              style={{ left: 1180, top: 12 }}
              onClick={onToggleSound}
              aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
              title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            >
              <span className="activity-icon-face">{isMuted ? <VolumeX size={30} /> : <Volume2 size={30} />}</span>
            </button>
            <button
              className="activity-icon-btn"
              style={{ left: 1264, top: 12 }}
              onClick={handleHome}
              aria-label="الخريطة"
              title="خريطة العوالم"
            >
              <span className="activity-icon-face">
                <Home size={30} />
              </span>
            </button>
            <span className="activity-header-accent" style={{ left: 820, top: 92, width: 90, background: theme.primary }} />
            <span className="activity-header-accent" style={{ left: 910, top: 92, width: 250, background: theme.accent }} />
          </header>

          {/* Main Question Instruction */}
          <h1
            className="activity-prompt"
            style={{
              position: 'absolute',
              left: 70,
              top: hasWord ? 126 : 130,
              width: 1300,
              height: hasWord ? 42 : 46,
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              fontSize: hasWord ? 28 : (activity.instructionText.length > 55 ? 26 : 30),
              fontWeight: 800,
              color: '#FFFFFF',
              textShadow: '0 3px 6px rgba(0, 0, 0, 0.9), 0 1px 2px rgba(0, 0, 0, 0.95)',
              zIndex: 3,
              textAlign: 'center',
              cursor: 'pointer',
            }}
            onClick={playAudio}
            title="اضغط للاستماع للسؤال"
          >
            <span>{activity.instructionText}</span>
            <Volume2
              size={hasWord ? 24 : 28}
              className={isSpeaking ? 'animate-bounce' : 'opacity-85'}
              color="#FFFFFF"
            />
          </h1>

          {/* Subtitle Guidance Pill */}
          <div
            className={`activity-guidance-pill${showHint ? ' is-hint' : ''}`}
            style={{
              position: 'absolute',
              top: hasWord ? 172 : 184,
              left: '50%',
              transform: 'translateX(-50%)',
              background: showHint ? '#FFFBEB' : '#FFFFFF',
              border: showHint ? '2px solid #F59E0B' : '2px solid rgba(226, 232, 240, 0.9)',
              padding: hasWord ? '4px 24px' : '6px 28px',
              borderRadius: '24px',
              boxShadow: showHint
                ? '0 6px 16px rgba(245, 158, 11, 0.25)'
                : '0 4px 14px rgba(0, 0, 0, 0.12)',
              color: showHint ? '#B45309' : '#1E3A5F',
              fontSize: hasWord ? '18px' : '20px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              zIndex: 3,
              whiteSpace: 'nowrap',
              maxWidth: '90%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {showHint ? (
              <>
                <Lightbulb size={22} color="#F59E0B" />
                <span>تلميح: {activity.hint}</span>
              </>
            ) : (
              <span>{TASK_HINTS[activity.type] || activity.spokenAudioText}</span>
            )}
          </div>

          {/* Glass Shelf Background placed BEHIND the cards */}
          <div
            className="activity-stage-panel"
            style={{
              position: 'absolute',
              left: hasWord ? 100 : 48,
              top: hasWord ? 398 : 242,
              width: hasWord ? 1240 : 1344,
              height: hasWord ? 285 : 440,
              background: 'rgba(255, 255, 255, 0.40)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              border: '3px solid rgba(255, 255, 255, 0.75)',
              borderRadius: '40px',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.15)',
              zIndex: 1,
              pointerEvents: 'none',
            }}
          />

          {isPair && activity.pair ? (
            <>
              {activity.pair.map((word, i) => (
                <div
                  key={`${word}-${i}`}
                  className="activity-word-chip"
                  style={{ left: i === 0 ? 440 : 760, top: 250, width: 240, height: 90, fontSize: '36px', borderColor: theme.primary, zIndex: 10 }}
                >
                  {word}
                </div>
              ))}
              {options.map((option, i) => (
                <button
                  key={option.id}
                  className={`activity-choice-btn${selectedId === option.id ? ' is-selected' : ''}`}
                  style={{
                    left: i === 0 ? 260 : 760,
                    top: 380,
                    width: 420,
                    height: 180,
                    borderRadius: '36px',
                    background: i === 0 ? theme.primary : theme.accent,
                    boxShadow: `0 12px 0 ${i === 0 ? theme.primary : '#C79D2F'}`,
                    zIndex: 10,
                  }}
                  onClick={() => handleSelect(option)}
                >
                  <span
                    className="activity-choice-icon"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    {option.label.includes('مختلف') || option.label.includes('متشابه') ? (
                      <img
                        src={option.label.includes('مختلف') ? ASSETS.answers.diff : ASSETS.answers.same}
                        alt=""
                        style={{ width: 150, height: 150, objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}
                      />
                    ) : (
                      renderEmojiRow(option.visual || (option.isCorrect ? '✅' : '❌'), 56)
                    )}
                  </span>
                  <span className="activity-choice-label" style={{ fontSize: '32px', fontWeight: 800 }}>{option.label}</span>
                </button>
              ))}
            </>
          ) : (
            <>
              {wordCard && activity.wordImage && (
                <div
                  className="activity-word-card"
                  style={{
                    left: wordCard.left,
                    top: wordCard.top,
                    width: wordCard.width,
                    height: wordCard.height,
                    borderColor: theme.primary,
                    zIndex: 10,
                  }}
                >
                  <div className="activity-word-img" style={{ width: 160, height: 150 }}>
                    <img src={activity.wordImage} alt={activity.targetWord || 'صورة'} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  </div>
                  {activity.targetWord && (
                    <div className="activity-word-text" style={{ fontSize: '54px' }}>
                      <WordWithBlank
                        word={activity.targetWord}
                        index={activity.missingCharIndex}
                        revealed={phase === 'success'}
                      />
                    </div>
                  )}
                </div>
              )}

              {showSpeaker && (
                <>
                  <button
                    className={`activity-speaker${isSpeaking ? ' is-playing' : ''}`}
                    style={{ left: 80, top: 330, zIndex: 10 }}
                    onClick={handleReplay}
                    aria-label="اضغط لتسمع"
                  >
                    <span className="activity-speaker-face">
                      <img
                        src={ASSETS.icons.bell}
                        alt=""
                        style={{ width: 76, height: 76, objectFit: 'contain' }}
                      />
                    </span>
                  </button>
                  <span className="activity-speaker-label" style={{ left: 80, top: 515, zIndex: 10 }}>اضغط لتسمع</span>
                </>
              )}

              {options.map((option, i) => {
                const isSelected = selectedId === option.id;
                const showOk = isSelected && option.isCorrect;
                const showBad = isSelected && !option.isCorrect;
                return (
                  <button
                    key={option.id}
                    className={`activity-card${isSelected ? ' is-selected' : ''}${showOk ? ' is-ok' : ''}${showBad ? ' is-bad' : ''}`}
                    style={{
                      left: cardLefts[i],
                      top: cardTop,
                      width: cardWidth,
                      height: cardHeight,
                      borderColor: theme.primary,
                      zIndex: 10,
                    }}
                    onClick={() => handleSelect(option)}
                  >
                    {renderCardContent(option, cardWidth, cardHeight, hasWord)}
                    {showOk && (
                      <span className="activity-card-badge is-ok">
                        <Check size={28} />
                      </span>
                    )}
                    {showBad && (
                      <span className="activity-card-badge is-bad">
                        <X size={28} />
                      </span>
                    )}
                  </button>
                );
              })}
            </>
          )}

          {/* Bottom bar */}
          <button className="activity-icon-btn" style={{ left: 48, top: 710 }} onClick={handleReplay} aria-label="اسمع مرة أخرى">
            <span className="activity-icon-face">
              <RotateCcw size={30} />
            </span>
          </button>
          <p className="activity-replay-label" style={{ color: '#ffffff', textShadow: '0 2px 4px rgba(0, 0, 0, 0.85)', zIndex: 3 }}>اسمع مرة أخرى</p>
          {!isPair && (
            <>
              <p className="activity-level-count" style={{ color: '#ffffff', textShadow: '0 2px 4px rgba(0, 0, 0, 0.85)', zIndex: 3 }}>
                {ar(level)} من {ar(totalLevels)}
              </p>
              <button
                className={`activity-hint-btn${showHint ? ' is-used' : ''}`}
                style={{
                  left: 1206,
                  top: 710,
                  width: 190,
                  height: 72,
                  background: showHint ? '#E4E8ED' : theme.accent,
                  boxShadow: showHint ? '0 8px 0 #C8CFD6' : '0 8px 0 #C79D2F',
                  color: showHint ? '#626879' : '#2B2D42',
                  zIndex: 10,
                }}
                onClick={handleHint}
                disabled={showHint}
              >
                <Lightbulb size={26} />
                <span>تلميح</span>
              </button>
            </>
          )}

          {/* Feedback modal */}
          {phase !== 'idle' && (
            <div className="activity-scrim">
              <div className="activity-feedback pop-in">
                <div className={`activity-feedback-art ${phase}`}>
                  {phase === 'success' ? (
                    <img
                      src={ASSETS.icons.trophy}
                      alt=""
                      style={{ width: 110, height: 110, objectFit: 'contain' }}
                    />
                  ) : (
                    <RotateCcw size={54} />
                  )}
                  <span className="activity-feedback-dot a" />
                  <span className="activity-feedback-dot b" />
                </div>
                <h2
                  className="activity-feedback-title"
                  style={{ color: phase === 'success' ? '#527B13' : '#147F75' }}
                >
                  {phase === 'success' ? 'أحسنت يا بطل!' : 'لنحاول مرّة أخرى'}
                </h2>
                <p className="activity-feedback-msg">
                  {phase === 'success' ? 'سمعت جيدًا وربحت نجمة.' : 'خذ وقتك، واستمع بهدوء.'}
                </p>
                <button
                  className="activity-feedback-btn"
                  style={{
                    background: phase === 'success' ? theme.primary : '#5AB8FF',
                    boxShadow: `0 8px 0 ${phase === 'success' ? theme.primary : '#4690C7'}`,
                  }}
                  onClick={phase === 'success' ? handleSuccessContinue : handleRetryContinue}
                >
                  {phase === 'success' ? 'نكمل الرحلة' : 'أسمع وأحاول'}
                </button>
                <span className="activity-feedback-star s1">
                  <Star size={26} fill="#FFC93C" color="#FFC93C" />
                </span>
                <span className="activity-feedback-star s2">
                  <Star size={20} fill="#2EC4B6" color="#2EC4B6" />
                </span>
                <span className="activity-feedback-star s3">
                  <Star size={22} fill="#8AC926" color="#8AC926" />
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};