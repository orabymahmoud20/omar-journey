/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb, RotateCcw, Volume2, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ActivityDef, ActivityOption, DifficultyLevel, WorldDef } from '../types/game';
import { audioManager } from '../services/audioManager';
import { adaptiveEngine } from '../services/adaptiveEngine';
import { ASSETS, getOmarPoseImage, getWorldArtwork } from '../services/assetManager';
import { ar } from './GameUI';
import { BookShell, BookTopBar } from './BookShell';
import { OmarFrames } from './OmarFrames';
import { AnimalFrames, WORLD_ANIMAL } from './AnimalFrames';
// ⚠️ لازم تضيف كلمة export قدام الثلاثة دول في ActivityShell.tsx
import { renderCardContent, WordWithBlank, TASK_HINTS } from './ActivityShell';

interface BookActivityProps {
  world: WorldDef;
  activity: ActivityDef;
  difficulty: DifficultyLevel;
  stars: number;
  isMuted: boolean;
  onToggleSound: () => void;
  onActivityComplete: (wasCorrectFirstTry: boolean, hintsUsed: number) => void;
  onBackToMap: () => void;
}

// مساحة الاختيارات على الصفحة اليمين (بالبكسل)
const GRID_W = 568;
const GRID_H = 350;
const GAP = 14;

const stripEmoji = (t: string) => t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+/gu, '').replace(/\s+/g, ' ').trim();

function OptionFace({ option, w, h }: { option: ActivityOption; w: number; h: number }) {
  if (option.image) {
    const lbl = stripEmoji(option.label || '');
    return (
      <div className="book-card-face">
        <div className="book-card-img">
          <img key={option.image} className="book-letter-img" src={option.image} alt={lbl} />
        </div>
        {lbl && <span className="book-card-label">{lbl}</span>}
      </div>
    );
  }
  return <>{renderCardContent(option, w, h, false)}</>;
}

/** صورة العالم + المطلوب على الصفحة الشمال، والسؤال والاختيارات على الصفحة اليمين. */
export const BookActivity: React.FC<BookActivityProps> = ({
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
  const [overlayReady, setOverlayReady] = useState(false);

  const timers = useRef<number[]>([]);
  const completedRef = useRef(false);
  const resultRef = useRef({ firstTry: false, hints: 0 });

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
    audioManager.stopSpeech();
    setIsSpeaking(true);
    if (activity.soundCue) audioManager.playSynthesizedSound(activity.soundCue as never);
    const fullText = `${activity.instructionText} .. ${activity.spokenAudioText}`;
    const id = activity.id;
    const t = window.setTimeout(
      () => audioManager.speakArabic(fullText, () => { if (id === activity.id) setIsSpeaking(false); }),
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

    // نستنى انتهاء حركة تقليب الصفحة (900ms) قبل بدء السؤال الصوتي
    const t = window.setTimeout(playAudio, 1000);
    return () => {
      window.clearTimeout(t);
      clearTimers();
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
        confetti({ particleCount: 70, spread: 75, origin: { y: 0.65 }, colors: [theme.primary, theme.accent, '#FFC93C', '#2EC4B6', '#FF6B6B'] });
      } catch { /* ignore */ }
      const msg = adaptiveEngine.getEncouragingMessage(true);
      if (option.label) audioManager.speakArabic(option.label, () => audioManager.speakArabic(msg));
      else audioManager.speakArabic(msg);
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

  // ---------- تقسيم الاختيارات ----------
  const count = options.length;
  const isPair = count === 2 && !!activity.pair;
  const hasWord = !!activity.wordImage;
  const showSpeaker = !hasWord && !isPair && count === 3;

  // بطاقات التسلسل: عمودين وارتفاع أكبر عشان الصور تبان كبيرة
  const isSeq = options.some((o) => !!o.visual && o.visual.includes('➜'));
  const gridH = isSeq ? 440 : GRID_H;
  const cols = isSeq ? (count <= 3 ? 1 : 2) : count === 2 ? 2 : count === 4 ? 2 : 3;
  const rows = Math.ceil(count / cols);
  const cardW = Math.floor((GRID_W - GAP * (cols - 1)) / cols);
  const cardH = Math.min(rows === 1 ? 300 : 999, Math.floor((gridH - GAP * (rows - 1)) / rows));

  const cssVars = { '--book-primary': theme.primary, '--book-accent': theme.accent } as React.CSSProperties;

  // ---------- الصفحة الشمال: صورة العالم + المطلوب ----------
  const left = (
    <div style={{ ...cssVars, height: '100%' }}>
      <div className="book-art" style={{ backgroundImage: `url('${getWorldArtwork(world.id)}')` }}>
        <span className="book-art-tag">{world.arabicName}</span>
        <AnimalFrames animal={WORLD_ANIMAL[world.id] || 'bfly'} size={120} excited={phase === 'success'} />
        <div className="book-art-omar-wrap">
          <OmarFrames mood={phase === 'success' ? 'happy' : isSpeaking ? 'talk' : 'think'} height={280} />
        </div>
      </div>

      <div className="book-left-bottom">
        {isPair && activity.pair ? (
          activity.pair.map((word, i) => <div key={`${word}-${i}`} className="book-chip">{word}</div>)
        ) : hasWord && activity.wordImage ? (
          <div className="book-word-card">
            <div className="img"><img key={activity.wordImage} src={activity.wordImage} alt={activity.targetWord || 'صورة'} /></div>
            {activity.targetWord && (
              <div className="txt">
                <WordWithBlank word={activity.targetWord} index={activity.missingCharIndex} revealed={phase === 'success'} />
              </div>
            )}
          </div>
        ) : showSpeaker ? (
          <button className={`book-speaker${isSpeaking ? ' playing' : ''}`} onClick={handleReplay} aria-label="اضغط لتسمع">
            <Volume2 size={72} color="#fff" />
          </button>
        ) : (
          <button className="book-btn3d" style={{ background: theme.accent, boxShadow: '0 6px 0 rgba(0,0,0,.18)', fontSize: 22, padding: '16px 28px' }} onClick={handleReplay}>
            <Volume2 size={40} />
          </button>
        )}
      </div>
    </div>
  );

  // ---------- الصفحة اليمين: السؤال + الاختيارات ----------
  const right = (
    <div style={{ ...cssVars, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="book-tag">المستوى {ar(level)} من {ar(totalLevels)}</span>
        <div className="book-dots">
          {Array.from({ length: totalLevels }).map((_, i) => (
            <span key={i} className="book-dot" style={{ background: i < level ? theme.primary : '#E2E8D6' }} />
          ))}
        </div>
      </div>

      <h1 className="book-prompt" onClick={handleReplay} title="اضغط للاستماع للسؤال">
        <span>{activity.instructionText}</span>
        <Volume2 size={28} className={isSpeaking ? 'animate-bounce' : ''} />
      </h1>

      <div>{showHint && <span className="book-guide hint">
        {showHint ? (<><Lightbulb size={20} color="#F59E0B" /><span>تلميح: {activity.hint}</span></>) : null}
      </span>}</div>

      {isPair ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
          {options.map((option, i) => (
            <button
              key={option.id}
              className="book-pair-btn"
              style={{ background: i === 0 ? theme.primary : theme.accent, boxShadow: `0 10px 0 ${i === 0 ? 'rgba(0,0,0,.2)' : '#C79D2F'}`, outline: selectedId === option.id ? '5px solid #1E3A5F' : 'none' }}
              onClick={() => handleSelect(option)}
            >
              <img
                className="book-pair-img"
                src={option.label.includes('مختلف') ? ASSETS.ui.wrongCross : ASSETS.ui.checkCorrect}
                alt=""
                style={{ height: 130, width: 130, objectFit: 'contain', animationDelay: `${i * 0.4}s` }}
              />
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="book-grid" style={{ gridTemplateColumns: `repeat(${cols}, ${cardW}px)`, gridAutoRows: `${cardH}px`, gap: GAP, height: gridH }}>
          {options.map((option, idx) => {
            const isSelected = selectedId === option.id;
            const showOk = isSelected && option.isCorrect;
            const showBad = isSelected && !option.isCorrect;
            return (
              <button
                key={option.id}
                className={`book-card${showOk ? ' ok' : ''}${showBad ? ' bad' : ''}`}
                style={{ width: cardW, height: cardH, '--i': idx } as React.CSSProperties}
                onClick={() => handleSelect(option)}
              >
                <OptionFace option={option} w={cardW} h={cardH} />
                {showOk && <span className="book-card-badge ok"><Check size={24} /></span>}
                {showBad && <span className="book-card-badge bad"><X size={24} /></span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="book-right-footer">
        <button className="book-btn3d" style={{ background: '#E4F7FF', boxShadow: '0 6px 0 #B9E9FA' }} onClick={handleReplay}>
          <Volume2 size={26} />
        </button>
        {!isPair && (
          <button
            className="book-btn3d"
            style={{ background: showHint ? '#E4E8ED' : theme.accent, boxShadow: showHint ? '0 6px 0 #C8CFD6' : '0 6px 0 #C79D2F', color: showHint ? '#626879' : '#2B2D42' }}
            onClick={handleHint}
            disabled={showHint}
          >
            <Lightbulb size={26} />
          </button>
        )}
      </div>
    </div>
  );

  // ---------- نافذة النجاح / المحاولة ----------
  useEffect(() => {
    if (phase === 'idle') { setOverlayReady(false); return; }
    const t = window.setTimeout(() => setOverlayReady(true), phase === 'success' ? 1000 : 750);
    return () => window.clearTimeout(t);
  }, [phase]);

  const overlay =
    phase !== 'idle' && overlayReady ? (
      <div className="book-scrim">
        <div className="book-feedback">
          {phase === 'success' ? (
            <div className="book-feedback-omar"><OmarFrames mood="happy" height={190} /></div>
          ) : (
            <div className="book-feedback-omar"><OmarFrames mood="idle" height={190} /></div>
          )}
          <h2 style={{ color: phase === 'success' ? '#527B13' : '#147F75' }}>
            {phase === 'success' ? '⭐ أحسنت! ⭐' : '🔄'}
          </h2>
          <button
            className="book-btn3d"
            style={{ background: phase === 'success' ? theme.primary : '#5AB8FF', color: '#fff', boxShadow: '0 8px 0 rgba(0,0,0,.2)', fontSize: 22, padding: '14px 32px' }}
            onClick={phase === 'success' ? handleSuccessContinue : handleRetryContinue}
          >
            {phase === 'success' ? <Check size={30} /> : <Volume2 size={30} />}
          </button>
        </div>
      </div>
    ) : null;

  return (
    <div data-difficulty={difficulty}>
      <BookShell
        worldId={world.id}
        flipKey={activity.id}
        canFlipNext={phase === 'success'}
        onFlipNext={handleSuccessContinue}
        left={left}
        right={right}
        overlay={overlay}
        onFlip={() => audioManager.playSynthesizedSound('click')}
        topBar={
          <BookTopBar
            title={world.arabicName}
            subtitle={`المستوى ${ar(level)} من ${ar(totalLevels)}`}
            stars={stars}
            isMuted={isMuted}
            onToggleSound={onToggleSound}
            onHome={handleHome}
          />
        }
      />
    </div>
  );
};