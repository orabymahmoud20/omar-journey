/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DifficultyLevel, GameProgress } from '../types/game';
import { storageManager } from './storageManager';

class AdaptiveEngine {
  private consecutiveSuccesses: number = 0;
  private consecutiveErrors: number = 0;

  public evaluateResponse(
    isCorrect: boolean,
    hintsUsed: number,
    progress: GameProgress
  ): DifficultyLevel {
    if (isCorrect) {
      this.consecutiveErrors = 0;
      if (hintsUsed === 0) {
        this.consecutiveSuccesses += 1;
      } else {
        this.consecutiveSuccesses = Math.max(0, this.consecutiveSuccesses - 1);
      }
    } else {
      this.consecutiveSuccesses = 0;
      this.consecutiveErrors += 1;
    }

    let newDifficulty: DifficultyLevel = progress.difficulty;

    // Promotion: 3 consecutive correct answers without hints elevates difficulty
    if (this.consecutiveSuccesses >= 3) {
      if (progress.difficulty === 'easy') {
        newDifficulty = 'medium';
      } else if (progress.difficulty === 'medium') {
        newDifficulty = 'hard';
      }
      this.consecutiveSuccesses = 0;
    }

    // Gentle Scaffolding: 2 consecutive errors or heavy hint usage lowers difficulty
    if (this.consecutiveErrors >= 2 || hintsUsed >= 2) {
      if (progress.difficulty === 'hard') {
        newDifficulty = 'medium';
      } else if (progress.difficulty === 'medium') {
        newDifficulty = 'easy';
      }
      this.consecutiveErrors = 0;
    }

    if (newDifficulty !== progress.difficulty) {
      storageManager.save({ difficulty: newDifficulty });
    }

    return newDifficulty;
  }

  // Get child-friendly encouraging message based on performance
  public getEncouragingMessage(isCorrect: boolean): string {
    const praiseMessages = [
      'أحسنت يا بطل! استماع رائع وذكي!',
      'رائع جداً! لقد ساعدت عمر في استعادة الصوت!',
      'ممتاز! أذنك السحرية تسمع بدقة فائقة!',
      'عمل مبهر! البوابة السحرية تفرح بك!',
      'بطل الاستماع! خطوة جديدة نحو الكنز!',
    ];

    const supportMessages = [
      'أنت تقترب جداً! دعنا نستمع مرة أخرى معاً.',
      'حاول ثانية يا بطل، أنت قادر على اكتشافها!',
      'لا بأس، الاستماع يحتاج إلى هدوء وتركيز!',
      'ركز في الصوت جيداً.. أنت تستطيع فعلها!',
    ];

    const pool = isCorrect ? praiseMessages : supportMessages;
    return pool[Math.floor(Math.random() * pool.length)];
  }
}

export const adaptiveEngine = new AdaptiveEngine();
