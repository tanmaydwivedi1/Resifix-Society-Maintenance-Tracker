'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/Providers';
import {
  ShieldCheck,
  Mail,
  User,
  Settings as SettingsIcon,
  Loader2,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Database,
  Building,
} from 'lucide-react';

interface NotificationLog {
  id: string;
  recipientEmail: string;
  subject: string;
  status: 'SENT' | 'FAILED';
  error: string | null;
  createdAt: string;
}

export default function AdminSettings() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [threshold, setThreshold] = useState('7');
  const [saveLoading, setSaveLoading] = useState(false);
  
  // Logs state
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        const thresholdSetting = data.settings.find((s: any) => s.key === 'overdue_threshold_days');
        if (thresholdSetting) {
          setThreshold(thresholdSetting.value);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/admin/notification-logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
    fetchLogs();
  }, []);

  const handleUpdateThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!threshold || isNaN(Number(threshold)) || Number(threshold) <= 0) {
      showToast('Threshold must be a positive number', 'error');
      return;
    }

    setSaveLoading(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: 'overdue_threshold_days',
          value: threshold,
        }),
      });

      if (res.ok) {
        showToast('Overdue threshold updated successfully', 'success');
        fetchSettings();
      } else {
        showToast('Failed to update threshold', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error updating setting', 'error');
    } finally {
      setSaveLoading(false);
    }
  };

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">System Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Configure default society parameters and audit notification delivery logs.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Settings controls (1 col) */}
          <div className="lg:col-span-1 space-y-6">
            {/* Configure Threshold */}
            <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-5">
              <h2 className="text-md font-bold border-b border-slate-100 dark:border-slate-850 pb-3 flex items-center gap-2">
                <SettingsIcon className="w-4.5 h-4.5 text-indigo-500 dark:text-indigo-400" />
                Overdue Rules
              </h2>
              
              <form onSubmit={handleUpdateThreshold} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Threshold (in Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none font-bold"
                  />
                  <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">
                    The number of days an unresolved complaint can remain pending before being flagged as Overdue.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={saveLoading}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-md shadow-indigo-600/10 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {saveLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    'Save Configuration'
                  )}
                </button>
              </form>
            </div>

            {/* Profile Info */}
            <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-5">
              <h2 className="text-md font-bold border-b border-slate-100 dark:border-slate-850 pb-3">My Profile</h2>
              <div className="space-y-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl space-y-0.5">
                  <span className="text-[9px] uppercase font-bold text-slate-400">Name</span>
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-800 dark:text-slate-200">
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                    {user.name}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl space-y-0.5">
                  <span className="text-[9px] uppercase font-bold text-slate-400">Email</span>
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-800 dark:text-slate-200">
                    <Mail className="w-3.5 h-3.5 text-indigo-400" />
                    {user.email}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl space-y-0.5">
                  <span className="text-[9px] uppercase font-bold text-slate-400">Authority Role</span>
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-800 dark:text-slate-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    {user.role} (Administrator)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Email notifications log (2 cols) */}
          <div className="lg:col-span-2 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-6">
            <h2 className="text-lg font-bold border-b border-slate-100 dark:border-slate-850 pb-3 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
              Notification Dispatch Logs
            </h2>

            {logsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 bg-slate-100 dark:bg-slate-850 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-12 text-slate-500">No email dispatches recorded.</div>
            ) : (
              <div className="overflow-x-auto max-h-[460px] pr-1">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-150 dark:border-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Recipient</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 text-xs font-semibold">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                        <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                          {log.recipientEmail}
                        </td>
                        <td className="py-3.5 px-4 text-slate-655 dark:text-slate-350 truncate max-w-[200px]">
                          {log.subject}
                        </td>
                        <td className="py-3.5 px-4">
                          {log.status === 'SENT' ? (
                            <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/20">
                              <CheckCircle className="w-3 h-3 shrink-0" />
                              Sent
                            </span>
                          ) : (
                            <span
                              title={log.error || 'Unknown error'}
                              className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase bg-rose-500/10 text-rose-500 px-2 py-0.5 rounded border border-rose-500/20 cursor-help"
                            >
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              Failed
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
