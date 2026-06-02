/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserCheck, Shield, Trash2, Download, BarChart2, Activity, Users, AlertCircle } from 'lucide-react';

interface AdminMetrics {
  totalUsers: number;
  totalMoodLogs: number;
  totalJournalEntries: number;
  totalChatHistory: number;
  totalGameScores: number;
  users: {
    id: string;
    email: string;
    isVerified: boolean;
    isAdmin: boolean;
    createdAt: string;
  }[];
}

interface AdminModuleProps {
  token: string;
}

export default function AdminModule({ token }: AdminModuleProps) {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchMetrics = async () => {
    try {
      const res = await fetch('/api/admin/metrics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMetrics(data);
      } else {
        setError(data.error || 'Access to admin panel restricted.');
      }
    } catch {
      setError('Connection with admin directory failed.');
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [token]);

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you completely sure you want to delete this user profile? All associated diaries, records, and game scores will be fully lost!')) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess('User removed from database directory.');
        fetchMetrics();
      } else {
        setError('Erase operation rejected by server.');
      }
    } catch {
      setError('Erase action interrupted.');
    }
  };

  const handleExportJSONReport = () => {
    if (!metrics) return;
    const contents = JSON.stringify(metrics, null, 2);
    const blob = new Blob([contents], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MindBloom-Platform-Metrics-${new Date().toISOString().substring(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSuccess('Database reports compiled and downloaded as .json!');
  };

  if (error) {
    return (
      <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-2xl p-6 text-center space-y-4 max-w-xl mx-auto shadow-xs text-[#2D3A2C]">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-lg font-serif font-semibold text-[#2D3A2C]">Restricted Section</h3>
        <p className="text-sm text-gray-500 font-sans">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-2xl p-4 sm:p-6 space-y-6 shadow-xs max-w-4xl mx-auto text-[#2D3A2C] animate-fade-in">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center border-b border-[#E5E2D9] pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#F5F2ED] border border-[#E5E2D9] text-[#5F7C5D] flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-semibold text-[#2D3A2C]">MindBloom Command Center</h2>
            <p className="text-xs text-gray-400 font-serif italic">Overview of active registrations, platform diagnostics, and storage files.</p>
          </div>
        </div>

        <button
          onClick={handleExportJSONReport}
          className="text-xs font-serif italic text-white bg-[#5F7C5D] hover:bg-[#4E674C] transition px-3.5 py-2 rounded-full flex items-center gap-1.5 cursor-pointer shadow-3xs"
        >
          <Download className="w-3.5 h-3.5" /> Export Safe Directory
        </button>
      </div>

      {success && <div className="text-xs bg-[#F5F2ED] text-[#5F7C5D] p-2.5 rounded-xl border border-[#E5E2D9] font-serif italic font-medium">{success}</div>}

      {metrics && (
        <div className="space-y-6">
          
          {/* STATS OVERVIEW CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="bg-[#F5F2ED]/60 p-3.5 rounded-xl border border-[#E5E2D9] text-center">
              <span className="text-[10px] text-[#5F7C5D] font-bold uppercase tracking-wider block">Registrations</span>
              <span className="text-2xl font-serif text-[#2D3A2C] mt-1 block leading-none">{metrics.totalUsers}</span>
            </div>
            <div className="bg-[#F5F2ED]/60 p-3.5 rounded-xl border border-[#E5E2D9] text-center">
              <span className="text-[10px] text-[#5F7C5D] font-bold uppercase tracking-wider block">Mood Logs</span>
              <span className="text-2xl font-serif text-[#2D3A2C] mt-1 block leading-none">{metrics.totalMoodLogs}</span>
            </div>
            <div className="bg-[#F5F2ED]/60 p-3.5 rounded-xl border border-[#E5E2D9] text-center">
              <span className="text-[10px] text-[#5F7C5D] font-bold uppercase tracking-wider block">Diaries</span>
              <span className="text-2xl font-serif text-[#2D3A2C] mt-1 block leading-none">{metrics.totalJournalEntries}</span>
            </div>
            <div className="bg-[#F5F2ED]/60 p-3.5 rounded-xl border border-[#E5E2D9] text-center">
              <span className="text-[10px] text-[#5F7C5D] font-bold uppercase tracking-wider block">Game Scores</span>
              <span className="text-2xl font-serif text-[#2D3A2C] mt-1 block leading-none">{metrics.totalGameScores}</span>
            </div>
            <div className="bg-[#F5F2ED]/60 p-3.5 rounded-xl border border-[#E5E2D9] text-center col-span-2 sm:col-span-1">
              <span className="text-[10px] text-[#5F7C5D] font-bold uppercase tracking-wider block">Chats</span>
              <span className="text-2xl font-serif text-[#2D3A2C] mt-1 block leading-none">{metrics.totalChatHistory}</span>
            </div>
          </div>

          {/* ACTIVE USERS TABLE / CARD LISTS */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 border-b border-[#E5E2D9] pb-1.5">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-serif italic text-gray-500">Registry directory logs</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-gray-500 table-auto border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    <th className="px-3 pb-1">Credentials</th>
                    <th className="px-3 pb-1">Role Type</th>
                    <th className="px-3 pb-1">Status Code</th>
                    <th className="px-3 pb-1">Joined At</th>
                    <th className="px-3 pb-1 text-right">Erase action</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.users.map(u => (
                    <tr key={u.id} className="bg-[#FDFCF9] hover:bg-[#F5F2ED] border border-[#E5E2D9] rounded-xl transition">
                      <td className="px-3 py-2.5 font-bold text-[#2D3A2C]">{u.email}</td>
                      <td className="px-3 py-2.5 font-medium">
                        {u.isAdmin ? (
                          <span className="text-[9.5px] bg-[#F5F2ED] text-[#5F7C5D] font-serif italic border border-[#E5E2D9] px-2 py-0.5 rounded-full">
                            Platform Admin
                          </span>
                        ) : (
                          <span className="text-[9.5px] bg-[#F5F2ED] text-gray-550 border border-[#E5E2D9] px-2.5 py-0.5 rounded-full">
                            Self-care user
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-medium">
                        {u.isVerified ? (
                          <span className="text-[9.5px] text-[#5F7C5D] font-serif italic font-semibold">Active Account</span>
                        ) : (
                          <span className="text-[9.5px] text-rose-600 font-semibold animate-pulse font-serif italic">Verification pending</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-gray-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {u.isAdmin ? (
                          <span className="text-[10px] text-gray-400 font-serif italic">Protected</span>
                        ) : (
                          <button
                            onClick={() => deleteUser(u.id)}
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition"
                            title="Erase credentials completely"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
