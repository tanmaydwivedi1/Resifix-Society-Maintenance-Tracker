'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useToast } from '@/components/Providers';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  FileText,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  User,
  Plus,
} from 'lucide-react';

interface Stats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  overdue: number;
}

interface ChartItem {
  name: string;
  value: number;
}

interface Complaint {
  id: string;
  description: string;
  createdAt: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  resident: { name: string };
  category: { name: string };
}

interface Activity {
  id: string;
  oldStatus: string;
  newStatus: string;
  timestamp: string;
  note: string | null;
  changedBy: { name: string; role: string };
  complaint: {
    id: string;
    resident: { name: string };
    category: { name: string };
  };
}

export default function AdminDashboard() {
  const { showToast } = useToast();
  
  const [stats, setStats] = useState<Stats | null>(null);
  const [categoryData, setCategoryData] = useState<ChartItem[]>([]);
  const [priorityData, setPriorityData] = useState<ChartItem[]>([]);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    async function fetchDashboard() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
          setCategoryData(data.complaintsByCategory.filter((c: any) => c.value > 0));
          setPriorityData(data.complaintsByPriority);
          setRecentComplaints(data.recentComplaints);
          setActivities(data.recentActivities);
        } else {
          showToast('Failed to load admin stats', 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Network error loading dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, [showToast]);

  const COLORS = ['#6366f1', '#f59e0b', '#ef4444', '#10b981', '#a855f7', '#ec4899', '#14b8a6'];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Admin Console</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Live status monitoring and community maintenance analytics.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/notices?create=true"
              className="flex items-center gap-2 font-semibold bg-slate-900 dark:bg-slate-800 border border-slate-700 hover:bg-slate-800 dark:hover:bg-slate-700 text-slate-200 py-2.5 px-4 rounded-xl transition duration-200 cursor-pointer text-sm"
            >
              <Plus className="w-4 h-4" />
              Publish Notice
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-28 bg-slate-200 dark:bg-slate-850 rounded-2xl" />
            ))}
          </div>
        ) : (
          stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
              {/* Card - Total */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 dark:text-indigo-400 shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Total
                  </span>
                  <span className="text-2xl font-bold">{stats.total}</span>
                </div>
              </div>

              {/* Card - Open */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 dark:text-amber-400 shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Open
                  </span>
                  <span className="text-2xl font-bold">{stats.open}</span>
                </div>
              </div>

              {/* Card - In Progress */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 dark:text-blue-400 shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    In Progress
                  </span>
                  <span className="text-2xl font-bold">{stats.inProgress}</span>
                </div>
              </div>

              {/* Card - Resolved */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 dark:text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Resolved
                  </span>
                  <span className="text-2xl font-bold">{stats.resolved}</span>
                </div>
              </div>

              {/* Card - Overdue */}
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 dark:text-rose-400 shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Overdue
                  </span>
                  <span className={`text-2xl font-bold ${stats.overdue > 0 ? 'text-rose-500 dark:text-rose-400' : ''}`}>
                    {stats.overdue}
                  </span>
                </div>
              </div>
            </div>
          )
        )}

        {/* Charts & Analytics */}
        {isMounted && !loading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Category Chart */}
            <div className="bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
              <h2 className="text-lg font-bold mb-6">Complaints by Category</h2>
              <div className="h-64 w-full">
                {categoryData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-450 font-semibold">
                    No active category statistics.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderColor: '#334155',
                          borderRadius: '8px',
                          color: '#f8fafc',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Priority Chart */}
            <div className="bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
              <h2 className="text-lg font-bold mb-6">Complaints by Priority</h2>
              <div className="h-64 w-full flex flex-col items-center">
                {priorityData.every((p) => p.value === 0) ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-450 font-semibold">
                    No active priority statistics.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={priorityData.filter((p) => p.value > 0)}
                        cx="50%"
                        cy="45%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {priorityData.map((entry, index) => {
                          let color = '#38bdf8'; // low
                          if (entry.name === 'Medium') color = '#fbbf24';
                          if (entry.name === 'High') color = '#f87171';
                          return <Cell key={`cell-${index}`} fill={color} />;
                        })}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderColor: '#334155',
                          borderRadius: '8px',
                          color: '#f8fafc',
                          fontSize: '12px',
                        }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bottom Rows (Recent Tickets & History Feed) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent complaints table (2 cols) */}
          <div className="lg:col-span-2 bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Recent Complaints</h2>
              <Link
                href="/admin/complaints"
                className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1"
              >
                Manage all
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 dark:bg-slate-850 rounded-xl" />
                ))}
              </div>
            ) : recentComplaints.length === 0 ? (
              <div className="text-center py-12 text-slate-500">No complaints registered yet.</div>
            ) : (
              <div className="space-y-4">
                {recentComplaints.map((comp) => {
                  let statusBadge = 'bg-amber-500/10 text-amber-500 dark:text-amber-400';
                  if (comp.status === 'IN_PROGRESS') {
                    statusBadge = 'bg-blue-500/10 text-blue-500 dark:text-blue-400';
                  } else if (comp.status === 'RESOLVED') {
                    statusBadge = 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400';
                  }

                  return (
                    <Link
                      key={comp.id}
                      href={`/admin/complaints/${comp.id}`}
                      className="block p-4 rounded-xl border border-slate-150 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                              {comp.category.name}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              By {comp.resident.name}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
                            {comp.description}
                          </p>
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shrink-0 ${statusBadge}`}>
                          {comp.status}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Activity Logs (1 col) */}
          <div className="bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 p-6 rounded-2xl shadow-sm flex flex-col">
            <h2 className="text-lg font-bold mb-6">Recent Activity</h2>
            
            {loading ? (
              <div className="space-y-4 flex-1">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 dark:bg-slate-850 rounded-xl" />
                ))}
              </div>
            ) : activities.length === 0 ? (
              <div className="text-center py-12 text-slate-500 flex-1 flex flex-col justify-center">
                No activity history logged.
              </div>
            ) : (
              <div className="space-y-4 overflow-y-auto max-h-[380px] pr-1">
                {activities.map((act) => (
                  <div key={act.id} className="p-3 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-150 dark:border-slate-850/60 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-bold">{act.changedBy.name}</span>
                      <span>{new Date(act.timestamp).toLocaleDateString()}</span>
                    </div>
                    
                    <p className="text-xs text-slate-500 leading-snug">
                      <span className="font-semibold text-slate-700 dark:text-slate-350">
                        {act.complaint.resident.name} ({act.complaint.category.name})
                      </span>
                      : {act.note || `Updated status to ${act.newStatus}`}
                    </p>
                    
                    <Link
                      href={`/admin/complaints/${act.complaint.id}`}
                      className="inline-block text-[10px] font-bold text-indigo-500 hover:underline pt-1.5"
                    >
                      View complaint →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
