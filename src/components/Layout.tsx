/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode, useState } from 'react';
import { Home, Smile, BookOpen, MessageCircle, Brain, Bell, Shield, LogOut, ChevronRight, Menu, X, Clipboard } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  currentTab: 'dashboard' | 'mood' | 'journal' | 'chat' | 'games' | 'reminders' | 'admin';
  onSelectTab: (tab: 'dashboard' | 'mood' | 'journal' | 'chat' | 'games' | 'reminders' | 'admin') => void;
  userEmail: string;
  isAdminUser: boolean;
  onLogout: () => void;
}

export default function Layout({ children, currentTab, onSelectTab, userEmail, isAdminUser, onLogout }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'mood', label: 'Mood Log', icon: Smile },
    { id: 'journal', label: 'Journal Space', icon: BookOpen },
    { id: 'chat', label: 'AI Support Chat', icon: MessageCircle },
    { id: 'games', label: 'Cognitive Arcade', icon: Brain },
    { id: 'reminders', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#FDFCF9] text-[#2D3A2C] font-sans">
      
      {/* MOBILE HEADER NAVIGATION */}
      <header className="md:hidden bg-[#FDFCF9] border-b border-[#E5E2D9] px-4 py-3 flex justify-between items-center sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#5F7C5D] rounded-full flex items-center justify-center">
            <div className="w-3 h-3 border border-white rounded-full opacity-80"></div>
          </div>
          <span className="font-serif font-medium text-[#2D3A2C] tracking-tight text-lg">MindBloom</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectTab('reminders')}
            className="p-1.5 text-gray-500 hover:text-[#5F7C5D] hover:bg-[#F5F2ED] rounded-lg cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-gray-500 hover:text-[#5F7C5D] hover:bg-[#F5F2ED] rounded-lg cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE MENU NAV DRAWER OVERLAY */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-3xs z-30 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="absolute left-0 top-0 bottom-0 w-64 bg-[#FDFCF9] p-5 flex flex-col justify-between border-r border-[#E5E2D9] shadow-2xl animate-slide-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-[#E5E2D9] pb-3">
                <div className="w-7 h-7 bg-[#5F7C5D] rounded-full flex items-center justify-center">
                  <div className="w-3.5 h-3.5 border border-white rounded-full opacity-80"></div>
                </div>
                <span className="font-serif font-medium text-[#2D3A2C] text-xl tracking-tight">MindBloom</span>
              </div>

              <div className="space-y-1.5">
                {menuItems.map(item => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectTab(item.id as any);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
                        isActive
                          ? 'bg-[#5F7C5D] text-[#FDFCF9] font-serif italic'
                          : 'text-[#2D3A2C] opacity-75 hover:opacity-100 hover:bg-[#F5F2ED]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FDFCF9]' : 'text-[#5F7C5D]'}`} />
                      {item.label}
                    </button>
                  );
                })}

                {isAdminUser && (
                  <button
                    onClick={() => {
                      onSelectTab('admin');
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
                      currentTab === 'admin'
                        ? 'bg-[#5F7C5D] text-[#FDFCF9] font-serif italic'
                        : 'text-[#2D3A2C] opacity-75 hover:opacity-100 hover:bg-[#F5F2ED]'
                    }`}
                  >
                    <Shield className="w-4 h-4 shrink-0 text-[#FDFCF9]" /> Control Center
                  </button>
                )}
              </div>
            </div>

            <div className="border-t border-[#E5E2D9] pt-3 space-y-3">
              <div className="min-w-0 px-2">
                <p className="text-[9px] text-[#2D3A2C] opacity-40 font-bold uppercase tracking-widest">Sanctuary Profile</p>
                <p className="text-xs text-[#2D3A2C] font-bold truncate">{userEmail}</p>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-[13px] font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" /> Depart Sanctuary
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP PERMANENT SIDEBAR RAIL */}
      <aside className="hidden md:flex md:w-64 bg-[#FDFCF9] border-r border-[#E5E2D9] p-6 flex-col justify-between shrink-0 sticky top-0 h-screen z-10">
        <div className="space-y-8">
          {/* Logo brand */}
          <div className="flex items-center gap-2 border-b border-[#E5E2D9] pb-4">
            <div className="w-8 h-8 bg-[#5F7C5D] rounded-full flex items-center justify-center shadow-xs">
              <div className="w-4 h-4 border border-white rounded-full opacity-80"></div>
            </div>
            <div>
              <span className="font-serif font-medium text-[#2D3A2C] tracking-tight text-xl leading-tight block">MindBloom</span>
              <span className="text-[9px] text-[#5F7C5D] font-bold tracking-widest uppercase block mt-1 font-sans">Wellness Sanctuary</span>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="space-y-1.5">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#5F7C5D] text-white font-serif italic'
                      : 'text-[#2D3A2C] opacity-75 hover:opacity-100 hover:bg-[#F5F2ED]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-white' : 'text-[#5F7C5D]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-white shrink-0" />}
                </button>
              );
            })}

            {isAdminUser && (
              <button
                onClick={() => onSelectTab('admin')}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
                  currentTab === 'admin'
                    ? 'bg-[#5F7C5D] text-white font-serif italic'
                    : 'text-[#2D3A2C] opacity-75 hover:opacity-100 hover:bg-[#F5F2ED]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-4.5 h-4.5 text-[#5F7C5D] shrink-0" />
                  <span>Control Center</span>
                </div>
                {currentTab === 'admin' && <ChevronRight className="w-3.5 h-3.5 text-white shrink-0" />}
              </button>
            )}
          </div>
        </div>

        {/* User profile footer controls */}
        <div className="border-t border-[#E5E2D9] pt-4 space-y-4">
          <div className="px-2 min-w-0">
            <p className="text-[9px] text-[#2D3A2C] opacity-40 font-bold uppercase tracking-widest">Sanctuary Profile</p>
            <p className="text-xs text-[#2D3A2C] font-bold truncate mt-0.5" title={userEmail}>
              {userEmail}
            </p>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-bold text-rose-700 hover:bg-rose-50/70 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-700 shrink-0" /> Depart Sanctuary
          </button>
        </div>
      </aside>

      {/* CORE DISPLAY STAGE CONTAINER */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl mx-auto w-full animate-fade-in pb-16 md:pb-8">
        {children}
      </main>

    </div>
  );
}
