'use client';

import Link from 'next/link';
import { ShieldCheck, MessageSquare, Bell, Calendar, Sparkles, Activity } from 'lucide-react';
import { useTheme } from '@/components/Providers';

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-900 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            ResiFix
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-semibold hover:text-indigo-400 transition-colors py-2 px-4"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white py-2 px-5 rounded-xl transition-all shadow-md shadow-indigo-600/20 duration-200"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 text-center my-auto py-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          Modern Apartment Community Living
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
          Keep Your Society Running{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Flawlessly
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          The ultimate digital portal for apartment societies. Raise maintenance requests, track progress history, view notices, and communicate seamlessly with administration.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <Link
            href="/register"
            className="w-full sm:w-auto text-center font-bold bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white py-4 px-8 rounded-2xl shadow-xl shadow-indigo-500/20 transition-all hover:scale-[1.02] duration-200"
          >
            Create Resident Account
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto text-center font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 py-4 px-8 rounded-2xl transition-all hover:scale-[1.02] duration-200"
          >
            Access Admin Console
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm hover:border-slate-600 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold mb-2">Complaint Lifecycle</h3>
            <p className="text-sm text-slate-400">
              Create detailed maintenance complaints, attach images, and watch issues move from open, to progress, to resolved.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm hover:border-slate-600 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold mb-2">Activity Timelines</h3>
            <p className="text-sm text-slate-400">
              Every status update is logged with notes in an immutable vertical timeline. Always know who did what and when.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm hover:border-slate-600 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center mb-4">
              <Bell className="w-6 h-6 text-rose-400" />
            </div>
            <h3 className="text-lg font-bold mb-2">Instant Broadcasts</h3>
            <p className="text-sm text-slate-400">
              Receive automatic email notifications for important notice board postings and status change alerts instantly.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>© 2026 ResiFix Society Tracker. All rights reserved.</div>
        <div className="flex items-center gap-6">
          <Link href="#" className="hover:text-slate-300">Privacy Policy</Link>
          <Link href="#" className="hover:text-slate-300">Terms of Service</Link>
          <Link href="#" className="hover:text-slate-300">Contact Support</Link>
        </div>
      </footer>
    </div>
  );
}
