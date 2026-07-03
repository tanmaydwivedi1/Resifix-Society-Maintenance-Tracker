'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/Providers';
import { ShieldCheck, Mail, User, Info, Building } from 'lucide-react';

export default function Settings() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [threshold, setThreshold] = useState('7');

  useEffect(() => {
    async function fetchSettings() {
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
    }
    fetchSettings();
  }, []);

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage your credentials and view apartment society configurations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="md:col-span-2 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-6">
            <h2 className="text-lg font-bold border-b border-slate-100 dark:border-slate-850 pb-3">My Profile</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Name</span>
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-slate-200">
                    <User className="w-4 h-4 text-indigo-400" />
                    {user.name}
                  </div>
                </div>
                
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Email Address</span>
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-slate-200">
                    <Mail className="w-4 h-4 text-indigo-400" />
                    {user.email}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Role & Permission Scope</span>
                <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  {user.role} (Standard Resident Access)
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Card */}
          <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-5">
            <h2 className="text-md font-bold border-b border-slate-100 dark:border-slate-850 pb-3 flex items-center gap-2">
              <Building className="w-4.5 h-4.5 text-indigo-400" />
              Society Rules
            </h2>
            
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Overdue Threshold</span>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                {threshold} Days
              </p>
              <div className="flex gap-2 text-[10px] text-slate-400 leading-relaxed font-semibold">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                Unresolved maintenance requests are automatically flagged overdue after this limit.
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
