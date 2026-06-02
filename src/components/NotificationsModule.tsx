/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Bell, BellRing, Clipboard, Flame, Calendar, Sparkles } from 'lucide-react';

interface NotificationLog {
  id: string;
  title: string;
  message: string;
  read: boolean;
  type: 'reminder' | 'tip' | 'affirmation';
  createdAt: string;
}

interface NotificationsModuleProps {
  token: string;
}

export default function NotificationsModule({ token }: NotificationsModuleProps) {
  const [list, setList] = useState<NotificationLog[]>([]);
  const [error, setError] = useState('');

  const fetchList = async () => {
    try {
      const res = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setList(data.notifications || []);
      }
    } catch {
      setError('Could not download notification log directory.');
    }
  };

  const markAllRead = async () => {
    try {
      const res = await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchList();
      }
    } catch {
      setError('Failed to refresh reminders.');
    }
  };

  useEffect(() => {
    fetchList();
  }, [token]);

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs max-w-2xl mx-auto text-[#2D3A2C] animate-fade-in">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center border-b border-[#E5E2D9] pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center text-[#5F7C5D]">
            {list.some(n => !n.read) ? (
              <BellRing className="w-4 h-4 text-[#5F7C5D] animate-swing" />
            ) : (
              <Bell className="w-4 h-4" />
            )}
          </div>
          <div>
            <h3 className="font-serif font-semibold text-[#2D3A2C] text-sm">Reminders & Tips</h3>
            <p className="text-[10px] text-gray-400">Alerts to maintain consistent hydration, reflection, and game play.</p>
          </div>
        </div>

        {list.some(n => !n.read) && (
          <button
            onClick={markAllRead}
            className="text-[11px] font-serif italic text-[#5F7C5D] bg-[#F5F2ED] border border-[#E5E2D9] hover:bg-[#E5E2D9] px-3.5 py-1.5 rounded-full transition cursor-pointer font-medium"
          >
            Mark all read
          </button>
        )}
      </div>

      {error && <div className="text-xs bg-rose-50 text-rose-700 p-2 rounded-lg border border-rose-100">{error}</div>}

      {/* ITEMS LIST */}
      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
        {list.length === 0 ? (
          <div className="text-center py-10 font-serif italic text-gray-500">
            <span className="text-xs font-medium h-24 flex items-center justify-center">Reminders dashboard completely cleared!</span>
          </div>
        ) : (
          list.map(item => (
            <div
              key={item.id}
              className={`border border-[#E5E2D9] rounded-xl p-3.5 transition flex gap-3.5 items-start ${
                item.read 
                  ? 'bg-[#FDFCF9] opacity-75' 
                  : 'bg-[#F5F2ED]/60 border-l-3 border-l-[#5F7C5D]'
              }`}
            >
              <div className="w-7 h-7 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] flex items-center justify-center shrink-0 text-xs">
                {item.type === 'tip' ? '💡' : item.type === 'affirmation' ? '✨' : '⏰'}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-1.5 justify-between">
                  <h5 className="font-serif font-semibold text-[#2D3A2C] text-xs leading-none">{item.title}</h5>
                  <span className="text-[9px] text-gray-400 font-medium">
                    {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">{item.message}</p>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
