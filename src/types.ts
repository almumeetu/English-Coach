/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AccentPreference = 'british' | 'american';

export type SpeakingLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'upper_intermediate'
  | 'advanced'
  | 'native_like';

export type PracticeTab =
  | 'dashboard'
  | 'conversation'
  | 'situations'
  | 'interviews'
  | 'vocabulary'
  | 'specialized'
  | 'dictionary'
  | 'translator';

export interface UserStats {
  xp: number;
  coins: number;
  level: number;
  streak: number;
  speakingMinutes: number;
  wordsLearnedCount: number;
  pronunciationScore: number;
  grammarScore: number;
  confidenceScore: number;
  lastActiveDate?: string;
  completedChallenges: string[]; // List of challenge IDs completed today
}

export interface CoachMemory {
  weakWords: string[];
  repeatedMistakes: { mistake: string; correction: string; count: number }[];
  accentIssues: string[];
  preferredTopics: string[];
}

export interface UserReminderSettings {
  enabled: boolean;
  time: string; // "HH:MM" in 24h format
  topic: 'challenge' | 'vocabulary' | 'shadowing' | 'general';
}

export interface UserProfile {
  name: string;
  nativeLanguage: 'bangla';
  accent: AccentPreference;
  level: SpeakingLevel;
  goal: string;
  stats: UserStats;
  memory: CoachMemory;
  reminder?: UserReminderSettings;
}

export interface PronunciationAnalysis {
  score: number;
  wrongWords: { word: string; correction: string; tip: string }[];
  difficultSounds: string[];
  stressPoints: string[];
  intonationAdvice: string;
  mouthTips: string;
}

export interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
  simpleReason: string;
}

export interface SentenceImprovement {
  better: string;
  native: string;
  britishVersion: string;
  americanVersion: string;
}

export interface MessageAnalysis {
  pronunciation?: PronunciationAnalysis;
  grammar?: GrammarCorrection;
  improvement?: SentenceImprovement;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  audioUrl?: string; // Base64 audio source or URL
  analysis?: MessageAnalysis;
}

export interface VocabularyWord {
  id: string;
  word: string;
  type: 'vocabulary' | 'idiom' | 'phrasal_verb';
  accent?: AccentPreference; // Specific to idioms/phrases if applicable
  pronunciation: string;
  meaningBangla: string;
  meaningEnglish: string;
  example: string;
  memoryTrick: string;
  synonyms: string[];
  antonyms: string[];
}

export interface RoleplayScenario {
  id: string;
  title: string;
  category: 'daily' | 'business' | 'travel' | 'interview' | 'social';
  description: string;
  descriptionBangla: string;
  accent: AccentPreference;
  systemPrompt: string;
  initialMessage: string;
  icon: string;
}

export interface SpeakingChallenge {
  id: string;
  title: string;
  durationMinutes: number;
  xpReward: number;
  coinsReward: number;
  prompt: string;
  topic: string;
  category: 'fluency' | 'pronunciation' | 'vocabulary' | 'grammar';
}
