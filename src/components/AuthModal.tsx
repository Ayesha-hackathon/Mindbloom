/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, HelpCircle, Chrome, AlertCircle } from 'lucide-react';

interface AuthModalProps {
  onAuthSuccess: (token: string, user: { id: string; email: string; isAdmin: boolean; isVerified: boolean }) => void;
}

export default function AuthModal({ onAuthSuccess }: AuthModalProps) {
  const [view, setView] = useState<'login' | 'signup' | 'forgot' | 'verify'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [tempToken, setTempToken] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeCodeShow, setActiveCodeShow] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('All fields are required');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to sign up');
        setLoading(false);
        return;
      }
      setTempToken(data.token);
      setActiveCodeShow(data.user.verificationCode);
      setView('verify');
      setSuccess('Account registered! Enter verification code displayed below to activate.');
    } catch {
      setError('Connection to backend failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email and password required');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to login');
        setLoading(false);
        return;
      }
      if (!data.user.isVerified) {
        setTempToken(data.token);
        setView('verify');
        setError('Please verify your account to unlock full features.');
        setLoading(false);
        return;
      }
      onAuthSuccess(data.token, data.user);
    } catch {
      setError('Incorrect email or password combination');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) {
      setError('Verification code is empty');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tempToken}`
        },
        body: JSON.stringify({ code })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid verification code');
        setLoading(false);
        return;
      }
      setSuccess(data.message);
      setTimeout(() => {
        onAuthSuccess(tempToken, { id: 'temp', email, isAdmin: false, isVerified: true });
      }, 1000);
    } catch {
      setError('Failed to verify code');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide registered email and new password');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPassword: password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Password reset failed');
        setLoading(false);
        return;
      }
      setSuccess('Your password has been updated securely. Try logging in.');
      setView('login');
    } catch {
      setError('Password recovery request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleMockLogin = () => {
    setError('');
    setSuccess('');
    setLoading(true);
    setTimeout(() => {
      const mockToken = 'mock-google-token-bloom-' + Math.random().toString(36).substring(2);
      onAuthSuccess(mockToken, {
        id: 'google-user-bloom',
        email: 'wellness.pilot@gmail.com',
        isAdmin: false,
        isVerified: true
      });
    }, 600);
  };

  return (
    <div className="bg-[#FDFCF9] border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 max-w-md w-full mx-auto shadow-sm space-y-6 text-[#2D3A2C]">
      
      {/* HEADER COGNATES */}
      <div className="text-center space-y-1.5">
        <h2 className="text-2xl font-serif text-[#2D3A2C] leading-snug font-normal tracking-tight">
          {view === 'login' && 'Welcome Back'}
          {view === 'signup' && 'Create Your Sanctuary'}
          {view === 'forgot' && 'Reset Secure Password'}
          {view === 'verify' && 'Account Activation'}
        </h2>
        <p className="text-xs text-gray-500">
          {view === 'login' && 'Step into MindBloom therapeutic dashboards.'}
          {view === 'signup' && 'Complete enrollment to access mental wellness analytic metrics.'}
          {view === 'forgot' && 'Provide your email in MindBloom directory to configure new passwords.'}
          {view === 'verify' && 'A secure verification code has been generated. Activate to begin.'}
        </p>
      </div>

      {/* ERROR / SUCCESS ALERTS */}
      {error && (
        <div className="flex gap-2.5 items-start bg-rose-50 text-rose-700 p-3.5 rounded-xl text-xs border border-rose-100 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex gap-2.5 items-start bg-[#F5F2ED] text-[#5F7C5D] p-3.5 rounded-xl text-xs border border-[#E5E2D9] font-serif italic font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {/* VIEW: LOGIN */}
      {view === 'login' && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-serif font-medium text-gray-550">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-10 pr-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm focus:outline-hidden focus:border-[#5F7C5D] text-gray-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-serif font-medium text-gray-550">Password</label>
              <button
                type="button"
                onClick={() => setView('forgot')}
                className="text-xs font-serif italic text-[#5F7C5D] hover:text-[#4E674C] cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm focus:outline-hidden focus:border-[#5F7C5D] text-gray-800"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] font-medium text-xs font-serif italic rounded-full transition cursor-pointer shadow-3xs"
          >
            {loading ? 'Entering Portal...' : 'Login to Sanctuary'}
          </button>
        </form>
      )}

      {/* VIEW: SIGNUP */}
      {view === 'signup' && (
        <form onSubmit={handleSignUp} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-serif font-medium text-gray-550">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-10 pr-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm focus:outline-hidden focus:border-[#5F7C5D] text-gray-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-serif font-medium text-gray-550">Secure Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm focus:outline-hidden focus:border-[#5F7C5D] text-gray-800"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] font-medium text-xs font-serif italic rounded-full transition cursor-pointer shadow-3xs"
          >
            {loading ? 'Creating Sprout...' : 'Register MindBloom Profile'}
          </button>
        </form>
      )}

      {/* VIEW: VERIFY */}
      {view === 'verify' && (
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="p-4 bg-[#F5F2ED] rounded-xl border border-[#E5E2D9] text-center space-y-1">
            <span className="text-[10px] text-[#5F7C5D] font-bold tracking-widest uppercase">Safe Sandbox Display Code</span>
            <div className="text-2xl font-black text-[#2D3A2C]/90 tracking-wider">
              {activeCodeShow || '123456'}
            </div>
            <p className="text-[10px] text-gray-500 leading-normal font-serif italic">
              Use this convenient code to bypass standard email queues instantly.
            </p>
          </div>

          <div className="space-y-2 text-center">
            <label className="text-xs font-serif font-medium text-gray-550 block">Verification Code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="123456"
              className="w-32 mx-auto text-center tracking-widest text-lg font-bold px-3 py-2 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl focus:outline-hidden focus:border-[#5F7C5D] text-[#5F7C5D]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] font-medium text-xs font-serif italic rounded-full transition cursor-pointer shadow-3xs"
          >
            {loading ? 'Activating account...' : 'Verify & Unlock Platform'}
          </button>
        </form>
      )}

      {/* VIEW: FORGOT */}
      {view === 'forgot' && (
        <form onSubmit={handleForgot} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-serif font-medium text-gray-550">Registered Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full px-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm focus:outline-hidden focus:border-[#5F7C5D] text-[#2D3A2C]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-serif font-medium text-gray-550">New Mindbound Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter new credentials"
              className="w-full px-4 py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] rounded-xl text-sm focus:outline-hidden focus:border-[#5F7C5D] text-[#2D3A2C]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-[#5F7C5D] hover:bg-[#4E674C] text-[#FDFCF9] font-medium text-xs font-serif italic rounded-full transition cursor-pointer"
          >
            Update Safe Password
          </button>
        </form>
      )}

      {/* ALTERNATIVE SOCIAL METHOD */}
      {(view === 'login' || view === 'signup') && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-px bg-[#E5E2D9] flex-1"></div>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Or try standard Google flow</span>
            <div className="h-px bg-[#E5E2D9] flex-1"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogleMockLogin}
            className="w-full py-2.5 bg-[#FDFCF9] border border-[#E5E2D9] hover:bg-[#F5F2ED] rounded-full text-[#2D3A2C] text-xs font-serif italic transition flex items-center justify-center gap-2 cursor-pointer shadow-3xs"
          >
            <Chrome className="w-4 h-4 text-[#5F7C5D]" /> Continue with Google Login
          </button>
        </div>
      )}

      {/* SWAP MODAL VIEWS */}
      <div className="text-center pt-2 border-t border-[#E5E2D9]/40">
        {view === 'login' && (
          <p className="text-xs text-gray-500">
            Don’t have an account on MindBloom?{' '}
            <button
              onClick={() => {
                setError('');
                setSuccess('');
                setView('signup');
              }}
              className="text-[#5F7C5D] font-serif italic font-semibold hover:text-[#4E674C] cursor-pointer underline"
            >
              Sign Up Free
            </button>
          </p>
        )}

        {(view === 'signup' || view === 'forgot' || view === 'verify') && (
          <p className="text-xs text-gray-500">
            Already registered?{' '}
            <button
              onClick={() => {
                setError('');
                setSuccess('');
                setView('login');
              }}
              className="text-[#5F7C5D] font-serif italic font-semibold hover:text-[#4E674C] cursor-pointer underline"
            >
              Log In here
            </button>
          </p>
        )}
      </div>

    </div>
  );
}
