/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smile, Frown, Plus, Edit2, Trash2, Calendar, Clipboard, CheckSquare, Heart, Clock } from 'lucide-react';
import { MoodCategory } from '../types';

interface MoodLog {
  id: string;
  score: number;
  category: MoodCategory;
  activities: string[];
  notes: string;
  createdAt: string;
}

interface MoodModuleProps {
  token: string;
  onRefreshStats: () => void;
}

const CATEGORY_CHIPS: { name: MoodCategory; emoji: string; bg: string; text: string; border: string }[] = [
  { name: 'Happy', emoji: '☀️', bg: 'bg-[#F5F2ED]', text: 'text-[#5F7C5D]', border: 'border-[#E5E2D9]' },
  { name: 'Joyful', emoji: '🌸', bg: 'bg-[#F5F2ED]', text: 'text-[#5F7C5D]', border: 'border-[#E5E2D9]' },
  { name: 'Hopeful', emoji: '🌱', bg: 'bg-[#F5F2ED]', text: 'text-[#5F7C5D]', border: 'border-[#E5E2D9]' },
  { name: 'Grateful', emoji: '💖', bg: 'bg-[#F5F2ED]', text: 'text-rose-700', border: 'border-[#E5E2D9]' },
  { name: 'Neutral', emoji: '🍃', bg: 'bg-[#FDFCF9]', text: 'text-[#2D3A2C]', border: 'border-[#E5E2D9]' },
  { name: 'Tired', emoji: '💤', bg: 'bg-[#FDFCF9]', text: 'text-gray-500', border: 'border-[#E5E2D9]' },
  { name: 'Stressed', emoji: '🌩️', bg: 'bg-[#FDFCF9]', text: 'text-[#2D3A2C]', border: 'border-amber-400' },
  { name: 'Frustrated', emoji: '🔥', bg: 'bg-[#FDFCF9]', text: 'text-[#2D3A2C]', border: 'border-red-400' },
  { name: 'Anxious', emoji: '🌪️', bg: 'bg-[#FDFCF9]', text: 'text-[#2D3A2C]', border: 'border-orange-400' },
  { name: 'Sad', emoji: '🌧️', bg: 'bg-[#FDFCF9]', text: 'text-[#2D3A2C]', border: 'border-blue-400' },
];

const PRESET_ACTIVITIES = ['Exercise', 'Work/Office', 'Study', 'Outdoors Walk', 'Meditation', 'Healthy Meal', 'Rest/Naps', 'Socializing', 'Reading', 'Hobbies'];

export default function MoodModule({ token, onRefreshStats }: MoodModuleProps) {
  const [entries, setEntries] = useState<MoodLog[]>([]);
  const [score, setScore] = useState(7);
  const [category, setCategory] = useState<MoodCategory>('Neutral');
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewTab, setViewTab] = useState<'log' | 'history' | 'analytics'>('log');

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/mood', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setEntries(data.entries || []);
      }
    } catch {
      setError('Could not retrieve mood logs directory');
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [token]);

  const toggleActivity = (act: string) => {
    setSelectedActivities(prev =>
      prev.includes(act) ? prev.filter(a => a !== act) : [...prev, act]
    );
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const url = isEditing ? `/api/mood/${isEditing}` : '/api/mood';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          score,
          category,
          activities: selectedActivities,
          notes
        })
      });

      if (!res.ok) {
        const d = await res.json();
        setError(d.error || 'Failed to submit log entry.');
        return;
      }

      setSuccess(isEditing ? 'Mood entry updated!' : 'Daily mood logged safely 🌸');
      setScore(7);
      setCategory('Neutral');
      setSelectedActivities([]);
      setNotes('');
      setIsEditing(null);
      fetchLogs();
      onRefreshStats();
      setViewTab('history');
    } catch {
      setError('Connection interrupted during submission.');
    }
  };

  const startEdit = (log: MoodLog) => {
    setIsEditing(log.id);
    setScore(log.score);
    setCategory(log.category);
    setSelectedActivities(log.activities);
    setNotes(log.notes);
    setViewTab('log');
  };

  const deleteEntry = async (id: string) => {
    if (!confirm('Are you sure you want to remove this mood entry log?')) return;
    try {
      const res = await fetch(`/api/mood/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess('Entry deleted!');
        fetchLogs();
        onRefreshStats();
      }
    } catch {
      setError('Deletion aborted.');
    }
  };

  const getScoreColor = (sc: number) => {
    if (sc >= 8) return 'text-[#5F7C5D] bg-[#F5F2ED] border-[#E5E2D9]';
    if (sc >= 5) return 'text-[#5F7C5D] bg-[#F5F2ED] border-[#E5E2D9]';
    if (sc >= 3) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-rose-700 bg-rose-50 border-rose-200';
  };

  // SVG Chart Computations (Responsive & super sturdy!)
  const chartCoordinates = () => {
    const sorted = [...entries].reverse().slice(-7); // Last 7 metrics
    if (sorted.length === 0) return '';
    const intervalX = 350 / (sorted.length > 1 ? sorted.length - 1 : 1);
    return sorted.map((item, i) => {
      const x = i * intervalX + 25;
      const y = 140 - (item.score / 10) * 110; // y axis is inverted in SVGs
      return `${x},${y}`;
    }).join(' ');
  };

  const weeklyAverage = () => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((s, e) => s + e.score, 0);
    return Number((sum / entries.length).toFixed(1));
  };

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-2xl p-4 sm:p-6 space-y-6 shadow-xs max-w-4xl mx-auto text-[#2D3A2C]">
      
      {/* TABS SWITCHER */}
      <div className="flex justify-between items-center border-b border-[#E5E2D9] pb-3 flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-serif text-[#2D3A2C] flex items-center gap-2 font-medium">
            <Heart className="w-5 h-5 text-[#5F7C5D]" /> Mood Journaling
          </h2>
          <p className="text-xs text-gray-500">Record emotional checkpoints to map healing metrics.</p>
        </div>
        
        <div className="flex gap-1.5 p-1 bg-[#F5F2ED] border border-[#E5E2D9] rounded-full text-xs font-medium">
          <button
            onClick={() => {
              setIsEditing(null);
              setViewTab('log');
            }}
            className={`px-4 py-1.5 rounded-full transition-all cursor-pointer font-serif italic ${viewTab === 'log' ? 'bg-[#5F7C5D] text-white shadow-xs' : 'text-[#2D3A2C]/70 hover:text-[#2D3A2C]'}`}
          >
            {isEditing ? 'Modify Checkpoint' : 'New Checkpoint'}
          </button>
          <button
            onClick={() => setViewTab('history')}
            className={`px-4 py-1.5 rounded-full transition-all cursor-pointer font-serif italic ${viewTab === 'history' ? 'bg-[#5F7C5D] text-white shadow-xs' : 'text-[#2D3A2C]/70 hover:text-[#2D3A2C]'}`}
          >
            History logs ({entries.length})
          </button>
          <button
            onClick={() => setViewTab('analytics')}
            className={`px-4 py-1.5 rounded-full transition-all cursor-pointer font-serif italic ${viewTab === 'analytics' ? 'bg-[#5F7C5D] text-white shadow-xs' : 'text-[#2D3A2C]/70 hover:text-[#2D3A2C]'}`}
          >
            Dashboard insights
          </button>
        </div>
      </div>

      {error && <div className="text-xs bg-rose-50 text-rose-700 p-2.5 rounded-xl border border-rose-100">{error}</div>}
      {success && <div className="text-xs bg-[#F5F2ED] text-[#5F7C5D] p-2.5 rounded-xl border border-[#E5E2D9] font-serif italic font-medium">{success}</div>}

      {/* MODULE VIEW: LOG FORM */}
      {viewTab === 'log' && (
        <form onSubmit={handleLogSubmit} className="space-y-6">
          
          {/* Mood 1-10 Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="font-serif font-medium text-[#2D3A2C]">How balanced is your mind right now?</span>
              <span className="text-xs text-[#5F7C5D] font-bold px-3 py-1 bg-[#F5F2ED] rounded-full border border-[#E5E2D9] font-serif italic">
                Score: {score} / 10
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Frown className="w-5 h-5 text-gray-400 shrink-0" />
              <input
                type="range"
                min={1}
                max={10}
                value={score}
                onChange={e => setScore(Number(e.target.value))}
                className="w-full accent-[#5F7C5D] cursor-pointer"
              />
              <Smile className="w-5 h-5 text-[#5F7C5D] shrink-0" />
            </div>
            <div className="flex justify-between text-[11px] text-gray-400 font-medium px-8">
              <span>Severe Distress (1)</span>
              <span>Fully Grounded (10)</span>
            </div>
          </div>

          {/* Categories picker */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-500 block">Select the predominant emotional state:</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {CATEGORY_CHIPS.map(chip => (
                <button
                  key={chip.name}
                  type="button"
                  onClick={() => setCategory(chip.name)}
                  className={`px-3 py-2 border rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    category === chip.name
                      ? `bg-[#5F7C5D] text-white border-[#5F7C5D] font-serif italic`
                      : 'border-[#E5E2D9] opacity-70 hover:opacity-100 hover:bg-[#F5F2ED] bg-[#FDFCF9] text-gray-650'
                  }`}
                >
                  <span className="text-sm shrink-0">{chip.emoji}</span> {chip.name}
                </button>
              ))}
            </div>
          </div>

          {/* Preset Activities multi-check */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-500 block">Which activities have fueled this state?</span>
            <div className="flex flex-wrap gap-2">
              {PRESET_ACTIVITIES.map(act => {
                const isSelected = selectedActivities.includes(act);
                return (
                   <button
                     key={act}
                     type="button"
                     onClick={() => toggleActivity(act)}
                     className={`px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer flex items-center gap-1.5 transition duration-150 ${
                       isSelected
                         ? 'bg-[#5F7C5D] border-[#5F7C5D] text-white font-serif italic'
                         : 'bg-white border-[#E5E2D9] hover:bg-[#F5F2ED] text-gray-600'
                     }`}
                   >
                    {isSelected && <span className="text-[10px]">✓</span>} {act}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Notes area */}
          <div className="space-y-1">
            <label className="text-xs font-serif font-medium text-gray-550">Checkpoint Reflections / Private Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Record tiny details such as weather, physical fatigue index, conversations..."
              className="w-full h-24 p-3 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm text-[#2D3A2C] focus:outline-hidden focus:border-[#5F7C5D]"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-3 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] font-medium text-sm rounded-full transition cursor-pointer font-serif italic"
            >
              {isEditing ? 'Save Reconfigured Checkpoint' : 'Complete Emotion Log'}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(null);
                  setScore(7);
                  setCategory('Neutral');
                  setSelectedActivities([]);
                  setNotes('');
                }}
                className="px-6 py-3 border border-[#E5E2D9] hover:bg-[#F5F2ED] rounded-full text-xs font-serif italic text-gray-650"
              >
                Cancel
              </button>
            )}
          </div>

        </form>
      )}

      {/* MODULE VIEW: HISTORY */}
      {viewTab === 'history' && (
        <div className="space-y-4">
          {entries.length === 0 ? (
            <div className="text-center py-12 space-y-2 border border-dashed border-[#E5E2D9] rounded-2xl">
              <Clipboard className="w-8 h-8 text-gray-300 mx-auto" />
              <p className="text-sm text-gray-500 font-serif italic">Your emotional record books are currently clear. Try logging above!</p>
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
              {entries.map(entry => {
                const chip = CATEGORY_CHIPS.find(c => c.name === entry.category);
                return (
                  <div
                    key={entry.id}
                    className="border border-[#E5E2D9] rounded-xl p-4 hover:border-[#5F7C5D] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F5F2ED]/20"
                  >
                    <div className="space-y-2 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 text-xs font-serif italic font-medium border rounded-lg ${getScoreColor(entry.score)}`}>
                          {entry.score} / 10
                        </span>
                        {chip && (
                          <span className={`px-2.5 py-0.5 text-xs font-medium border rounded-full bg-white ${chip.text} ${chip.border}`}>
                            {chip.emoji} {entry.category}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#2D3A2C]/60 font-medium">
                        <Clock className="w-3 h-3" />
                        {new Date(entry.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                      </div>
                    </div>

                    <div className="flex-1 space-y-1">
                      {entry.notes ? (
                        <p className="text-sm text-gray-700 italic">"{entry.notes}"</p>
                      ) : (
                        <span className="text-xs text-gray-400 italic">No notes annotated.</span>
                      )}
                      {entry.activities?.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {entry.activities.map(a => (
                            <span key={a} className="text-[9px] font-bold text-[#5F7C5D] bg-white border border-[#E5E2D9] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 pb-1 sm:pb-0 shrink-0">
                      <button
                        onClick={() => startEdit(entry)}
                        className="p-2 text-gray-450 hover:text-[#5F7C5D] hover:bg-[#F5F2ED] rounded-lg cursor-pointer"
                        title="Edit checkpoint entry"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteEntry(entry.id)}
                        className="p-2 text-gray-450 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Delete checkpoint entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODULE VIEW: ANALYTICS */}
      {viewTab === 'analytics' && (
        <div className="space-y-6">
          {entries.length < 2 ? (
            <div className="text-center py-10 bg-[#F5F2ED] rounded-xl border border-[#E5E2D9]">
              <p className="text-sm text-gray-500 max-w-sm mx-auto font-serif italic text-[#2D3A2C]">
                Need at least 2 entries to establish analytics insight flow. Add some emotion logs!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* average score meter and insight */}
              <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-serif font-semibold text-[#2D3A2C] border-b border-[#E5E2D9] pb-2">Emotional Equilibrium</h3>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] flex flex-col items-center justify-center text-[#5F7C5D] shrink-0 shadow-3xs">
                    <span className="text-2xl font-serif italic font-bold">{weeklyAverage()}</span>
                    <span className="text-[9px] font-sans font-bold uppercase tracking-wider opacity-65">Average</span>
                  </div>
                  <div className="text-xs text-gray-600 leading-relaxed font-sans">
                    Over the last checkins, your baseline resilience factor sits at <span className="font-bold text-[#5F7C5D]">{weeklyAverage()}</span>. 
                    {weeklyAverage() >= 7 ? " This means you've successfully avoided highly anxious cycles. Maintain outdoors rest habits!" : " You're moving through a series of stressful catalysts. Check in with AI companion Bloom."}
                  </div>
                </div>
              </div>

              {/* responsive SVG line graph */}
              <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-serif font-semibold text-[#2D3A2C] border-b border-[#E5E2D9] pb-2">Resilience Triggers Trend (Last 7 Logs)</h3>
                <div className="relative">
                  <svg viewBox="0 0 400 150" className="w-full h-32 overflow-visible">
                    {/* Grid lines */}
                    <line x1="20" y1="30" x2="380" y2="30" stroke="#E5E2D9" strokeDasharray="2 2" strokeWidth={1} />
                    <line x1="20" y1="85" x2="380" y2="85" stroke="#E5E2D9" strokeDasharray="2 2" strokeWidth={1} />
                    <line x1="20" y1="140" x2="380" y2="140" stroke="#2D3A2C" strokeOpacity="0.25" strokeWidth={1} />
                    
                    {/* SVG Coordinates Polyline */}
                    <polyline
                      fill="none"
                      stroke="#5F7C5D"
                      strokeWidth="3.2"
                      points={chartCoordinates()}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Coordinates Dots labels */}
                    {[...entries].reverse().slice(-7).map((e, index) => {
                      const intervalX = 350 / ([...entries].reverse().slice(-7).length > 1 ? [...entries].reverse().slice(-7).length - 1 : 1);
                      const x = index * intervalX + 25;
                      const y = 140 - (e.score / 10) * 110;
                      return (
                        <g key={e.id}>
                          <circle cx={x} cy={y} r="5" className="fill-[#FDFCF9] stroke-[#5F7C5D] stroke-2" />
                          <text x={x} y={y - 12} textAnchor="middle" className="text-[10px] font-bold fill-[#5F7C5D] font-mono">
                            {e.score}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

    </div>
  );
}
