/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Activity, Flame, Award, BookOpen, UserCheck, CheckCircle2, ChevronRight, TrendingUp, Sparkles } from 'lucide-react';
import { Achievement } from '../types';

interface DashboardStats {
  avgMood: number;
  wellnessScore: number;
  streak: number;
  journalCount: number;
  moodCount: number;
  chatCount: number;
  gamesPlayed: number;
  aiInsight: string;
}

interface DashboardModuleProps {
  token: string;
  stats: DashboardStats;
  achievements: Achievement[];
  onPromptNavigation: (tab: 'mood' | 'journal' | 'chat' | 'games') => void;
}

export default function DashboardModule({ token, stats, achievements, onPromptNavigation }: DashboardModuleProps) {
  const [affirmation, setAffirmation] = useState('You are taking meaningful strides toward deep inner calmness today.');
  const [loadingAffirmation, setLoadingAffirmation] = useState(false);

  // Suggested checklist for a customized wellness plan
  const personalizedTasks = [
    { id: 1, text: 'Perform a 5-minute diaphragmatic breathing flow with Bloom.' },
    { id: 2, text: 'Log your baseline mood index during afternoon fatigue.' },
    { id: 3, text: 'Play one session of Memory Match to release mental friction.' },
    { id: 4, text: 'Maintain emotional resilience with a short journal page.' }
  ];

  const fetchDailyAffirmation = async () => {
    setLoadingAffirmation(true);
    try {
      const res = await fetch('/api/affirmation');
      const data = await res.json();
      if (data.affirmation) {
        setAffirmation(data.affirmation);
      }
    } catch {
      // safe fallback
    } finally {
      setLoadingAffirmation(false);
    }
  };

  useEffect(() => {
    fetchDailyAffirmation();
  }, [token]);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* DAILY AFFIRMATION HERO CARD */}
      <div className="bg-[#F5F2ED] border-y-2 border-double border-[#E5E2D9] rounded-2xl p-6 sm:p-8 space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-[#5F7C5D]/5 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="space-y-1">
          <span className="text-[10px] text-[#5F7C5D] font-bold tracking-widest uppercase flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Daily Affirmation
          </span>
          <p className="text-xl sm:text-2xl font-serif italic text-[#2D3A2C] leading-relaxed pt-1 font-medium">
            "{affirmation}"
          </p>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-[#E5E2D9]">
          <div className="flex items-center gap-1.5 min-w-0">
            <Flame className="w-5 h-5 text-[#5F7C5D] shrink-0 select-none" />
            <span className="text-xs text-[#2D3A2C] font-medium font-serif italic">
              Current Streak: <span className="font-sans font-bold text-[#5F7C5D]">{stats.streak} {stats.streak === 1 ? 'Day' : 'Days'}</span> active!
            </span>
          </div>

          <button
            onClick={fetchDailyAffirmation}
            className="text-[10.5px] bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] transition py-1.5 px-3.5 rounded-full border border-[#E5E2D9] font-serif italic cursor-pointer shadow-3xs"
          >
            {loadingAffirmation ? 'Sensing...' : 'New Affirmation'}
          </button>
        </div>
      </div>

      {/* METRICS GRID OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* wellness score */}
        <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-4.5 space-y-1 shadow-3xs">
          <span className="text-[10px] text-[#2D3A2C] opacity-60 font-bold uppercase tracking-wider block">Wellness Index</span>
          <div className="text-3xl font-serif italic font-medium text-[#5F7C5D] tracking-tight mt-1">{stats.wellnessScore}%</div>
          <span className="text-[10px] text-gray-500 font-medium block leading-tight">Calculated habit metric limit</span>
        </div>

        {/* average mood */}
        <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-4.5 space-y-1 shadow-3xs">
          <span className="text-[10px] text-[#2D3A2C] opacity-60 font-bold uppercase tracking-wider block">Average Mood</span>
          <div className="text-3xl font-serif italic font-medium text-[#5F7C5D] tracking-tight mt-1">{stats.avgMood} / 10</div>
          <span className="text-[10px] text-gray-500 font-medium block leading-tight">Dynamic checkpoint baseline</span>
        </div>

        {/* journals log */}
        <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-4.5 space-y-1 shadow-3xs">
          <span className="text-[10px] text-[#2D3A2C] opacity-60 font-bold uppercase tracking-wider block">Journals kept</span>
          <div className="text-3xl font-serif italic font-medium text-[#5F7C5D] tracking-tight mt-1">{stats.journalCount}</div>
          <span className="text-[10px] text-gray-500 font-medium block leading-tight">Private pages saved</span>
        </div>

        {/* brain game played */}
        <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-4.5 space-y-1 shadow-3xs">
          <span className="text-[10px] text-[#2D3A2C] opacity-60 font-bold uppercase tracking-wider block">Cognitive logs</span>
          <div className="text-3xl font-serif italic font-medium text-[#5F7C5D] tracking-tight mt-1">{stats.gamesPlayed}</div>
          <span className="text-[10px] text-gray-500 font-medium block leading-tight">Arcade workout clearances</span>
        </div>
      </div>

      {/* CUSTOM VISUAL DASHBOARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        
        {/* COLUMN 1: CUSTOMIZED DIGITAL SELF-CARE CHECKLIST */}
        <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 space-y-4 shadow-3xs md:col-span-2">
          <div className="flex items-center justify-between border-b border-[#E5E2D9] pb-2">
            <div>
              <h3 className="font-serif font-semibold text-[#2D3A2C] text-base">Personal Wellness Action Plan</h3>
              <p className="text-[10px] text-gray-500">Suggested milestones to foster consistency today</p>
            </div>
            <span className="text-[9px] font-bold text-[#5F7C5D] bg-[#F5F2ED] px-2.5 py-0.5 rounded-full border border-[#E5E2D9] uppercase">
              Free Self-Care
            </span>
          </div>

          <div className="space-y-3">
            {personalizedTasks.map(task => (
              <div key={task.id} className="flex gap-3 items-start border border-[#E5E2D9] rounded-xl p-3 bg-[#F5F2ED]/30 hover:bg-[#F5F2ED]/70 transition duration-150">
                <CheckCircle2 className="w-4 h-4 text-[#5F7C5D] shrink-0 mt-0.5 select-none" />
                <span className="text-[13px] text-[#2D3A2C] leading-normal">{task.text}</span>
              </div>
            ))}
          </div>

          {/* Quick links shortcuts */}
          <div className="pt-2">
            <span className="text-[10px] text-[#2D3A2C] opacity-40 font-bold uppercase tracking-widest block mb-2">Shortcuts</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => onPromptNavigation('mood')}
                className="py-1.5 border border-[#E5E2D9] hover:bg-[#F5F2ED] text-[11px] font-medium font-serif italic text-[#2D3A2C] rounded-full text-center cursor-pointer transition duration-150"
              >
                Log Checkpoint
              </button>
              <button
                onClick={() => onPromptNavigation('journal')}
                className="py-1.5 border border-[#E5E2D9] hover:bg-[#F5F2ED] text-[11px] font-medium font-serif italic text-[#2D3A2C] rounded-full text-center cursor-pointer transition duration-150"
              >
                Write Diary
              </button>
              <button
                onClick={() => onPromptNavigation('chat')}
                className="py-1.5 border border-[#E5E2D9] hover:bg-[#F5F2ED] text-[11px] font-medium font-serif italic text-[#2D3A2C] rounded-full text-center cursor-pointer transition duration-150"
              >
                Converse AI
              </button>
              <button
                onClick={() => onPromptNavigation('games')}
                className="py-1.5 border border-[#E5E2D9] hover:bg-[#F5F2ED] text-[11px] font-medium font-serif italic text-[#2D3A2C] rounded-full text-center cursor-pointer transition duration-150"
              >
                Play Games
              </button>
            </div>
          </div>
        </div>

        {/* COLUMN 2: MIND BLOOMS ACHIEVEMENT BADGES UNLOCKED */}
        <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 space-y-4 shadow-3xs">
          <div className="flex items-center justify-between border-b border-[#E5E2D9] pb-2">
            <h3 className="font-serif font-semibold text-[#2D3A2C] text-base">Achievements ({achievements.length})</h3>
            <Award className="w-5 h-5 text-[#5F7C5D]" />
          </div>

          <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
            {achievements.length === 0 ? (
              <div className="text-center py-10">
                <span className="text-xs text-gray-400 font-medium">Verify account and complete daily tracker cycles to unlock.</span>
              </div>
            ) : (
              achievements.map(achievement => (
                <div key={achievement.id} className="flex gap-3 items-center border border-[#E5E2D9] bg-white rounded-xl p-3 hover:border-[#5F7C5D] transition duration-150">
                  <div className="w-9 h-9 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center shrink-0">
                    <span className="text-base select-none">🌿</span>
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-serif font-semibold text-[#2D3A2C] text-[13px] truncate">{achievement.name}</h5>
                    <p className="text-[10px] text-gray-500 leading-tight mt-0.5 line-clamp-2">{achievement.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
