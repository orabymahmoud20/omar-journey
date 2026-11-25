/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { WorldDef } from '../types/game';
import { ASSETS } from '../services/assetManager';
import { audioManager } from '../services/audioManager';
import { StarIcon, PrimaryButton, Confetti, DecorativeStar } from './GameUI';
import confetti from 'canvas-confetti';

interface CelebrationModalProps {
  world: WorldDef;
  isGameFinale?: boolean;
  onContinue: () => void;
  onOpenMap: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  world,
  isGameFinale = false,
  onContinue,
  onOpenMap,
}) => {
  useEffect(() => {
    audioManager.playSynthesizedSound('fanfare');

    const count = 200;
    const accent = world.theme?.accent || world.colorScheme?.primary || '#2ec4b6';
    const defaults = {
      origin: { y: 0.6 },
      colors: [accent, '#FFC93C', '#2EC4B6', '#FF6B6B', '#48CAE4'],
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });

    audioManager.speakArabic(world.celebrationNarration);
  }, [world]);

  const accentColor = world.theme?.accent || world.colorScheme?.primary || '#2ec4b6';
  const shadeColor = world.theme?.shade || '#208b82';
  const onAccentColor = world.theme?.onAccent || '#ffffff';

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div
        className="w-full max-w-lg bg-white rounded-[40px] p-6 md:p-8 shadow-2xl border-4 border-white flex flex-col items-center text-center relative overflow-hidden"
        style={{ boxShadow: '0 20px 50px rgba(43,45,66,0.22)' }}
      >
        {/* Decorative Stars */}
        <DecorativeStar size={36} color="#ffc93c" style={{ left: 24, top: 24 }} rotate={-10} />
        <DecorativeStar size={32} color="#2ec4b6" style={{ right: 28, top: 32 }} rotate={14} />

        {/* Trophy / Treasure Illustration Header */}
        <div
          className="w-28 h-28 rounded-3xl flex items-center justify-center mb-3 shadow-inner"
          style={{ backgroundColor: `${accentColor}1A` }}
        >
          <img
            src={isGameFinale ? ASSETS.common.treasure : ASSETS.common.trophy}
            alt=""
            className="w-22 h-22 object-contain drop-shadow-md transform hover:scale-110 transition-transform duration-300"
          />
        </div>

        {/* Omar Cheering Hero */}
        <img
          src={ASSETS.common.omar}
          alt="عمر يحتفل"
          className="w-24 h-32 object-contain my-1 animate-float drop-shadow-xl"
        />

        {/* Badge */}
        <span
          className="text-xs md:text-sm font-black uppercase tracking-wider block mb-1 px-3 py-1 rounded-full"
          style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
        >
          {isGameFinale ? 'إنجاز المغامرة الكاملة!' : 'إتمام مستويات العالم بنجاح!'}
        </span>

        {/* Title */}
        <h2 className="text-2xl md:text-3xl font-black text-[#1E3A5F] mb-1">
          {isGameFinale
            ? 'مبارك يا بطل! أنهيت رحلة عمر!'
            : `رائع! أكملت ${world.shortName || world.arabicName}`}
        </h2>

        {/* 3 Stars for the 3 levels */}
        <div className="flex items-center justify-center gap-3 my-2">
          {[0, 1, 2].map((s) => (
            <StarIcon key={s} size={44} color="#ffc93c" strokeWidth={2.4} />
          ))}
        </div>

        {/* Narration text */}
        <p className="text-sm md:text-base text-[#4A6B82] leading-relaxed mb-6 px-3">
          {world.celebrationNarration}
        </p>

        {/* Action Buttons */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => {
              audioManager.playSynthesizedSound('sparkle');
              onContinue();
            }}
            className="w-full sm:w-auto flex-1 py-3.5 px-6 rounded-2xl text-white font-black text-lg transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-button-3d"
            style={{
              backgroundColor: accentColor,
              boxShadow: `0 6px 0 ${shadeColor}`,
              color: onAccentColor,
            }}
          >
            <span>{isGameFinale ? 'مشاهدة مشهد النهاية  ◀' : 'العالم التالي  ←'}</span>
          </button>

          <button
            onClick={() => {
              audioManager.playSynthesizedSound('click');
              onOpenMap();
            }}
            className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-50 text-[#1E3A5F] border-2 border-[#B9E9FA] font-black text-base shadow-[0_5px_0_#C5E8F5] transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>خريطة العوالم</span>
          </button>
        </div>
      </div>
    </div>
  );
};
