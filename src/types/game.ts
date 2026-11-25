/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WorldId = 1 | 2 | 3 | 4 | 5;

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type ActivityType =
  | 'missing-sound'
  | 'complete-word'
  | 'sound-choice'
  | 'word-puzzle'
  | 'hidden-word'
  | 'sound-memory'
  | 'sound-cards-order'
  | 'build-word'
  | 'what-first'
  | 'memory-treasure'
  | 'target-word'
  | 'repeated-word'
  | 'listen-choose'
  | 'odd-sound'
  | 'listening-detective'
  | 'same-different'
  | 'which-sound-different'
  | 'sound-source'
  | 'compare-words'
  | 'sound-bridge'
  | 'listen-do'
  | 'follow-instructions'
  | 'sentence-memory'
  | 'listen-remember-order'
  | 'final-adventure';

export interface ActivityOption {
  id: string;
  label: string;
  subLabel?: string;
  image?: string;
  letterKey?: string;
  soundKey?: string;
  isCorrect: boolean;
  /** Short visual used on the answer card (emoji sequence, word, symbol...) */
  visual?: string;
}

/** One difficulty level inside a world's single activity */
export interface ActivityLevel {
  level: number; // 1..3
  title: string;
  arabicTitle: string;
  storyConnection?: string;
  instructionText: string;
  spokenAudioText: string;
  soundCue?: string;
  targetWord?: string;
  missingCharIndex?: number;
  wordImage?: string;
  hint: string;
  options: ActivityOption[];
  correctSequence?: string[];
  /** Words shown as two chips for same/different levels */
  pair?: [string, string];
}

export interface ActivityDef {
  id: string;
  worldId: WorldId;
  activityNumber: number; // 1 to 5
  type: ActivityType;
  title: string;
  arabicTitle: string;
  storyConnection: string;
  instructionText: string;
  spokenAudioText: string;
  soundCue?: string;
  targetWord?: string;
  missingCharIndex?: number;
  wordImage?: string;
  hint: string;
  options: ActivityOption[];
  /** two words displayed as chips for same/different levels */
  pair?: [string, string];
  /** 1..3 — level number inside the world's single activity */
  level?: number;
  totalLevels?: number;
  // For sequence/ordering activities
  correctSequence?: string[];
  // For multi-step instruction activities
  steps?: {
    id: string;
    instruction: string;
    targetOptionId: string;
  }[];
}

export interface WorldTheme {
  accent: string;
  shade: string;
  accent2: string;
  bg: string;
  stage: string;
  panel: string;
  onAccent: string;
}

export interface WorldDef {
  id: WorldId;
  name: string;
  arabicName: string;
  shortName?: string;
  subtitle: string;
  focus: string;
  theme: WorldTheme;
  colorScheme: {
    primary: string;
    light: string;
    border: string;
    accent: string;
  };
  bgImage: string;
  introVideo: string;
  introNarration: string;
  celebrationNarration: string;
  activities: ActivityDef[];
}

export interface SceneDef {
  id: string;
  worldId: number; // 0 for intro, 1-5 for worlds, 6 for finale
  order: number;
  title: string;
  video: string;
  bgFallback: string;
  narration: string;
  subtitleAr: string;
  associatedActivityId?: string;
  nextSceneId?: string;
}

export interface SkillStats {
  phonemicAwareness: { total: number; correct: number };
  auditoryMemory: { total: number; correct: number };
  selectiveAttention: { total: number; correct: number };
  auditoryDiscrimination: { total: number; correct: number };
  listeningComprehension: { total: number; correct: number };
  followingInstructions: { total: number; correct: number };
}

export interface GameProgress {
  currentWorldId: WorldId;
  currentSceneId: string;
  highestUnlockedWorld: WorldId;
  completedActivities: string[]; // activity IDs
  completedWorlds: WorldId[];
  stars: number;
  attemptsCount: number;
  hintsUsedCount: number;
  replaysCount: number;
  skillStats: SkillStats;
  difficulty: DifficultyLevel;
  lastPlayedAt: string;
}

export type OmarPose =
  | 'listen'
  | 'talk'
  | 'stand'
  | 'walk'
  | 'explain'
  | 'happy'
  | 'sleep';
