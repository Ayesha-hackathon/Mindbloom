/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  isAdmin: boolean;
  isVerified: boolean;
  createdAt: string;
}

export type MoodCategory =
  | 'Happy'
  | 'Joyful'
  | 'Hopeful'
  | 'Neutral'
  | 'Grateful'
  | 'Tired'
  | 'Stressed'
  | 'Frustrated'
  | 'Anxious'
  | 'Sad';

export interface MoodLog {
  id: string;
  userId: string;
  score: number; // 1-10
  category: MoodCategory;
  activities: string[];
  notes: string;
  createdAt: string; // ISO string
}

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  moodCategory?: MoodCategory;
  tags: string[];
  createdAt: string; // ISO string
  aiSummary?: string;
  aiSentiment?: string;
  aiReflection?: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
  isCrisis?: boolean;
}

export interface GameScore {
  id: string;
  userId: string;
  game: 'memory' | 'pattern' | 'focus' | 'word';
  score: number;
  level: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: 'reminder' | 'tip' | 'affirmation';
  createdAt: string;
}

export interface Achievement {
  id: string;
  userId: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface UserSettings {
  userId: string;
  theme: 'light' | 'dark';
  reminderTime: string;
  dailyStreak: number;
  lastActive: string;
}
