/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, ArrowLeft, Sparkles } from 'lucide-react';
import { SceneDef } from '../types/game';
import { audioManager } from '../services/audioManager';

interface VideoPlayerProps {
  scene: SceneDef;
  onVideoEnded: () => void;
  onSkip?: () => void;
  onBackToMap?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  scene,
  onVideoEnded,
  onSkip,
  onBackToMap,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVoiceMuted, setIsVoiceMuted] = useState(audioManager.getMuted());
  const [progress, setProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [needsUserGesture, setNeedsUserGesture] = useState(false);

  // دالة مخصصة للنطق تضمن جاهزية ResponsiveVoice وتجاوز أخطاء التحميل
  const triggerNarration = useCallback(async (text: string) => {
    if (!text || audioManager.getMuted()) return;

    await audioManager.unlockAudio();

    // كتم الفيديو لضمان عمل الـ autoPlay دائماً بدون حظر المتصفح
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.volume = 0;
      videoRef.current.currentTime = 0;
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
          setNeedsUserGesture(true);
        });
    }

    // تشغيل السرد الصوتي مع مهلة مناسبة
    let isCancelled = false;
    const timer = setTimeout(() => {
      if (!isCancelled) {
        audioManager.speakArabic(text);
      }
    }, 450);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
      audioManager.stopSpeech();
    };
  }, []); // الدالة الآن نظيفة ولا تحتوي على تكرار

  // تشغيل يدوي صريح لكسر قيود الصوت والفيديو
  const handleUserStart = async () => {
    await audioManager.unlockAudio();
    setNeedsUserGesture(false);

    if (videoRef.current) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }

    if (scene.narration) {
      audioManager.stopSpeech();
      triggerNarration(scene.narration);
    }
  };

  const togglePlay = async () => {
    if (!videoRef.current) return;
    await audioManager.unlockAudio();

    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
      if (scene.narration) {
        triggerNarration(scene.narration);
      }
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      audioManager.stopSpeech();
    }
  };

  const handleReplay = async () => {
    if (!videoRef.current) return;
    await audioManager.unlockAudio();

    videoRef.current.currentTime = 0;
    videoRef.current.play();
    setIsPlaying(true);

    if (scene.narration) {
      audioManager.stopSpeech();
      triggerNarration(scene.narration);
    }
  };

  const toggleVoiceMute = async () => {
    await audioManager.unlockAudio();
    const nextMuted = !isVoiceMuted;
    setIsVoiceMuted(nextMuted);
    audioManager.setMuted(nextMuted);

    if (!nextMuted && scene.narration) {
      triggerNarration(scene.narration);
    } else if (nextMuted) {
      audioManager.stopSpeech();
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const duration = videoRef.current.duration || 1;
    setProgress((current / duration) * 100);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(100);
    audioManager.playSynthesizedSound('sparkle');
    setTimeout(() => {
      onVideoEnded();
    }, 600);
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col items-center justify-center p-3 md:p-6 select-none">
      {/* Top Bar Navigation */}
      <div className="w-full max-w-5xl flex items-center justify-between mb-3 z-20 mr-12 md:mr-16">
        {onBackToMap ? (
          <button
            onClick={() => {
              audioManager.stopSpeech();
              onBackToMap();
            }}
            className="flex items-center gap-2 bg-white/95 hover:bg-white text-[#1E3A5F] px-4 py-2.5 rounded-2xl shadow-[0_4px_0_#DCE9F2] border-2 border-white text-sm md:text-base font-black transition-transform active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#38B6E3]" />
            <span>خَرِيطَةُ الْعَوَالِم</span>
          </button>
        ) : (
          <div />
        )}

        <div className="bg-white/95 backdrop-blur-md px-6 py-2 rounded-2xl shadow-[0_4px_0_#DCE9F2] border-2 border-[#B9E9FA] text-center">
          <span className="text-[#38B6E3] font-black text-xs md:text-sm tracking-wider block">
            مَشْهَدٌ سِينِمَائِيّ
          </span>
          <h2 className="text-[#1E3A5F] font-black text-base md:text-xl">
            {scene.title}
          </h2>
        </div>

        {onSkip && (
          <button
            onClick={() => {
              audioManager.stopSpeech();
              onSkip();
            }}
            className="flex items-center gap-2 bg-[#38B6E3] hover:bg-[#2AA0CB] text-white px-5 py-2.5 rounded-2xl shadow-[0_5px_0_#1E8BB5] text-sm md:text-base font-black transition-all active:translate-y-[4px] active:shadow-none cursor-pointer"
          >
            <span>تَخَطِّي إِلَى التَّحَدِّي</span>
            <Sparkles className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Cinematic Video Container */}
      <div className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-white/90 flex items-center justify-center group">
        {!videoError ? (
          <video
            ref={videoRef}
            src={scene.video}
            poster={scene.bgFallback}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
            onError={() => setVideoError(true)}
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={scene.bgFallback}
            alt={scene.title}
            className="w-full h-full object-cover"
          />
        )}

        {/* Narrator Active Badge */}
        <div
          onClick={toggleVoiceMute}
          className="absolute top-4 left-4 z-20 flex items-center gap-2.5 bg-[#1E3A5F]/90 backdrop-blur-md text-white px-4 py-2 rounded-2xl border border-white/30 shadow-lg cursor-pointer hover:bg-[#1E3A5F] transition-all"
          title={isVoiceMuted ? 'تشغيل صوت عمر' : 'كتم صوت عمر'}
        >
          {isVoiceMuted ? (
            <VolumeX className="w-5 h-5 text-rose-400" />
          ) : (
            <Volume2 className="w-5 h-5 text-[#6EE7B7] animate-pulse" />
          )}
          <span className="text-xs md:text-sm font-black text-[#E8F8FF]">
            {isVoiceMuted ? 'صَوْتُ عُمَرَ مَكْتُوم (اضْغَطْ لِلتَّشْغِيل)' : 'عُمَرُ يَرْوِي الْقِصَّةَ بِصَوْتِه..'}
          </span>
        </div>

        {/* Big Friendly Play Overlay */}
        {(!isPlaying || needsUserGesture) && (
          <div
            onClick={handleUserStart}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center cursor-pointer z-30 transition-opacity gap-3"
          >
            <button
              className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-tr from-[#38B6E3] to-[#54CD9E] text-white rounded-full flex items-center justify-center shadow-[0_8px_25px_rgba(0,0,0,0.4)] transform hover:scale-110 active:scale-95 transition-all border-4 border-white cursor-pointer"
              aria-label="تشغيل المشهد والصوت"
            >
              <Play className="w-10 h-10 md:w-12 md:h-12 translate-x-1 fill-white" />
            </button>
            <span className="bg-white/95 text-[#1E3A5F] px-4 py-1.5 rounded-full font-black text-sm md:text-base shadow-md">
              اضْغَطْ لِبَدْءِ الْمَشْهَدِ وَالاسْتِمَاعِ لِعُمَر
            </span>
          </div>
        )}

        {/* Subtitle Bar */}
        {scene.subtitleAr && (
          <div className="absolute bottom-16 inset-x-4 md:inset-x-12 z-10 text-center pointer-events-none">
            <span
              className="inline-block bg-[#1E3A5F]/90 text-[#F4FDFF] font-black text-sm md:text-xl px-6 py-2.5 rounded-2xl shadow-xl border border-white/30 backdrop-blur-md"
              style={{
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.4)',
              }}
            >
              {scene.subtitleAr}
            </span>
          </div>
        )}

        {/* Video Controls Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 md:p-4 flex flex-col gap-2 z-20">
          <div className="w-full h-2.5 bg-white/30 rounded-full overflow-hidden cursor-pointer">
            <div
              className="h-full bg-gradient-to-r from-[#38B6E3] to-[#54CD9E] rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-white">
            <div className="flex items-center gap-2 md:gap-3">
              <button
                onClick={togglePlay}
                className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
                aria-label={isPlaying ? 'إيقاف' : 'تشغيل'}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 translate-x-0.5" />}
              </button>

              <button
                onClick={handleReplay}
                className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
                title="إعادة المشهد"
                aria-label="إعادة المشهد"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <button
                onClick={async () => {
                  await audioManager.unlockAudio();
                  audioManager.playSynthesizedSound('sparkle');
                  if (scene.narration) {
                    audioManager.stopSpeech();
                    triggerNarration(scene.narration);
                  }
                }}
                className="flex items-center gap-1.5 bg-[#38B6E3] hover:bg-[#2AA0CB] text-white px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-black shadow-sm transition-transform active:scale-95 cursor-pointer"
                title="إعادة استماع الشرح الصوتي لعمر"
              >
                <Volume2 className="w-4 h-4" />
                <span>إِعَادَةُ الشَّرْحِ الصَّوْتِيّ</span>
              </button>
            </div>

            <button
              onClick={() => {
                audioManager.stopSpeech();
                onVideoEnded();
              }}
              className="flex items-center gap-2 bg-[#54CD9E] hover:bg-[#43B88A] text-[#1E3A5F] px-4 py-2 rounded-xl text-sm md:text-base font-black shadow-[0_3px_0_#2B8A64] transition-all active:translate-y-[2px] active:shadow-none cursor-pointer"
            >
              <span>مُتَابَعَةُ التَّحَدِّي</span>
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};