/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Play, Map, BarChart3, Sparkles, Star, BookOpen } from 'lucide-react';
import { ASSETS } from '../services/assetManager';
import { DecorativeStar } from './GameUI';
import { audioManager } from '../services/audioManager';

interface TitleScreenProps {
  hasExistingProgress: boolean;
  stars: number;
   isMuted: boolean;
  completedCount: number;
  onStartAdventure: () => void;
  onOpenMap: () => void;
  onOpenReport: () => void;
}
export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasExistingProgress,
  stars,
  completedCount,
  isMuted,
  onStartAdventure,
  onOpenMap,
  onOpenReport,
}) => {

  // إضافة التعليق الصوتي الترحيبي عند ظهور شاشة البداية
  useEffect(() => {
    const timer = setTimeout(() => {
      // قراءة العنوان والترحيب
      audioManager.speakArabic('أَهْلًا بِكَ فِي رِحْلَةِ عُمَر! هَيَّا بِنَا نَبْدَأُ الْمُغَامَرَة');
    }, 600);

    return () => {
      clearTimeout(timer);
      audioManager.stopSpeech();
    };
  }, []);

  const handleStart = async () => {
    await audioManager.unlockAudio();
    audioManager.playSynthesizedSound('sparkle');
    audioManager.stopSpeech();
    onStartAdventure();
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col items-center justify-between p-4 md:p-8 select-none overflow-hidden">
      {/* Forest background */}
      <img
        src={ASSETS.common.titleForest}
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30 pointer-events-none" />

      {/* Top Header Controls */}
      <header className="w-full max-w-6xl flex items-center justify-between z-10 mr-12 md:mr-16 pl-2">
        <div className="flex items-center gap-3 bg-white/95 backdrop-blur-md px-5 py-2.5 rounded-3xl shadow-[0_6px_0_#DCE9F2] border-2 border-white">
          <Star className="w-6 h-6 fill-[#FFCB72] text-[#FFCB72] drop-shadow-[0_2px_0_#DDA032]" />
          <span
            className="text-[#1E3A5F] font-black text-lg md:text-xl tabular-nums tracking-wide"
            style={{
              textShadow: '0 2px 0 #FFFFFF, 0 3px 2px rgba(30, 58, 95, 0.25)',
            }}
          >
            {stars} نُجُوم
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={async () => {
              await audioManager.unlockAudio();
              audioManager.playSynthesizedSound('click');
              audioManager.speakArabic('تَقْرِيرُ الْإِنْجَاز'); // إضافة نطق للزر
              onOpenReport();
            }}
            className="flex items-center gap-2 bg-white/95 hover:bg-white text-[#1E3A5F] px-5 py-2.5 rounded-3xl shadow-[0_5px_0_#D3E4EE] active:shadow-none active:translate-y-[5px] border-2 border-white font-black text-sm md:text-base transition-all cursor-pointer"
          >
            <BarChart3 className="w-5 h-5 text-[#38B6E3]" />
            <span
              style={{
                textShadow: '0 1px 0 #FFFFFF, 0 2px 2px rgba(30, 58, 95, 0.2)',
              }}
            >
              تقرير الإنجاز
            </span>
          </button>
        </div>
      </header>

      {/* Center: Omar + title + start button */}
      <main className="w-full max-w-5xl flex-1 flex flex-col md:flex-row-reverse items-center justify-center gap-4 md:gap-10 text-center z-10 my-4 md:my-6">
        {/* Omar */}
        <div className="relative h-64 sm:h-80 md:h-[26rem] lg:h-[30rem] flex items-end justify-center">
          <img
            src={ASSETS.common.titleOmar}
            alt="عمر بطل المغامرة"
            className="h-full w-auto object-contain filter drop-shadow-[0_20px_25px_rgba(0,0,0,0.4)] animate-float"
          />
        </div>

        <div className="flex flex-col items-center">
          {/* Game name */}
          <h1
            className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black text-[#F4FDFF] mb-2 tracking-normal font-heading leading-tight"
            style={{
              textShadow: `
                0 1px 0 #D4F4FF,
                0 3px 0 #A9E7FD,
                0 5px 0 #68CEF5,
                0 7px 0 #32B3E6,
                0 9px 0 #188CBF,
                0 11px 0 #0E658E,
                0 14px 18px rgba(0, 0, 0, 0.45)
              `,
            }}
          >
            رِحْلَةُ عُمَر
          </h1>

          {/* Start button: the animated clip. The webm has a transparent background. */}
          <button
            onClick={handleStart}
            aria-label={hasExistingProgress ? 'مُتَابَعَةُ الرِّحْلَة' : 'ابْدَأ'}
            className="relative w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 bg-transparent border-0 p-0 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
          >
            <video
              src={ASSETS.common.startBtn}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain pointer-events-none"
            />
          </button>

          <button
            onClick={async () => {
              await audioManager.unlockAudio();
              audioManager.playSynthesizedSound('click');
              audioManager.stopSpeech();
              audioManager.startBGM();
              onOpenMap();
            }}
            className="mt-2 py-3 px-7 rounded-3xl bg-white hover:bg-slate-50 text-[#1E3A5F] border-2 border-[#B9E9FA] font-black text-lg shadow-[0_6px_0_#C5E8F5] active:shadow-[0_2px_0_#C5E8F5] active:translate-y-[4px] transition-all cursor-pointer"
          >
            خَرِيطَةُ الْعَوَالِم
          </button>
        </div>
      </main>

        {/* Quick Progress Badge */}
        {hasExistingProgress && (
          <div className="z-10 mt-2 flex items-center gap-2.5 bg-white/80 backdrop-blur-sm px-5 py-2 rounded-2xl border border-white/80 shadow-[0_4px_0_#DCE9F2]">
            <BookOpen className="w-5 h-5 text-[#54CD9E]" />
            <span
              className="text-sm md:text-base font-black text-[#2D5A7B]"
              style={{
                textShadow: '0 1px 0 #FFFFFF, 0 2px 1px rgba(45, 90, 123, 0.15)',
              }}
            >
              تَمَّ إِنْجَازُ {completedCount} مِنْ أَصْلِ 15 مُسْتَوَى تَعْلِيمِيّاً
            </span>
          </div>
        )}

      {/* Footer Info */}
      <footer className="w-full max-w-5xl flex items-center justify-center text-center z-10 pt-3">
        <p
          className="text-xs sm:text-sm text-white font-extrabold"
          style={{
            textShadow: '0 2px 4px rgba(0,0,0,0.7)',
          }}
        >
          رِحْلَةُ عُمَرَ التَّعْلِيمِيَّةُ · مُصَمَّمَةٌ بِعِنَايَةٍ لِتَنْمِيَةِ الْوَعْيِ الصَّوْتِيِّ وَالذَّاكِرَةِ السَّمْعِيَّةِ لَدَى الْأَطْفَال
        </p>
      </footer>
    </div>
  );
};