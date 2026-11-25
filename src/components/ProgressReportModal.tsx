/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import { GameProgress } from '../types/game';
import { TOTAL_LEVELS, WORLDS_DATA } from '../data/worldsData';
import { audioManager } from '../services/audioManager';
import { ASSETS } from '../services/assetManager';

interface ProgressReportModalProps {
  progress: GameProgress;
  onClose: () => void;
  onResetProgress: () => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  progress,
  onClose,
  onResetProgress,
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const totalActivities = TOTAL_LEVELS;
  const completedCount = progress.completedActivities.length;
  const completionPercentage = Math.round((completedCount / totalActivities) * 100);

  const skillsList = [
    {
      id: 'phonemicAwareness',
      name: 'الوعي الصوتي والإغلاق السمعي',
      img: ASSETS.icons.bird,
      color: 'bg-[#E4F7FF]',
      data: progress.skillStats.phonemicAwareness,
      desc: 'القدرة على تمييز الحروف المفقودة وبدايات ونهايات الكلمات.',
    },
    {
      id: 'auditoryMemory',
      name: 'الذاكرة السمعية العاملة',
      img: ASSETS.icons.alarmclock,
      color: 'bg-[#F3EFFF]',
      data: progress.skillStats.auditoryMemory,
      desc: 'تذكر سلاسل الأصوات والكلمات واسترجاعها بدقة.',
    },
    {
      id: 'auditorySequencing',
      name: 'التتابع والتسلسل الصوتي',
      img: ASSETS.icons.drum,
      color: 'bg-[#EAFBF3]',
      data: progress.skillStats.auditoryMemory, // shared or derived
      desc: 'ترتيب الأحداث والأصوات المتتالية وفق ورودها الزمني.',
    },
    {
      id: 'selectiveAttention',
      name: 'الانتباه السمعي الانتقائي',
      img: ASSETS.icons.bell,
      color: 'bg-[#FFF0F5]',
      data: progress.skillStats.selectiveAttention,
      desc: 'تصفية المشتتات والتركيز على الكلمة أو النغمة المستهدفة.',
    },
    {
      id: 'auditoryDiscrimination',
      name: 'التمييز السمعي والمقارنة',
      img: ASSETS.icons.cat,
      color: 'bg-[#E4F7FF]',
      data: progress.skillStats.auditoryDiscrimination,
      desc: 'المقارنة بين الأصوات المتشابهة والمختلفة في مخارج الحروف.',
    },
    {
      id: 'listeningComprehension',
      name: 'الفهم السمعي واتباع التعليمات',
      img: ASSETS.icons.dog,
      color: 'bg-[#FFF9E6]',
      data: progress.skillStats.listeningComprehension,
      desc: 'استيعاب الجمل المسموعة وتنفيذ الأوامر المركبة بتركيز.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 select-none overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl border-4 border-[#B9E9FA] flex flex-col max-h-[90vh] overflow-y-auto relative animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF9E6] flex items-center justify-center shrink-0">
              <img
                src={ASSETS.icons.trophy}
                alt=""
                className="w-11 h-11 object-contain drop-shadow-sm"
              />
            </div>
            <div>
              <span className="text-xs font-bold text-[#45BDE5] block">
                ملف متابعة ولي الأمر والمعلم
              </span>
              <h2 className="text-xl md:text-2xl font-black text-[#1E3A5F]">
                تقرير أداء الطفل في «رحلة عمر»
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              audioManager.playSynthesizedSound('click');
              onClose();
            }}
            className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-transform active:scale-90 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview Stats Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
          <div className="bg-[#E4F7FF] border border-[#B9E9FA] p-3 rounded-2xl text-center">
            <span className="text-xs text-[#45BDE5] font-bold block mb-1">
              نسبة الإنجاز
            </span>
            <span className="text-xl md:text-2xl font-black text-[#1E3A5F] tabular-nums">
              {completionPercentage}%
            </span>
          </div>

          <div className="bg-[#EAFBF3] border border-[#75D6AE] p-3 rounded-2xl text-center">
            <span className="text-xs text-[#20865C] font-bold block mb-1">
              المستويات المنجزة
            </span>
            <span className="text-xl md:text-2xl font-black text-[#1E3A5F] tabular-nums">
              {completedCount} / 15
            </span>
          </div>

          <div className="bg-[#FFF9E6] border border-[#FFCB72] p-3 rounded-2xl text-center">
            <span className="text-xs text-[#A87200] font-bold block mb-1">
              النجوم المكتسبة
            </span>
            <span className="text-xl md:text-2xl font-black text-[#1E3A5F] tabular-nums">
              {progress.stars} ⭐
            </span>
          </div>

          <div className="bg-[#F3EFFF] border border-[#DCCFFF] p-3 rounded-2xl text-center">
            <span className="text-xs text-[#7A5ECC] font-bold block mb-1">
              المستوى التكيفي
            </span>
            <span className="text-base md:text-lg font-black text-[#1E3A5F]">
              {progress.difficulty === 'easy'
                ? 'مبتدئ داعم'
                : progress.difficulty === 'medium'
                ? 'متوسط مستقل'
                : 'متقدم متمكن'}
            </span>
          </div>
        </div>

        {/* Level Progress per World */}
        <div className="mb-6">
          <h3 className="text-base font-black text-[#1E3A5F] flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-[#45BDE5]" />
            <span>المستويات داخل كل عالم:</span>
          </h3>
          <div className="space-y-2">
            {WORLDS_DATA.map((world) => {
              const done = world.activities.filter((a) => progress.completedActivities.includes(a.id)).length;
              const total = world.activities.length;
              return (
                <div
                  key={world.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0"
                      style={{ backgroundColor: world.colorScheme.primary }}
                    >
                      {world.id}
                    </span>
                    <span className="text-sm font-black text-[#1E3A5F] truncate">{world.arabicName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {world.activities.map((a) => {
                      const isDone = progress.completedActivities.includes(a.id);
                      return (
                        <span
                          key={a.id}
                          title={`المستوى ${a.level}`}
                          className="w-6 h-2.5 rounded-full"
                          style={{ backgroundColor: isDone ? world.colorScheme.primary : '#E2E8F0' }}
                        />
                      );
                    })}
                    <span className="text-xs font-black text-[#45BDE5] tabular-nums mr-1">
                      {done} / {total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Skill Progress Breakdown */}
        <div className="space-y-3 mb-6">
          <h3 className="text-base font-black text-[#1E3A5F] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#45BDE5]" />
            <span>تحليل المهارات السمعية التأسيسية:</span>
          </h3>

          <div className="space-y-2.5">
            {skillsList.map((skill) => {
              const total = skill.data?.total || 0;
              const correct = skill.data?.correct || 0;
              const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

              return (
                <div
                  key={skill.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border border-white shadow-sm ${skill.color}`}
                      >
                        <img
                          src={skill.img}
                          alt=""
                          className="w-9 h-9 object-contain"
                        />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-[#1E3A5F]">
                          {skill.name}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {skill.desc}
                        </p>
                      </div>
                    </div>

                    <div className="text-left shrink-0">
                      <span className="text-xs font-bold text-slate-600 block">
                        {total > 0 ? `${correct} من ${total}` : 'قيد التدريب'}
                      </span>
                      {total > 0 && (
                        <span className="text-xs font-black text-[#45BDE5] tabular-nums">
                          {pct}%
                        </span>
                      )}
                    </div>
                  </div>

                  {total > 0 && (
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#45BDE5] to-[#75D6AE] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Parent / Educator Recommendations */}
        <div className="bg-[#FFF9E6] border border-[#FFCB72] p-4 rounded-2xl mb-6">
          <h4 className="text-sm font-black text-[#945D00] mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>نصائح تربوية مقترحة للتطبيق في المنزل أو الفصل:</span>
          </h4>
          <ul className="text-xs md:text-sm text-[#734A04] space-y-1.5 list-disc list-inside leading-relaxed">
            <li>شجع الطفل على تكرار نطق الحرف بصوته المجرد وليس باسمه (مثلاً: سَـ وليس سين).</li>
            <li>لعبة سلاسل الكلمات: اذكر 3 كلمات واطلب من الطفل تذكر الكلمة الأولى أو الأخيرة.</li>
            <li>الاستماع الموجه: اقرأ قصة قصيرة واطلب منه التصفيق عند سماع كلمة معينة.</li>
          </ul>
        </div>

        {/* Footer Actions: Safe Reset and Close */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة تعيين التقدم</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-red-50 p-2 rounded-xl border border-red-200">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <span className="text-xs text-red-700 font-bold">هل أنت متأكد؟</span>
              <button
                onClick={() => {
                  onResetProgress();
                  setShowResetConfirm(false);
                }}
                className="bg-red-500 hover:bg-red-600 text-white text-xs font-black px-2.5 py-1 rounded-lg cursor-pointer"
              >
                نعم، ابدأ من جديد
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="text-xs text-slate-500 hover:text-slate-700 font-bold px-2 cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          )}

          <button
            onClick={() => {
              audioManager.playSynthesizedSound('click');
              onClose();
            }}
            className="px-6 py-2.5 rounded-2xl bg-[#45BDE5] hover:bg-[#34ACD4] text-white font-black text-sm shadow-button-3d transition-transform active:scale-95 cursor-pointer"
          >
            إغلاق التقرير
          </button>
        </div>
      </div>
    </div>
  );
};