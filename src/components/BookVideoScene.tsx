/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, Sparkles } from 'lucide-react';
import { SceneDef } from '../types/game';
import { audioManager } from '../services/audioManager';
import { BookShell, BookTopBar } from './BookShell';
import { OmarFrames } from './OmarFrames';
import { AnimalFrames, WORLD_ANIMAL } from './AnimalFrames';

interface BookVideoSceneProps {
  scene: SceneDef;
  onVideoEnded: () => void;
  onSkip?: () => void;
  onBackToMap?: () => void;
  stars?: number;
  onToggleSound?: () => void;
}

/** الفيديو على الصفحة الشمال، والعنوان + النص المكتوب (بيظهر كلمة كلمة مع النطق) على الصفحة اليمين. */
export const BookVideoScene: React.FC<BookVideoSceneProps> = ({
  scene,
  onVideoEnded,
  onSkip,
  onBackToMap,
  stars,
  onToggleSound,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const timers = useRef<number[]>([]);
  // رقم تشغيل السرد: أي نداء قديم (بسبب stopSpeech) بيتجاهل
  const narrationRun = useRef(0);
  // هل في سرد صوتي شغال لسه ماخلصش؟ (لو لأ، الفيديو هو اللي بيقلب)
  const narrationPending = useRef(false);
  const videoDone = useRef(false);
  const advanced = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const [muted, setMuted] = useState(audioManager.getMuted());

  const words = useMemo(() => (scene.narration || '').split(/\s+/).filter(Boolean), [scene.narration]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const stopNarration = () => {
    narrationRun.current += 1;
    narrationPending.current = false;
    audioManager.stopSpeech();
  };

  // التقليب التلقائي: بيحصل مرة واحدة لما الصوت يخلص (مش الفيديو)
  const autoAdvance = useCallback(() => {
    if (advanced.current) return;
    advanced.current = true;
    audioManager.playSynthesizedSound('sparkle');
    timers.current.push(window.setTimeout(onVideoEnded, 600));
  }, [onVideoEnded]);

  // السرد الصوتي + ظهور الكلمات تدريجياً مع النطق
  const startNarration = useCallback(async () => {
    clearTimers();
    stopNarration();
    const run = narrationRun.current;
    setRevealed(0);
    if (!scene.narration || words.length === 0) return;

    if (audioManager.getMuted()) {
      setRevealed(words.length);
      // مفيش صوت: لو الفيديو خلص بالفعل نقلب
      if (videoDone.current) autoAdvance();
      return;
    }
    narrationPending.current = true;
    await audioManager.unlockAudio();
    if (run !== narrationRun.current) return;

    const total = Math.max(2500, scene.narration.length * 62); // تقدير زمن النطق
    const step = total / words.length;
    const t = window.setTimeout(() => {
      let i = 0;
      const tick = () => {
        i += 1;
        setRevealed(i);
        if (i < words.length) timers.current.push(window.setTimeout(tick, step));
      };
      timers.current.push(window.setTimeout(tick, step * 0.3));
      if (run !== narrationRun.current) return;
      audioManager.speakArabic(scene.narration as string, () => {
        if (run !== narrationRun.current) return; // اتلغى أو اتعاد
        narrationPending.current = false;
        setRevealed(words.length);
        autoAdvance(); // الصوت خلص -> اقلب الصفحة
      });
    }, 450);
    timers.current.push(t);
  }, [scene.id, scene.narration, words.length]);

  const startVideo = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true; // صوت الفيديو مكتوم، والسرد من audioManager
    videoDone.current = false;
    v.currentTime = 0;
    v.play()
      .then(() => {
        setIsPlaying(true);
        setNeedsGesture(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setNeedsGesture(true);
      });
  }, []);

  useEffect(() => {
    advanced.current = false;
    videoDone.current = false;
    setProgress(0);
    setVideoError(false);
    setIsPlaying(false);
    setNeedsGesture(false);
    startVideo();
    startNarration();
    return () => {
      clearTimers();
      stopNarration();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id]);

  const handleUserStart = async () => {
    await audioManager.unlockAudio();
    advanced.current = false;
    startVideo();
    startNarration();
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = async () => {
    await audioManager.unlockAudio();
    advanced.current = false;
    startVideo();
    startNarration();
  };

  const handleToggleSound = () => {
    const next = !muted;
    setMuted(next);
    audioManager.setMuted(next);
    onToggleSound?.();
    if (next) {
      stopNarration();
      setRevealed(words.length);
    } else {
      startNarration();
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(100);
    videoDone.current = true;
    // الفيديو خلص: نقلب بس لو مفيش سرد صوتي شغال، غير كده نستنى الصوت يخلص
    if (!narrationPending.current) autoAdvance();
  };

  const left = (
    <div className="book-video-page">
      <div className="book-video-frame">
        {!videoError ? (
          <video
            ref={videoRef}
            src={scene.video}
            poster={scene.bgFallback}
            muted
            playsInline
            onTimeUpdate={() => {
              const v = videoRef.current;
              if (v) setProgress((v.currentTime / (v.duration || 1)) * 100);
            }}
            onEnded={handleEnded}
            onError={() => setVideoError(true)}
          />
        ) : (
          <img src={scene.bgFallback} alt={scene.title} />
        )}

        {(!isPlaying || needsGesture) && !videoError && (
          <button className="book-video-play" onClick={handleUserStart} aria-label="تشغيل المشهد">
            <span className="circle"><Play size={40} fill="#fff" /></span>
            <span className="txt">اضْغَطْ لِبَدْءِ الْمَشْهَدِ</span>
          </button>
        )}
      </div>
      <div className="book-progress"><div style={{ width: `${progress}%` }} /></div>
    </div>
  );

  const right = (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div><span className="book-tag">مَشْهَدٌ {scene.order}</span></div>
      <h2 className="book-title">{scene.title}</h2>

      <div className="book-scene-picture" style={{ backgroundImage: `url('${scene.bgFallback}')` }}>
        <AnimalFrames animal={WORLD_ANIMAL[scene.worldId] || 'bfly'} size={110} />
        <OmarFrames mood={revealed > 0 && revealed < words.length ? 'talk' : revealed >= words.length && words.length > 0 ? 'happy' : 'wave'} height={230} />
        {revealed > 0 && revealed < words.length && (
          <div className="book-sound-wave"><i /><i /><i /><i /></div>
        )}
      </div>

      <div className="book-right-footer">
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="book-btn3d" style={{ background: '#E4F7FF', boxShadow: '0 5px 0 #B9E9FA' }} onClick={togglePlay} title="تشغيل / إيقاف">
            {isPlaying ? <Pause size={22} /> : <Play size={22} />}
          </button>
          <button className="book-btn3d" style={{ background: '#E4F7FF', boxShadow: '0 5px 0 #B9E9FA' }} onClick={handleReplay} title="إعادة المشهد">
            <RotateCcw size={22} />
          </button>
          <button className="book-btn3d" style={{ background: '#38B6E3', color: '#fff', boxShadow: '0 5px 0 #1E8BB5' }} onClick={startNarration} title="إعادة الشرح الصوتي">
            <Volume2 size={22} /><span>اسمع</span>
          </button>
        </div>
        <button
          className="book-btn3d"
          style={{ background: '#54CD9E', boxShadow: '0 5px 0 #2B8A64' }}
          onClick={() => {
            advanced.current = true;
            stopNarration();
            (onSkip ?? onVideoEnded)();
          }}
        >
          <span>مُتَابَعَةُ التَّحَدِّي</span>
          <Sparkles size={20} />
        </button>
      </div>
    </div>
  );

  return (
    <BookShell
      worldId={scene.worldId}
      flipKey={scene.id}
      canFlipNext
      onFlipNext={() => {
        advanced.current = true;
        stopNarration();
        (onSkip ?? onVideoEnded)();
      }}
      left={left}
      right={right}
      onFlip={() => audioManager.playSynthesizedSound('click')}
      topBar={
        <BookTopBar
          title="مَشْهَدٌ سِينِمَائِيّ"
          stars={stars}
          isMuted={muted}
          onToggleSound={handleToggleSound}
          onHome={
            onBackToMap
              ? () => {
                  advanced.current = true;
                  stopNarration();
                  onBackToMap();
                }
              : undefined
          }
        />
      }
    />
  );
};