/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Lock, CheckCircle2, Play, Star, BookOpen, BarChart3, Home } from 'lucide-react';
import { WorldDef, WorldId } from '../types/game';
import { WORLDS_DATA } from '../data/worldsData';
import { ASSETS } from '../services/assetManager';
import { audioManager } from '../services/audioManager';

interface JourneyMapProps {
  unlockedWorldMax: WorldId;
  completedActivities: string[];
  completedWorlds: WorldId[];
  stars: number;
  onSelectWorld: (worldId: WorldId) => void;
  onOpenReport: () => void;
  onBackToHome: () => void;
}

export const JourneyMap: React.FC<JourneyMapProps> = ({
  unlockedWorldMax,
  completedActivities,
  completedWorlds,
  stars,
  onSelectWorld,
  onOpenReport,
  onBackToHome,
}) => {
  const handleWorldClick = (world: WorldDef) => {
    if (world.id <= unlockedWorldMax) {
      audioManager.playSynthesizedSound('sparkle');
      onSelectWorld(world.id);
    } else {
      audioManager.playSynthesizedSound('wrong');
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center p-4 md:p-8 select-none">
      {/* Header Bar */}
      <header className="w-full max-w-5xl flex items-center justify-between bg-white/85 backdrop-blur-md px-6 py-3.5 rounded-3xl shadow-playful border-2 border-white mb-6 mr-12 md:mr-16">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              audioManager.playSynthesizedSound('click');
              onBackToHome();
            }}
            className="w-11 h-11 rounded-2xl bg-[#E4F7FF] hover:bg-[#B9E9FA] border border-[#B9E9FA] flex items-center justify-center text-[#1E3A5F] transition-all active:scale-90 cursor-pointer shadow-sm"
            title="الصفحة الرئيسية"
          >
            <Home className="w-5 h-5 text-[#45BDE5]" />
          </button>

          <div>
            <span className="text-xs font-black text-[#45BDE5] uppercase tracking-wider block">
              خريطة المغامرة
            </span>
            <h1 className="text-xl md:text-2xl font-black text-[#1E3A5F]">
              عوالم رحلة عمر الخمسة
            </h1>
          </div>
        </div>

        {/* Stars count and Report Button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#FFF0C7] border border-[#FFCB72] px-4 py-2 rounded-2xl shadow-sm">
            <Star className="w-5 h-5 fill-[#FFCB72] text-[#FFCB72]" />
            <span className="text-[#B37B00] font-black text-lg tabular-nums">
              {stars}
            </span>
          </div>

          <button
            onClick={() => {
              audioManager.playSynthesizedSound('click');
              onOpenReport();
            }}
            className="flex items-center gap-2 bg-[#75D6AE] hover:bg-[#5ECF9F] text-[#1E3A5F] px-4 py-2 rounded-2xl shadow-button-3d font-bold text-sm md:text-base transition-all active:scale-95 cursor-pointer"
          >
            <BarChart3 className="w-5 h-5" />
            <span className="hidden sm:inline">تقرير الإنجاز</span>
          </button>
        </div>
      </header>

      {/* Guide Banner with Omar */}
      <div className="w-full max-w-5xl bg-white/90 rounded-3xl p-5 md:p-6 shadow-playful border border-[#B9E9FA] flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4 text-center md:text-right">
          <img
            src={ASSETS.celebration.omar}
            alt="عمر يشرح الخريطة"
            className="w-20 h-28 object-contain shrink-0 animate-float"
          />
          <div>
            <h2 className="text-lg md:text-xl font-black text-[#1E3A5F] mb-1">
              اختر العالم الذي ترغب في استكشافه أو إعادة تحدياته!
            </h2>
            <p className="text-sm md:text-base text-[#4A6B82] leading-relaxed">
              كل عالم يحتوي على نشاط واحد بثلاثة مستويات متدرجة الصعوبة، مدرّبة على الاستماع الدقيق.
            </p>
          </div>
        </div>

        <div className="bg-[#E4F7FF] border border-[#B9E9FA] px-4 py-2.5 rounded-2xl text-center shrink-0">
          <span className="text-xs text-[#45BDE5] font-bold block">إجمالي الإنجاز</span>
          <span className="text-lg font-black text-[#1E3A5F]">
            {completedActivities.length} / 15 مستوى
          </span>
        </div>
      </div>

      {/* 5 Worlds Grid */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {WORLDS_DATA.map((world, idx) => {
          const isUnlocked = world.id <= unlockedWorldMax;
          const isCompleted = completedWorlds.includes(world.id);
          const worldCompletedActs = world.activities.filter((a) =>
            completedActivities.includes(a.id)
          ).length;

          return (
            <div
              key={world.id}
              onClick={() => handleWorldClick(world)}
              className={`relative rounded-3xl overflow-hidden transition-all duration-300 flex flex-col border-4 cursor-pointer shadow-card-soft ${
                isUnlocked
                  ? 'bg-white border-[#B9E9FA] hover:border-[#45BDE5] hover:shadow-2xl hover:-translate-y-1.5'
                  : 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
              }`}
            >
              {/* World Image Header */}
              <div className="relative w-full h-44 overflow-hidden bg-slate-200">
                <img
                  src={world.bgImage}
                  alt={world.name}
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* World Number Badge */}
                <div className="absolute top-3 right-3 bg-white/95 text-[#1E3A5F] px-3.5 py-1 rounded-xl text-xs font-black shadow-md border border-white">
                  العالم {world.id}
                </div>

                {/* Status Indicator */}
                <div className="absolute top-3 left-3">
                  {isCompleted ? (
                    <span className="flex items-center gap-1.5 bg-[#75D6AE] text-white px-3 py-1 rounded-xl text-xs font-black shadow-md">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>مكتمل</span>
                    </span>
                  ) : isUnlocked ? (
                    <span className="flex items-center gap-1.5 bg-[#45BDE5] text-white px-3 py-1 rounded-xl text-xs font-black shadow-md">
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>متاح</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 bg-slate-600 text-white px-3 py-1 rounded-xl text-xs font-bold shadow-md">
                      <Lock className="w-3.5 h-3.5" />
                      <span>مغلق</span>
                    </span>
                  )}
                </div>

                {/* Title Overlay */}
                <div className="absolute bottom-3 right-3 left-3 text-white">
                  <h3 className="text-lg font-black drop-shadow-md">
                    {world.arabicName}
                  </h3>
                  <p className="text-xs text-[#E4F7FF] opacity-90 truncate">
                    {world.subtitle}
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between bg-white">
                <p className="text-xs text-[#526E7F] mb-4 leading-relaxed line-clamp-2">
                  {world.focus}
                </p>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  {/* Level progress (3 levels) */}
                  <div className="flex items-center justify-between text-xs font-bold text-[#1E3A5F]">
                    <span>المستويات المكتملة</span>
                    <span className="text-[#45BDE5] font-black tabular-nums">
                      {worldCompletedActs} / 3
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    {[1, 2, 3].map((lvl) => {
                      const done = worldCompletedActs >= lvl;
                      return (
                        <div
                          key={lvl}
                          className={`h-2.5 flex-1 rounded-full transition-all ${
                            done ? 'bg-gradient-to-r from-[#45BDE5] to-[#75D6AE]' : 'bg-slate-100'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Action Button */}
                  <button
                    disabled={!isUnlocked}
                    className={`w-full py-2.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-sm ${
                      isUnlocked
                        ? 'bg-[#45BDE5] hover:bg-[#34ACD4] text-white shadow-button-3d active:scale-95 cursor-pointer'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <BookOpen className="w-4 h-4" />
                        <span>إعادة الاستكشاف</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>دخول العالم</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
