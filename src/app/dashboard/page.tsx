'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useToast } from '@/components/Providers';
import {
  FileText,
  Clock,
  CheckCircle2,
  Megaphone,
  Plus,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Pin,
} from 'lucide-react';

interface Stats {
  open: number;
  inProgress: number;
  resolved: number;
  total: number;
}

interface Notice {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  important: boolean;
  createdAt: string;
}

interface Complaint {
  id: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  category: { name: string };
}

export default function ResidentDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
          setNotices(data.recentNotices);
          setComplaints(data.recentComplaints);
        } else {
          showToast('Failed to load dashboard data', 'error');
        }
      } catch (error) {
        console.error(error);
        showToast('Network error loading dashboard', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, [showToast]);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Resident Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Welcome back. Here is the active maintenance state of your apartment.
            </p>
          </div>
          <Link
            href="/dashboard/complaints?raise=true"
            className="flex items-center gap-2 font-semibold bg-indigo-600 hover:bg-indigo-500 text-white py-3 px-5 rounded-xl transition shadow-md shadow-indigo-600/15 duration-200 cursor-pointer self-start"
          >
            <Plus className="w-5 h-5" />
            Raise Complaint
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            ))}
          </div>
        ) : (
          stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {/* Card - Total */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 dark:text-indigo-400">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Total Filed
                  </span>
                  <span className="text-2xl font-bold">{stats.total}</span>
                </div>
              </div>

              {/* Card - Open */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 dark:text-amber-400">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Open Requests
                  </span>
                  <span className="text-2xl font-bold">{stats.open}</span>
                </div>
              </div>

              {/* Card - In Progress */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 dark:text-blue-400">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    In Progress
                  </span>
                  <span className="text-2xl font-bold">{stats.inProgress}</span>
                </div>
              </div>

              {/* Card - Resolved */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 dark:text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Resolved
                  </span>
                  <span className="text-2xl font-bold">{stats.resolved}</span>
                </div>
              </div>
            </div>
          )
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Complaints Log */}
          <div className="lg:col-span-2 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Recent Complaints</h2>
              <Link
                href="/dashboard/complaints"
                className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1"
              >
                View all complaints
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : complaints.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <AlertTriangle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">No complaints raised</h3>
                <p className="text-xs text-slate-500 mt-1">If you have any maintenance issues, feel free to raise them.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {complaints.map((comp) => {
                  let statusBadge = 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20';
                  if (comp.status === 'IN_PROGRESS') {
                    statusBadge = 'bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20';
                  } else if (comp.status === 'RESOLVED') {
                    statusBadge = 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20';
                  }

                  let priorityBadge = 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';
                  if (comp.priority === 'HIGH') {
                    priorityBadge = 'text-rose-500 bg-rose-500/10 border border-rose-500/10';
                  } else if (comp.priority === 'MEDIUM') {
                    priorityBadge = 'text-amber-500 bg-amber-500/10 border border-amber-500/10';
                  }

                  return (
                    <Link
                      key={comp.id}
                      href={`/dashboard/complaints/${comp.id}`}
                      className="block p-4 rounded-xl border border-slate-150 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                              {comp.category.name}
                            </span>
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${priorityBadge}`}>
                              {comp.priority}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                            {comp.description}
                          </p>
                          <span className="text-[10px] text-slate-400 block">
                            Filed on {new Date(comp.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusBadge} self-start sm:self-center`}>
                          {comp.status}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notice Board Side Panel */}
          <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                <h2 className="text-lg font-bold">Notice Board</h2>
              </div>
              <Link
                href="/notice-board"
                className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300"
              >
                All notices
              </Link>
            </div>

            {loading ? (
              <div className="space-y-4 flex-1">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : notices.length === 0 ? (
              <div className="text-center py-12 text-slate-500 flex-1 flex flex-col justify-center">
                <p className="text-sm font-medium">Notice board is empty</p>
                <p className="text-xs mt-1">Important announcements will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4 overflow-y-auto max-h-[360px] pr-1">
                {notices.map((notice) => {
                  const isUrgent = notice.important;
                  return (
                    <div
                      key={notice.id}
                      className={`p-4 rounded-xl border relative ${
                        isUrgent
                          ? 'bg-rose-500/5 border-rose-500/20'
                          : notice.pinned
                          ? 'bg-indigo-500/5 border-indigo-500/20'
                          : 'border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-800/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          {notice.pinned && <Pin className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />}
                          {notice.title}
                        </h3>
                        {isUrgent && (
                          <span className="text-[9px] font-extrabold uppercase bg-rose-500/10 text-rose-500 dark:text-rose-400 px-1.5 py-0.5 rounded border border-rose-500/20 animate-pulse">
                            Urgent
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed whitespace-pre-wrap">
                        {notice.content}
                      </p>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 block mt-2.5">
                        {new Date(notice.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
