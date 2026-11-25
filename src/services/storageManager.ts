/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameProgress, WorldId } from '../types/game';

const STORAGE_KEY = 'omars_journey_progress_v1';

const defaultSkillStats = {
  phonemicAwareness: { total: 0, correct: 0 },
  auditoryMemory: { total: 0, correct: 0 },
  selectiveAttention: { total: 0, correct: 0 },
  auditoryDiscrimination: { total: 0, correct: 0 },
  listeningComprehension: { total: 0, correct: 0 },
  followingInstructions: { total: 0, correct: 0 },
};

export const defaultProgress: GameProgress = {
  currentWorldId: 1,
  currentSceneId: 'scene-intro-1',
  highestUnlockedWorld: 1,
  completedActivities: [],
  completedWorlds: [],
  stars: 0,
  attemptsCount: 0,
  hintsUsedCount: 0,
  replaysCount: 0,
  skillStats: { ...defaultSkillStats },
  difficulty: 'easy',
  lastPlayedAt: new Date().toISOString(),
};

class StorageManager {
  private progress: GameProgress;

  constructor() {
    this.progress = this.load();
  }

  public load(): GameProgress {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        // Normalize any legacy activity IDs (mapping wX-act1..3 to wX-act-l1..3)
        const rawActivities = (parsed.completedActivities || []) as string[];
        const normalized = rawActivities
          .map((id) => {
            const m = id.match(/^w([1-5])-act([1-3])$/);
            if (m) return `w${m[1]}-act-l${m[2]}`;
            return id;
          })
          .filter((id) => /^w[1-5]-act-l[1-3]$/.test(id));

        return {
          ...defaultProgress,
          ...parsed,
          completedActivities: Array.from(new Set(normalized)),
          skillStats: {
            ...defaultSkillStats,
            ...(parsed.skillStats || {}),
          },
        };
      }
    } catch {
      // fallback to default
    }
    return { ...defaultProgress };
  }

  public save(newProgress: Partial<GameProgress>): GameProgress {
    this.progress = {
      ...this.progress,
      ...newProgress,
      lastPlayedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // ignore storage errors
    }
    return this.progress;
  }

  public getProgress(): GameProgress {
    return { ...this.progress };
  }

  public markActivityCompleted(
    activityId: string,
    skillCategory: keyof typeof defaultSkillStats,
    wasCorrectFirstTry: boolean
  ) {
    const completedSet = new Set(this.progress.completedActivities);
    const isNewCompletion = !completedSet.has(activityId);
    completedSet.add(activityId);

    const stats = { ...this.progress.skillStats };
    const currentSkill = stats[skillCategory] || { total: 0, correct: 0 };
    stats[skillCategory] = {
      total: currentSkill.total + 1,
      correct: currentSkill.correct + (wasCorrectFirstTry ? 1 : 0),
    };

    const newStars = this.progress.stars + (isNewCompletion ? (wasCorrectFirstTry ? 3 : 2) : 0);

    return this.save({
      completedActivities: Array.from(completedSet),
      skillStats: stats,
      stars: newStars,
    });
  }

  public markWorldCompleted(worldId: WorldId) {
    const completedWorlds = new Set(this.progress.completedWorlds);
    completedWorlds.add(worldId);

    const nextUnlocked = Math.min(5, Math.max(this.progress.highestUnlockedWorld, (worldId + 1) as WorldId)) as WorldId;

    return this.save({
      completedWorlds: Array.from(completedWorlds),
      highestUnlockedWorld: nextUnlocked,
    });
  }

  public recordHintUsed() {
    return this.save({
      hintsUsedCount: this.progress.hintsUsedCount + 1,
    });
  }

  public recordReplayAudio() {
    return this.save({
      replaysCount: this.progress.replaysCount + 1,
    });
  }

  public recordAttempt() {
    return this.save({
      attemptsCount: this.progress.attemptsCount + 1,
    });
  }

  public resetProgress(): GameProgress {
    this.progress = { ...defaultProgress, lastPlayedAt: new Date().toISOString() };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    return this.progress;
  }
}

export const storageManager = new StorageManager();
