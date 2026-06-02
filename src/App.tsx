/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import WelcomeHero from './components/WelcomeHero';
import AuthModal from './components/AuthModal';
import Layout from './components/Layout';
import MoodModule from './components/MoodModule';
import JournalModule from './components/JournalModule';
import ChatModule from './components/ChatModule';
import GamesModule from './components/GamesModule';
import DashboardModule from './components/DashboardModule';
import NotificationsModule from './components/NotificationsModule';
import AdminModule from './components/AdminModule';
import { User, Achievement } from './types';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('mindbloom_token'));
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'mood' | 'journal' | 'chat' | 'games' | 'reminders' | 'admin'>('dashboard');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isHomeView, setIsHomeView] = useState(!localStorage.getItem('mindbloom_token'));

  // Aggregated profile analytics state
  const [stats, setStats] = useState({
    avgMood: 7.0,
    wellnessScore: 75,
    streak: 1,
    journalCount: 0,
    moodCount: 0,
    chatCount: 0,
    gamesPlayed: 0,
    aiInsight: "Log daily checkpoints to start insight flow."
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  // Validate active login session & retrieve aggregates
  const validateSession = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setAchievements(data.achievements || []);
        fetchDashboardStats();
      } else {
        // stale session
        handleLogout();
      }
    } catch {
      // offline / mock login
      setUser({
        id: 'google-user-bloom',
        email: 'wellness.pilot@gmail.com',
        isAdmin: false,
        isVerified: true,
        createdAt: new Date().toISOString()
      });
    }
  };

  const fetchDashboardStats = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/dashboard/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      }
    } catch {
      // mock / offline metrics defaults stay
    }
  };

  const handleAuthSuccess = (savedToken: string, loggedUser: any) => {
    localStorage.setItem('mindbloom_token', savedToken);
    setToken(savedToken);
    setUser(loggedUser);
    setShowAuthModal(false);
    setIsHomeView(false);
    setActiveTab('dashboard');
    setTimeout(() => {
      validateSession();
    }, 150);
  };

  const handleLogout = () => {
    localStorage.removeItem('mindbloom_token');
    setToken(null);
    setUser(null);
    setIsHomeView(true);
    setActiveTab('dashboard');
  };

  useEffect(() => {
    if (token) {
      validateSession();
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-[#FDFCF9] flex flex-col font-sans text-[#2D3A2C] transition-colors duration-250">
      
      {/* GLOBAL BANNER/MENU OVERLAY FOR ANONYMOUS USERS */}
      {isHomeView ? (
        <div className="flex-1 flex flex-col">
          {/* Header Bar */}
          <header className="bg-[#FDFCF9] border-b border-[#E5E2D9] py-3.5 px-4 sm:px-8 flex justify-between items-center sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-[#5F7C5D] rounded-full flex items-center justify-center">
                <div className="w-3.5 h-3.5 border border-white rounded-full opacity-85"></div>
              </div>
              <span className="font-serif font-medium text-[#2D3A2C] text-xl tracking-tight">MindBloom</span>
            </div>
            
            <button
              onClick={() => {
                setShowAuthModal(true);
              }}
              className="px-5 py-2.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] rounded-full text-xs font-serif italic transition cursor-pointer shadow-2xs"
            >
              Access Sanctuary
            </button>
          </header>

          {/* MAIN WELCOME HERO */}
          <main className="flex-1">
            <WelcomeHero
              onGetStarted={() => {
                setShowAuthModal(true);
              }}
              onTalkToAI={() => {
                setShowAuthModal(true);
              }}
            />
          </main>

          {/* LAUNCH PRESET AUTH MODAL DIALOG */}
          {showAuthModal && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="relative w-full max-w-md">
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="absolute right-4 top-4 text-gray-400 hover:text-gray-700 text-sm font-semibold cursor-pointer z-50"
                >
                  ✕ Close
                </button>
                <AuthModal onAuthSuccess={handleAuthSuccess} />
              </div>
            </div>
          )}
        </div>
      ) : (
        /* CORE AUTHENTICATED SaaS INTERFACES WRAPPED IN CALMING ZEN PLATFORM LAYOUT */
        <Layout
          currentTab={activeTab}
          onSelectTab={setActiveTab}
          userEmail={user?.email || 'wellness.anchor@domain.com'}
          isAdminUser={user?.isAdmin || false}
          onLogout={handleLogout}
        >
          <div className="space-y-6">
            {activeTab === 'dashboard' && (
              <DashboardModule
                token={token || ''}
                stats={stats}
                achievements={achievements}
                onPromptNavigation={(destTab) => setActiveTab(destTab)}
              />
            )}

            {activeTab === 'mood' && (
              <MoodModule
                token={token || ''}
                onRefreshStats={fetchDashboardStats}
              />
            )}

            {activeTab === 'journal' && (
              <JournalModule token={token || ''} />
            )}

            {activeTab === 'chat' && (
              <ChatModule token={token || ''} />
            )}

            {activeTab === 'games' && (
              <GamesModule
                onLogScore={async (log) => {
                  if (!token) return;
                  try {
                    const res = await fetch('/api/games/log', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                      },
                      body: JSON.stringify(log)
                    });
                    if (res.ok) {
                      validateSession();
                    }
                  } catch {
                    // offline fallback
                  }
                }}
                bestScores={[]}
              />
            )}

            {activeTab === 'reminders' && (
              <NotificationsModule token={token || ''} />
            )}

            {activeTab === 'admin' && (
              <AdminModule token={token || ''} />
            )}
          </div>
        </Layout>
      )}

    </div>
  );
}
