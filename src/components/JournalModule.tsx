/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BookOpen, Search, Filter, Trash2, Calendar, Sparkles, Plus, Edit2, ListCollapse } from 'lucide-react';
import { JournalEntry, MoodCategory } from '../types';

const MOOD_EMOJIS: Record<MoodCategory, string> = {
  Happy: '😊',
  Joyful: '🌟',
  Hopeful: '🌱',
  Neutral: '🧘',
  Grateful: '🌸',
  Tired: '😴',
  Stressed: '⚡',
  Frustrated: '🌀',
  Anxious: '💭',
  Sad: '😢',
};

const SUGGESTED_TAGS = ['gratitude', 'reflection', 'nature', 'mindfulness', 'growth', 'vibe', 'evening', 'peace'];

const REFLECTION_TEMPLATES = [
  {
    name: 'Gratitude Diary ☀️',
    title: 'Daily Gratitude Alignment',
    tags: 'gratitude, mindfulness, alignment',
    mood: 'Grateful',
    content: `1. Three simple things that brought me comfort or joy today:
   - 
   - 
   - 

2. One person or connection I am thankful for and why:
   

3. A gentle lesson I took away from today:
   `
  },
  {
    name: 'Thought Unwind 🧘',
    title: 'Mental Unwinding Session',
    tags: 'peace, reflection, growth',
    mood: 'Neutral',
    content: `1. What is currently weighing on my mind or causing pressure?
   

2. Out of these items, what is fully within my actual control?
   

3. One tiny, actionable next step I can take right now to create ease:
   `
  },
  {
    name: 'Evening Review 🌙',
    title: 'Evening Solace Reflection',
    tags: 'reflection, evening, vibe',
    mood: 'Hopeful',
    content: `1. What went well today? What brought alignment and clarity?
   

2. How did I nurture myself during challenges or negative thought waves?
   

3. My soft intention or expectation for tomorrow's rise:
   `
  }
];

interface JournalModuleProps {
  token: string;
}

export default function JournalModule({ token }: JournalModuleProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodCategory | ''>('');
  const [tagsInput, setTagsInput] = useState('');
  const [search, setSearch] = useState('');
  const [filterMood, setFilterMood] = useState<MoodCategory | ''>('');
  
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState('What brings a steady calmness to your mind right now?');
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [autoAnalyze, setAutoAnalyze] = useState(true);

  const [activeTab, setActiveTab] = useState<'write' | 'vault'>('write');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedTitle = localStorage.getItem('mindbloom_j_draft_title');
    const savedContent = localStorage.getItem('mindbloom_j_draft_content');
    const savedMood = localStorage.getItem('mindbloom_j_draft_mood');
    const savedTags = localStorage.getItem('mindbloom_j_draft_tags');
    
    if (savedTitle) setTitle(savedTitle);
    if (savedContent) setContent(savedContent);
    if (savedMood) setMood(savedMood as MoodCategory);
    if (savedTags) setTagsInput(savedTags);
  }, []);

  // Sync draft to localStorage on edit
  useEffect(() => {
    localStorage.setItem('mindbloom_j_draft_title', title);
    localStorage.setItem('mindbloom_j_draft_content', content);
    localStorage.setItem('mindbloom_j_draft_mood', mood);
    localStorage.setItem('mindbloom_j_draft_tags', tagsInput);
  }, [title, content, mood, tagsInput]);

  const fetchJournals = async () => {
    try {
      const qParams = new URLSearchParams();
      if (search) qParams.append('search', search);
      if (filterMood) qParams.append('filterMood', filterMood);

      const res = await fetch(`/api/journal?${qParams.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setEntries(data.entries || []);
      }
    } catch {
      setError('Could not retrieve private journals.');
    }
  };

  const fetchPrompt = async () => {
    setLoadingPrompt(true);
    try {
      const res = await fetch('/api/journal/prompt', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.prompt) setCurrentPrompt(data.prompt);
    } catch {
      // safe fallback loaded
    } finally {
      setLoadingPrompt(false);
    }
  };

  useEffect(() => {
    fetchJournals();
  }, [token, search, filterMood]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Journal message content can not be blank.');
      return;
    }
    setError('');
    setSuccess('');
    setLoadingSubmit(true);

    try {
      const parsedTags = tagsInput
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(t => t.length > 0);

      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          content,
          moodCategory: mood || undefined,
          tags: parsedTags,
          autoAnalyze
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to file your journal reflection.');
        setLoadingSubmit(false);
        return;
      }

      setSuccess('Healing journal entries written successfully!');
      setTitle('');
      setContent('');
      setMood('');
      setTagsInput('');
      localStorage.removeItem('mindbloom_j_draft_title');
      localStorage.removeItem('mindbloom_j_draft_content');
      localStorage.removeItem('mindbloom_j_draft_mood');
      localStorage.removeItem('mindbloom_j_draft_tags');
      fetchJournals();
      setActiveTab('vault');
    } catch {
      setError('Connection timeout when saving.');
    } finally {
      setLoadingSubmit(false);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to discard this private reflection?')) return;
    try {
      const res = await fetch(`/api/journal/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchJournals();
      }
    } catch {
      setError('Failed to erase log.');
    }
  };

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-2xl p-4 sm:p-6 space-y-6 shadow-xs max-w-4xl mx-auto text-[#2D3A2C]">
      
      {/* TABS SWITCH SECTION */}
      <div className="flex justify-between items-center border-b border-[#E5E2D9] pb-3 flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-serif text-[#2D3A2C] flex items-center gap-2 font-medium">
            <BookOpen className="w-5 h-5 text-[#5F7C5D]" /> Private Journal Vault
          </h2>
          <p className="text-xs text-gray-500">Unwind and explore thoughts on paper safely with AI evaluation.</p>
        </div>

        <div className="flex gap-1.5 p-1 bg-[#F5F2ED] border border-[#E5E2D9] rounded-full text-xs font-semibold shrink-0">
          <button
            onClick={() => setActiveTab('write')}
            className={`px-4 py-1.5 rounded-full transition-all cursor-pointer font-serif italic ${activeTab === 'write' ? 'bg-[#5F7C5D] text-white shadow-xs' : 'text-[#2D3A2C]/70 hover:text-[#2D3A2C]'}`}
          >
            Reflect Now
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`px-4 py-1.5 rounded-full transition-all cursor-pointer font-serif italic ${activeTab === 'vault' ? 'bg-[#5F7C5D] text-white shadow-xs' : 'text-[#2D3A2C]/70 hover:text-[#2D3A2C]'}`}
          >
            Review Vault ({entries.length})
          </button>
        </div>
      </div>

      {error && <div className="text-xs bg-rose-50 text-rose-700 p-2.5 rounded-xl border border-rose-100">{error}</div>}
      {success && <div className="text-xs bg-[#F5F2ED] text-[#5F7C5D] p-2.5 rounded-xl border border-[#E5E2D9] font-serif italic font-medium">{success}</div>}

      {/* VIEWS: WRITE REFLECTION */}
      {activeTab === 'write' && (
        <div className="space-y-6">
          
          {/* AI suggestion prompt box */}
          <div className="bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl p-4 flex flex-col sm:flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] text-[#5F7C5D] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#5F7C5D]" /> Live AI Suggested Prompt
              </span>
              <p className="text-sm font-serif italic text-[#2D3A2C] leading-relaxed">
                "{currentPrompt}"
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setContent(prev => {
                    const separator = prev ? '\n\n' : '';
                    return `${prev}${separator}> Prompt Reflection Target: ${currentPrompt}\n\n`;
                  });
                  setSuccess('Prompt inserted into your editor canvas below! ✍️');
                  setTimeout(() => setSuccess(''), 3000);
                }}
                className="text-[11px] font-sans font-medium text-white bg-[#5F7C5D] hover:bg-[#4E674C] px-3.5 py-1.5 rounded-full transition cursor-pointer flex items-center gap-1.5 shadow-3xs"
              >
                <Plus className="w-3 h-3" /> Start Writing
              </button>
              <button
                 onClick={fetchPrompt}
                 disabled={loadingPrompt}
                 className="text-[11px] font-serif italic text-[#5F7C5D] bg-[#FDFCF9] border border-[#E5E2D9] hover:bg-[#F5F2ED] px-3.5 py-1.5 rounded-full transition cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
              >
                {loadingPrompt ? 'Reflecting...' : 'New Prompt'}
              </button>
            </div>
          </div>

          {/* Quick templates segment for writer's block */}
          <div className="bg-white border border-[#E5E2D9] rounded-xl p-4 space-y-2.5 shadow-3xs">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#5F7C5D]" /> Instant Therapeutic Templates
            </span>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {REFLECTION_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.name}
                  type="button"
                  onClick={() => {
                    setTitle(tmpl.title);
                    setContent(tmpl.content);
                    if (tmpl.mood) setMood(tmpl.mood as MoodCategory);
                    if (tmpl.tags) setTagsInput(tmpl.tags);
                    setSuccess(`Applied "${tmpl.name}" starter canvas! Fill out the prompts at your own pace. 🌱`);
                    setTimeout(() => setSuccess(''), 4000);
                  }}
                  className="px-3.5 py-1.5 bg-[#FDFCF9] hover:bg-[#F5F2ED] border border-[#E5E2D9] hover:border-gray-400 rounded-full text-xs font-serif italic text-[#2D3A2C] transition cursor-pointer flex items-center gap-1.5 shadow-3xs"
                >
                  <Plus className="w-3 h-3 text-[#5F7C5D]" /> {tmpl.name}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-serif font-medium text-gray-550">Reflection Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Find Harmony in the Forest Walk"
                  className="w-full px-3.5 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm focus:outline-hidden focus:border-[#5F7C5D] text-[#2D3A2C]"
                />
              </div>

              {/* GORGEOUS EMOTIONAL EMOJI SELECTOR GRID */}
              <div className="space-y-2">
                <label className="text-xs font-serif font-medium text-gray-550 block">How are you feeling right now? (Select associated state)</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(MOOD_EMOJIS) as Array<MoodCategory>).map((mKey) => {
                    const isSelected = mood === mKey;
                    return (
                      <button
                        key={mKey}
                        type="button"
                        onClick={() => setMood(isSelected ? '' : mKey)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-serif border transition cursor-pointer flex items-center gap-2 ${
                          isSelected
                            ? 'bg-[#5F7C5D] border-[#5F7C5D] text-white shadow-xs'
                            : 'bg-[#FDFCF9] border-[#E5E2D9] text-[#2D3A2C] hover:bg-[#F5F2ED] hover:border-gray-300'
                        }`}
                      >
                        <span className="text-sm">{MOOD_EMOJIS[mKey]}</span>
                        <span>{mKey}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-serif font-medium text-gray-550">What is on your mind? Spill your thoughts freely...</label>
              <textarea
                required
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Let your focus flow unhindered..."
                className="w-full h-48 p-3.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm text-[#2D3A2C] focus:outline-hidden focus:border-[#5F7C5D] leading-relaxed font-serif"
              />
              
              {/* TELEMTRY ESTIMATION FOOTER */}
              <div className="flex justify-between items-center text-[10px] text-gray-400 font-sans px-1 pt-1.5 flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <span><strong>{content.length}</strong> characters</span>
                  <span className="text-[#E5E2D9]">•</span>
                  <span><strong>{content.trim() ? content.trim().split(/\s+/).length : 0}</strong> words</span>
                  <span className="text-[#E5E2D9]">•</span>
                  <span>Estimated reading duration: ~{Math.ceil((content.trim() ? content.trim().split(/\s+/).length : 0) / 200)} min</span>
                </div>
                <div className="text-[10px] text-[#5F7C5D] font-serif italic flex items-center gap-1 bg-[#F5F2ED] px-2.5 py-0.5 rounded-full border border-[#E5E2D9]">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#5F7C5D] animate-ping" />
                  Saved Draft
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-2">
                <label className="text-xs font-serif font-medium text-[#2D3A2C] block">Tag Markers</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  placeholder="e.g. evening, relationships, growth"
                  className="w-full px-3 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-xs focus:outline-hidden focus:border-[#5F7C5D] text-[#2D3A2C]"
                />
                
                {/* QUICK TAG SUGGESTIONS CHIPS */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="text-[9.5px] text-gray-400 font-bold uppercase tracking-wider mr-1 mt-1">Quick click tags:</span>
                  {SUGGESTED_TAGS.map(t => {
                    const isActive = tagsInput.split(',').map(tag => tag.trim().toLowerCase()).includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          const tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag);
                          if (tags.some(tag => tag.toLowerCase() === t)) {
                            setTagsInput(tags.filter(tag => tag.toLowerCase() !== t).join(', '));
                          } else {
                            tags.push(t);
                            setTagsInput(tags.join(', '));
                          }
                        }}
                        className={`text-[9px] px-2.5 py-0.5 rounded-full border transition cursor-pointer font-sans ${
                          isActive
                            ? 'bg-[#5F7C5D]/10 text-[#5F7C5D] border-[#5F7C5D]'
                            : 'bg-[#FDFCF9] border-[#E5E2D9] text-[#2D3A2C]/60 hover:border-gray-500'
                        }`}
                      >
                        #{t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 sm:pt-6">
                <input
                  type="checkbox"
                  id="auto-analyze"
                  checked={autoAnalyze}
                  onChange={e => setAutoAnalyze(e.target.checked)}
                  className="accent-[#5F7C5D] cursor-pointer w-4 h-4"
                />
                <label htmlFor="auto-analyze" className="text-xs font-sans text-gray-500 cursor-pointer select-none">
                  Trigger server-side AI evaluation on submission
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingSubmit}
              className="w-full py-4 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] font-medium text-sm rounded-full transition cursor-pointer font-serif italic shadow-3xs disabled:opacity-50"
            >
              {loadingSubmit ? 'AI Reviewing and Filing...' : 'Seal & Secure Reflection'}
            </button>

          </form>
        </div>
      )}

      {/* VIEWS: JOURNAL VAULT LISTING */}
      {activeTab === 'vault' && (
        <div className="space-y-6">
          
          {/* filters, tags & searches */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search text keywords or tag identifiers..."
                className="w-full pl-9 pr-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-xs focus:outline-hidden text-[#2D3A2C]"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterMood}
                onChange={e => setFilterMood(e.target.value as MoodCategory | '')}
                className="px-3.5 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-xs text-gray-650 focus:outline-hidden cursor-pointer"
              >
                <option value="">All Associated states</option>
                <option value="Happy">Happy</option>
                <option value="Neutral">Neutral</option>
                <option value="Stressed">Stressed</option>
                <option value="Sad">Sad</option>
              </select>
            </div>
          </div>

          {entries.length === 0 ? (
            <div className="text-center py-16 space-y-3 border border-dashed border-[#E5E2D9] rounded-2xl bg-[#FDFCF9]">
              <p className="text-sm text-gray-500 font-serif italic">Perfect alignment: Your search filters returned zero matching reflections.</p>
            </div>
          ) : (
            <div className="space-y-5 max-h-[500px] overflow-y-auto pr-1">
              {entries.map(entry => (
                <div key={entry.id} className="border border-[#E5E2D9] rounded-xl p-5 hover:border-[#5F7C5D] transition space-y-4 bg-[#FDFCF9] shadow-3xs">
                  
                  {/* header identifiers */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2D9] pb-2">
                    <div className="space-y-0.5 animate-fade-in">
                      <h4 className="font-serif font-semibold text-[#2D3A2C] text-base leading-snug">{entry.title}</h4>
                      <span className="text-[10px] text-[#2D3A2C]/60 font-medium uppercase tracking-wider flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(entry.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {entry.moodCategory && (
                        <span className="px-2.5 py-0.5 text-[9.5px] bg-[#F5F2ED] text-[#5F7C5D] font-serif italic border border-[#E5E2D9] rounded-full uppercase tracking-wider">
                          {entry.moodCategory}
                        </span>
                      )}
                      <button
                        onClick={() => deleteEntry(entry.id)}
                        className="p-1.5 text-gray-400 hover:text-rose-605 hover:bg-rose-50 rounded-lg cursor-pointer transition"
                        title="Delete journal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* actual content text */}
                  <div>
                    <p className="text-sm text-[#2D3A2C] whitespace-pre-line leading-relaxed italic border-l-2 border-[#5F7C5D] pl-4 font-serif">
                      {entry.content.length > 250 && !expandedEntries.has(entry.id)
                        ? `"${entry.content.slice(0, 250)}..."`
                        : `"${entry.content}"`}
                    </p>
                    {entry.content.length > 250 && (
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedEntries(prev => {
                            const next = new Set(prev);
                            if (next.has(entry.id)) {
                              next.delete(entry.id);
                            } else {
                              next.add(entry.id);
                            }
                            return next;
                          });
                        }}
                        className="text-xs text-[#5F7C5D] hover:text-[#4E674C] font-serif italic mt-1.5 ml-4 focus:outline-hidden inline-flex items-center gap-1 cursor-pointer font-semibold"
                      >
                        {expandedEntries.has(entry.id) ? 'Show Less ✦' : 'Read Full Reflection ✦'}
                      </button>
                    )}
                  </div>

                  {/* tags */}
                  {entry.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {entry.tags.map(t => (
                        <span key={t} className="text-[9.5px] font-medium text-[#2D3A2C]/80 hover:text-[#5F7C5D] bg-[#F5F2ED] border border-[#E5E2D9] px-2.5 py-0.5 rounded-full cursor-pointer transition">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* AI diagnostic block (Evaluation bullet) */}
                  {(entry.aiSummary || entry.aiSentiment || entry.aiReflection) && (
                    <div className="bg-[#F5F2ED]/60 border border-[#E5E2D9] rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2 border-b border-[#E5E2D9]/60 pb-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#5F7C5D]" />
                        <span className="text-xs font-serif font-medium text-[#2D3A2C] italic">MindBloom AI Insights</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        {entry.aiSummary && (
                          <div className="space-y-0.5">
                            <span className="font-serif italic font-semibold text-[#5F7C5D] block">Therapeutic Summary:</span>
                            <p className="text-gray-600 leading-relaxed italic">"{entry.aiSummary}"</p>
                          </div>
                        )}
                        {entry.aiReflection && (
                          <div className="space-y-0.5">
                            <span className="font-serif italic font-semibold text-[#5F7C5D] block">Compassionate Prompt Suggestion:</span>
                            <p className="text-gray-600 leading-relaxed">"{entry.aiReflection}"</p>
                          </div>
                        )}
                      </div>

                      {entry.aiSentiment && (
                        <div className="pt-1.5 text-[9.5px] text-[#5F7C5D] font-medium uppercase tracking-wider flex items-center gap-1 bg-white border border-[#E5E2D9] px-2.5 py-1 rounded-full w-max">
                          Sentiment Index: {entry.aiSentiment}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
