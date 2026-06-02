/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, AlertTriangle, RefreshCw, Volume2, ArrowDownCircle, Heart, Phone } from 'lucide-react';
import { ChatMessage } from '../types';

interface ChatModuleProps {
  token: string;
}

export default function ChatModule({ token }: ChatModuleProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [speechActiveId, setSpeechActiveId] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/chat', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(data.history || []);
      }
    } catch {
      setError('Could not retrieve assistant history.');
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [token]);

  // Handle scrolling to bottom on new messages
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const messageText = input.trim();
    if (!messageText) return;

    setError('');
    setInput('');
    setLoading(true);

    // Optimized optimistic user message render
    const optimisticUserMsg: ChatMessage = {
      id: 'optimistic-user-' + Date.now(),
      userId: 'temp',
      role: 'user',
      content: messageText,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, optimisticUserMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: messageText })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Bloom AI companion experienced a momentary disconnect.');
        setLoading(false);
        return;
      }

      // Append actual responses from server
      setMessages(prev => {
        // filter out optimistic message to avoid duplicate ids
        const clean = prev.filter(m => m.id !== optimisticUserMsg.id);
        return [...clean, optimisticUserMsg, data.entry];
      });
    } catch {
      setError('Connection timeout. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  // Browser-native Text-To-Speech Synthesis helper
  const speakText = (text: string, id: string) => {
    if ('speechSynthesis' in window) {
      if (speechActiveId === id) {
        window.speechSynthesis.cancel();
        setSpeechActiveId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const cleanString = text.replace(/[*#`_]/g, ''); // strip markdown descriptors before uttering
      const utterance = new SpeechSynthesisUtterance(cleanString);
      utterance.onend = () => setSpeechActiveId(null);
      utterance.onerror = () => setSpeechActiveId(null);
      setSpeechActiveId(id);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Speech synthesis is not supported on this device/browser.');
    }
  };

  const clearSession = () => {
    if (confirm('Clear the current therapeutic chatting log?')) {
      setMessages([]);
    }
  };

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs max-w-4xl mx-auto flex flex-col h-[580px] text-[#2D3A2C]">
      
      {/* COMPANION INFO BAR */}
      <div className="flex justify-between items-center border-b border-[#E5E2D9] pb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-xl font-bold">
              🌸
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#5F7C5D] border-2 border-[#FDFCF9]"></span>
          </div>
          <div>
            <h3 className="font-serif font-semibold text-[#2D3A2C] text-sm leading-tight">Bloom</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">MindBloom Wellness Companion</p>
          </div>
        </div>

        <button
          onClick={clearSession}
          className="text-xs font-serif italic text-gray-500 hover:text-[#2D3A2C] hover:bg-[#F5F2ED] px-3.5 py-1.5 rounded-full border border-[#E5E2D9] cursor-pointer transition shadow-3xs"
        >
          Clear Grid
        </button>
      </div>

      {/* COMPLIANCE DISCLAIMER */}
      <div className="text-[10px] py-2 px-3 bg-[#F5F2ED] rounded-xl text-[#2D3A2C]/80 flex items-center gap-2 border border-[#E5E2D9] leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-[#5F7C5D] shrink-0" />
        <span>
          <strong>Safe Space Disclaimer:</strong> Bloom provides emotional, mindfulness, and cognitive self-help guidance. This is not a replacement for clinical psychiatric services.
        </span>
      </div>

      {/* ERROR STATUS */}
      {error && (
        <div className="text-xs bg-rose-50 text-rose-700 p-2.5 rounded-xl border border-rose-100 shrink-0 font-medium">
          {error}
        </div>
      )}

      {/* CHAT BUBBLES WINDOW */}
      <div ref={listRef} className="flex-1 overflow-y-auto space-y-4 py-2 pr-1 scroll-smooth">
        
        {/* Intro Message */}
        <div className="flex gap-2.5 items-start max-w-[80%]">
          <div className="w-7 h-7 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-xs shrink-0 select-none">
            🌸
          </div>
          <div className="space-y-1">
            <div className="bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl px-4 py-2.5 text-xs text-[#2D3A2C] leading-relaxed shadow-3xs font-serif">
              Welcome to your quiet refuge. I am Bloom. Take a full gentle breath. Re-oxygenate. Tell me, how are you navigating your thoughts or anxiety layers today?
            </div>
            <span className="text-[9px] text-gray-400 font-medium px-2">Bloom • Ambient Session</span>
          </div>
        </div>

        {messages.map(msg => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 items-start max-w-[82%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
            >
              {/* Profile Icon */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 select-none ${
                isUser ? 'bg-[#5F7C5D] text-white border border-[#E5E2D9]' : 'bg-[#F5F2ED] border border-[#E5E2D9]'
              }`}>
                {isUser ? '👤' : '🌸'}
              </div>

              {/* Msg Content Box */}
              <div className="space-y-1">
                <div className={`rounded-xl px-4 py-3 text-xs leading-relaxed shadow-3xs border ${
                  isUser
                    ? 'bg-[#5F7C5D] border-[#E5E2D9] text-white rounded-tr-xs'
                    : msg.isCrisis
                    ? 'bg-rose-50 border-rose-200 text-rose-800 font-medium'
                    : 'bg-[#F5F2ED] border border-[#E5E2D9] text-[#2D3A2C] rounded-tl-xs font-serif'
                }`}>
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>

                <div className={`flex items-center gap-2 px-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <span className="text-[9px] text-gray-400 font-medium">
                    {isUser ? 'You' : 'Bloom'} • {new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  
                  {/* Speaker synthesizer icon for AI messages */}
                  {!isUser && (
                    <button
                      onClick={() => speakText(msg.content, msg.id)}
                      className={`p-1 rounded-full transition cursor-pointer ${
                        speechActiveId === msg.id
                          ? 'bg-[#F5F2ED] text-[#5F7C5D]'
                          : 'text-gray-400 hover:text-[#5F7C5D] hover:bg-[#F5F2ED]'
                      }`}
                      title={speechActiveId === msg.id ? "Mute statement" : "Hear audio vocalization"}
                    >
                      <Volume2 className={`w-3 h-3 ${speechActiveId === msg.id ? 'animate-bounce' : ''}`} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* LOADING INDICATOR BUBBLE */}
        {loading && (
          <div className="flex gap-2.5 items-center max-w-[70%]">
            <div className="w-7 h-7 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-xs shrink-0 select-none">
              🌸
            </div>
            <div className="bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl px-4 py-2 text-xs text-gray-400 font-medium tracking-wide italic flex items-center gap-1.5 animate-pulse font-serif">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#5F7C5D]" /> Bloom is reflecting...
            </div>
          </div>
        )}

      </div>

      {/* INTERACTIVE MASSAGE COMPOSER */}
      <form onSubmit={handleSendMessage} className="border-t border-[#E5E2D9] pt-3 flex gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="State your worries, or ask: 'Give me a 5-minute calm meditation step...'"
          className="flex-1 px-4 py-3 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-xs focus:outline-hidden focus:border-[#5F7C5D] text-[#2D3A2C]"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="w-11 h-11 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-xl flex items-center justify-center transition cursor-pointer disabled:opacity-50 shadow-xs shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
}
