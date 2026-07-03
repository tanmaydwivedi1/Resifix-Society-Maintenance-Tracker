'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useToast } from '@/components/Providers';
import { Megaphone, Pin, Calendar, User, Search, AlertCircle } from 'lucide-react';

interface Notice {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  important: boolean;
  createdAt: string;
  admin: { name: string };
}

export default function NoticeBoard() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchNotices() {
      try {
        const res = await fetch('/api/notices');
        if (res.ok) {
          const data = await res.json();
          setNotices(data.notices);
        } else {
          showToast('Failed to load notices', 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Network error loading notice board', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchNotices();
  }, [showToast]);

  const filteredNotices = notices.filter(
    (notice) =>
      notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-850 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Notice Board</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Important updates, alerts, and circulars from society administration.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Notice Board grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 bg-slate-200 dark:bg-slate-850 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl">
            <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4 animate-bounce" />
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-350">No announcements found</h3>
            <p className="text-sm text-slate-500 mt-1">No notices match your keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredNotices.map((notice) => {
              const isUrgent = notice.important;

              let cardBg = 'bg-white dark:bg-[#0f1524] border-slate-200 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-750';
              if (isUrgent) {
                cardBg = 'bg-rose-500/[0.03] border-rose-500/20 hover:border-rose-500/35';
              } else if (notice.pinned) {
                cardBg = 'bg-indigo-500/[0.02] border-indigo-500/20 hover:border-indigo-500/35';
              }

              return (
                <div
                  key={notice.id}
                  className={`p-6 rounded-2xl border shadow-sm transition-all duration-200 flex flex-col justify-between ${cardBg}`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {notice.pinned && <Pin className="w-4 h-4 text-indigo-500 fill-indigo-500 shrink-0" />}
                        {notice.title}
                      </h2>
                      {isUrgent && (
                        <span className="text-[10px] font-extrabold uppercase bg-rose-500/10 text-rose-500 dark:text-rose-400 px-2 py-0.5 rounded border border-rose-500/20 animate-pulse shrink-0">
                          Important
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {notice.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-850/60 pt-4 mt-6 text-xs text-slate-400 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Posted {new Date(notice.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      By {notice.admin.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
