/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { preloadActivityImages } from './services/preload';
import { Volume2, VolumeX } from 'lucide-react';
import { TitleScreen } from './components/TitleScreen';
import { JourneyMap } from './components/JourneyMap';
import { BookVideoScene } from './components/BookVideoScene';   // ← بدل VideoPlayer
import { BookCover } from './components/BookCover';
import { BookActivity } from './components/BookActivity';       // ← بدل ActivityShell
import { WorldBackdrop } from './components/BookShell';         // ← خلفية العالم
import { CelebrationModal } from './components/CelebrationModal';
import { ProgressReportModal } from './components/ProgressReportModal';
import { MagicDustBackground } from './components/MagicDustBackground';
import { STORY_SCENES, getSceneById } from './data/storyScenes';
import { WORLDS_DATA, getWorldById } from './data/worldsData';
import { storageManager } from './services/storageManager';
import { audioManager } from './services/audioManager';
import { adaptiveEngine } from './services/adaptiveEngine';
import { GameProgress, SceneDef, WorldId } from './types/game';

type AppView = 'COVER_FRONT' | 'COVER_BACK' | 'TITLE' | 'STORY_VIDEO' | 'ACTIVITY' | 'JOURNEY_MAP';

export default function App() {
  const [progress, setProgress] = useState<GameProgress>(storageManager.getProgress());
  const [currentView, setCurrentView] = useState<AppView>('TITLE');
  const [currentScene, setCurrentScene] = useState<SceneDef>(STORY_SCENES[0]);
  const [activeWorldId, setActiveWorldId] = useState<WorldId>(progress.currentWorldId);
  const [activeActivityIndex, setActiveActivityIndex] = useState<number>(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [isGameFinaleCelebration, setIsGameFinaleCelebration] = useState(false);
  const [isMuted, setIsMuted] = useState(audioManager.getMuted());
  useEffect(() => { preloadActivityImages(); }, []);


  useEffect(() => {
    const unsub = audioManager.subscribe(() => {
      setIsMuted(audioManager.getMuted());
    });

    const handleFirstGesture = () => {
      audioManager.unlockAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });

    return () => {
      unsub();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const refreshProgress = () => {
    setProgress(storageManager.getProgress());
  };

  // Start adventure from title screen
  const handleStartAdventure = () => {
    audioManager.init();
    audioManager.startBGM();
    refreshProgress();

    // If starting fresh or on first world, begin with the classroom story intro
    if (progress.completedActivities.length === 0) {
      setCurrentScene(STORY_SCENES[0]);
      setCurrentView('COVER_FRONT');
    } else {
      // Continue from current world
      const world = getWorldById(progress.currentWorldId) || WORLDS_DATA[0];
      setActiveWorldId(world.id);

      // Find first uncompleted activity in this world
      const uncompletedIndex = world.activities.findIndex(
        (a) => !progress.completedActivities.includes(a.id)
      );
      setActiveActivityIndex(uncompletedIndex !== -1 ? uncompletedIndex : 0);
      setCurrentView('ACTIVITY');
    }
  };

  // When story video ends
  const handleVideoEnded = () => {
    // If intro 1, advance to intro 2
    if (currentScene.id === 'scene-intro-1') {
      const next = getSceneById('scene-intro-2') || STORY_SCENES[1];
      setCurrentScene(next);
      return;
    }

    // If intro 2, advance to world 1 forest
    if (currentScene.id === 'scene-intro-2') {
      const next = getSceneById('scene-w1-forest') || STORY_SCENES[2];
      setCurrentScene(next);
      return;
    }

    // If finale video ended, return to map
    if (currentScene.id === 'scene-finale') {
      setCurrentView('COVER_BACK');
      return;
    }

    // If world intro video ended, jump to the first activity of that world
    if (currentScene.worldId >= 1 && currentScene.worldId <= 5) {
      setActiveWorldId(currentScene.worldId as WorldId);
      setActiveActivityIndex(0);
      setCurrentView('ACTIVITY');
      return;
    }

    // Default: return to map
    setCurrentView('JOURNEY_MAP');
  };

  // Handle selecting a world from the Journey Map
  const handleSelectWorldFromMap = (worldId: WorldId) => {
    audioManager.startBGM();
    setActiveWorldId(worldId);
    const world = getWorldById(worldId) || WORLDS_DATA[0];

    // Find first uncompleted activity, or start from 0
    const uncompletedIdx = world.activities.findIndex(
      (a) => !progress.completedActivities.includes(a.id)
    );
    setActiveActivityIndex(uncompletedIdx !== -1 ? uncompletedIdx : 0);
    setCurrentView('ACTIVITY');
  };

  // When child completes an activity
  const handleActivityComplete = (wasCorrectFirstTry: boolean, hintsUsed: number) => {
    const world = getWorldById(activeWorldId) || WORLDS_DATA[0];
    const currentActivity = world.activities[activeActivityIndex];

    // Determine skill category
    let skillKey: keyof typeof progress.skillStats = 'phonemicAwareness';
    if (world.id === 1) skillKey = 'phonemicAwareness';
    else if (world.id === 2) skillKey = 'auditoryMemory';
    else if (world.id === 3) skillKey = 'selectiveAttention';
    else if (world.id === 4) skillKey = 'auditoryDiscrimination';
    else if (world.id === 5) skillKey = 'listeningComprehension';

    // Mark completed in storage
    const updated = storageManager.markActivityCompleted(
      currentActivity.id,
      skillKey,
      wasCorrectFirstTry
    );
    setProgress(updated);

    // Evaluate adaptive difficulty
    adaptiveEngine.evaluateResponse(wasCorrectFirstTry, hintsUsed, updated);

    // Check if world is fully completed
    const isLastActivityOfWorld = activeActivityIndex >= world.activities.length - 1;

    if (isLastActivityOfWorld) {
      storageManager.markWorldCompleted(activeWorldId);
      refreshProgress();

      // Check if this was the final 5th world!
      setIsGameFinaleCelebration(activeWorldId === 5);
      setShowCelebration(true);
    } else {
      // Advance to next activity in the same world
      setActiveActivityIndex((prev) => prev + 1);
    }
  };

  // When continuing from celebration modal
  const handleCelebrationContinue = () => {
    setShowCelebration(false);

    if (isGameFinaleCelebration) {
      // Play final ending scene
      const finale = getSceneById('scene-finale') || STORY_SCENES[STORY_SCENES.length - 1];
      setCurrentScene(finale);
      setCurrentView('STORY_VIDEO');
    } else {
      // Unlock next world and play its story video
      const nextWorldId = Math.min(5, activeWorldId + 1) as WorldId;
      setActiveWorldId(nextWorldId);

      const sceneMap: Record<number, string> = {
        2: 'scene-w2-factory',
        3: 'scene-w3-music',
        4: 'scene-w4-bridge',
        5: 'scene-w5-castle',
      };

      const nextSceneId = sceneMap[nextWorldId] || 'scene-w2-factory';
      const scene = getSceneById(nextSceneId);
      if (scene) {
        setCurrentScene(scene);
        setCurrentView('STORY_VIDEO');
      } else {
        setActiveActivityIndex(0);
        setCurrentView('ACTIVITY');
      }
    }
  };

  const handleResetProgress = () => {
    storageManager.resetProgress();
    refreshProgress();
    setShowReport(false);
    setCurrentView('TITLE');
    audioManager.playSynthesizedSound('sparkle');
  };

  const currentWorldDef = getWorldById(activeWorldId) || WORLDS_DATA[0];
  const currentActivityDef =
    currentWorldDef.activities[activeActivityIndex] || currentWorldDef.activities[0];

  // خلفية المتصفح = صورة العالم الحالي (العالم الأول في الشاشة الرئيسية والخريطة)
  const backdropWorldId =
    currentView === 'STORY_VIDEO' || currentView === 'COVER_FRONT' || currentView === 'COVER_BACK'
      ? currentScene.worldId
      : currentView === 'ACTIVITY'
        ? activeWorldId
        : 1;

  // الشاشات اللي ليها زر صوت داخل الكتاب
  const hasBookSoundButton = currentView === 'ACTIVITY' || currentView === 'STORY_VIDEO';

  return (
    <div className="w-full min-h-screen bg-sky-200 text-[#1E3A5F] overflow-x-hidden relative">
      {/* خلفية العالم (بتتبدّل بتمويه ناعم مع الدخول لعالم تاني) */}
      <WorldBackdrop worldId={backdropWorldId} />

      {/* طبقة تظليل خفيفة لإبراز الأزرار والتفاعل */}
      <div className="absolute inset-0 bg-black/15 pointer-events-none z-0" />

      {/* Ambient Magic Dust Particle Effect Drifting Behind UI */}
      <MagicDustBackground particleCount={40} zIndex={1} />

      {/* زر الصوت العام (مخفي داخل الكتاب لأن له زر صوت في الشريط العلوي) */}
      {!hasBookSoundButton && (
        <button
          onClick={() => {
            audioManager.init();
            audioManager.toggleMute();
          }}
          aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
          title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
          className={`fixed top-3 right-3 md:top-4 md:right-4 z-50 w-11 h-11 md:w-13 md:h-13 rounded-2xl md:rounded-3xl flex items-center justify-center transition-all duration-200 border-2 shadow-button-3d cursor-pointer active:scale-90 ${
            isMuted
              ? 'bg-[#FFF0F0] border-rose-300 text-rose-500 hover:bg-rose-100'
              : 'bg-white/95 backdrop-blur-md border-[#B9E9FA] text-[#45BDE5] hover:bg-white hover:border-[#45BDE5] hover:scale-105'
          }`}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 md:w-6 md:h-6" />
          ) : (
            <Volume2 className="w-5 h-5 md:w-6 md:h-6 animate-pulse-soft" />
          )}
        </button>
      )}

      {/* Main Views Container sitting in front of the magic dust sparkles */}
      <main key={currentView} className="relative z-10 w-full min-h-screen flex flex-col page-transition">
        {currentView === 'COVER_FRONT' && (
          <BookCover kind="front" stars={progress.stars} onNext={() => setCurrentView('STORY_VIDEO')} />
        )}
        {currentView === 'COVER_BACK' && (
          <BookCover kind="back" stars={progress.stars} onNext={() => setCurrentView('JOURNEY_MAP')} />
        )}
        {/* View 1: Title Screen */}
        {currentView === 'TITLE' && (
          <TitleScreen
            hasExistingProgress={progress.completedActivities.length > 0}
            stars={progress.stars}
            isMuted={isMuted}
            completedCount={progress.completedActivities.length}
            onStartAdventure={handleStartAdventure}
            onOpenMap={() => setCurrentView('JOURNEY_MAP')}
            onOpenReport={() => setShowReport(true)}
          />
        )}

        {/* View 2: Story Video Scene (كتاب: الفيديو شمال، النص يمين) */}
        {currentView === 'STORY_VIDEO' && (
          <BookVideoScene
            scene={currentScene}
            stars={progress.stars}
            onVideoEnded={handleVideoEnded}
            onSkip={handleVideoEnded}
            onBackToMap={() => setCurrentView('JOURNEY_MAP')}
          />
        )}

        {/* View 3: Journey Map */}
        {currentView === 'JOURNEY_MAP' && (
          <JourneyMap
            unlockedWorldMax={progress.highestUnlockedWorld}
            completedActivities={progress.completedActivities}
            completedWorlds={progress.completedWorlds}
            stars={progress.stars}
            onSelectWorld={handleSelectWorldFromMap}
            onOpenReport={() => setShowReport(true)}
            onBackToHome={() => setCurrentView('TITLE')}
          />
        )}

        {/* View 4: Educational Activity (كتاب: صورة العالم شمال، الأسئلة يمين) */}
        {currentView === 'ACTIVITY' && (
          <BookActivity
            world={currentWorldDef}
            activity={currentActivityDef}
            difficulty={progress.difficulty}
            stars={progress.stars}
            isMuted={isMuted}
            onToggleSound={() => {
              audioManager.init();
              audioManager.toggleMute();
            }}
            onActivityComplete={handleActivityComplete}
            onBackToMap={() => setCurrentView('JOURNEY_MAP')}
          />
        )}
      </main>

      {/* Celebration Modal after finishing the 3 levels in a world */}
      {showCelebration && (
        <CelebrationModal
          world={currentWorldDef}
          isGameFinale={isGameFinaleCelebration}
          onContinue={handleCelebrationContinue}
          onOpenMap={() => {
            setShowCelebration(false);
            setCurrentView('JOURNEY_MAP');
          }}
        />
      )}

      {/* Progress Report Modal for Parents & Teachers */}
      {showReport && (
        <ProgressReportModal
          progress={progress}
          onClose={() => setShowReport(false)}
          onResetProgress={handleResetProgress}
        />
      )}
    </div>
  );
}