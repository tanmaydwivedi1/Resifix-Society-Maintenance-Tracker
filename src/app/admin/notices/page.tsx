'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useToast } from '@/components/Providers';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Megaphone,
  Pin,
  Calendar,
  Plus,
  Loader2,
  Trash2,
  Edit2,
  X,
  AlertTriangle,
  Bell,
  Search,
} from 'lucide-react';

interface Notice {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  important: boolean;
  createdAt: string;
  admin: { name: string };
}

const noticeFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long'),
  content: z.string().min(5, 'Content must be at least 5 characters long'),
  pinned: z.boolean(),
  important: z.boolean(),
});

type NoticeFormValues = z.infer<typeof noticeFormSchema>;

function AdminNoticesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();

  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Drawer states
  const [showDrawer, setShowDrawer] = useState(false);
  const [editNoticeId, setEditNoticeId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<NoticeFormValues>({
    resolver: zodResolver(noticeFormSchema),
  });

  const fetchNotices = async () => {
    try {
      const res = await fetch('/api/notices');
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  // Check query parameter to auto-open creation
  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      openCreateDrawer();
    }
  }, [searchParams]);

  const openCreateDrawer = () => {
    reset({
      title: '',
      content: '',
      pinned: false,
      important: false,
    });
    setEditNoticeId(null);
    setShowDrawer(true);
  };

  const openEditDrawer = (notice: Notice) => {
    reset({
      title: notice.title,
      content: notice.content,
      pinned: notice.pinned,
      important: notice.important,
    });
    setEditNoticeId(notice.id);
    setShowDrawer(true);
  };

  const onSubmit = async (values: NoticeFormValues) => {
    setSubmitLoading(true);
    try {
      const method = editNoticeId ? 'PUT' : 'POST';
      const url = editNoticeId ? `/api/notices/${editNoticeId}` : '/api/notices';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (res.ok) {
        showToast(
          editNoticeId 
            ? 'Notice updated successfully' 
            : values.important 
            ? 'Notice posted and email broadcast sent to residents' 
            : 'Notice published successfully',
          'success'
        );
        setShowDrawer(false);
        setEditNoticeId(null);
        reset();
        // Clear query parameters
        router.replace('/admin/notices');
        fetchNotices();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save notice', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error saving notice', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this notice?')) return;
    
    try {
      const res = await fetch(`/api/notices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Notice deleted successfully', 'success');
        fetchNotices();
      } else {
        showToast('Failed to delete notice', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error deleting notice', 'error');
    }
  };

  const filteredNotices = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="relative">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-850 pb-6">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Notice Board Management</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Post notices, pin updates, and alert residents about important society news.
              </p>
            </div>
            
            <button
              onClick={openCreateDrawer}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-5 rounded-xl transition shadow-md shadow-indigo-600/15 duration-200 cursor-pointer self-start"
            >
              <Plus className="w-5 h-5" />
              Create Announcement
            </button>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search notices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-white dark:bg-[#0f1524] border border-slate-250 dark:border-slate-850 focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Notices Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-44 bg-slate-200 dark:bg-slate-850 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl">
              <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-350">No notices found</h3>
              <p className="text-sm text-slate-500 mt-1">Add a notice to populate this section.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredNotices.map((notice) => {
                const isUrgent = notice.important;
                
                let cardStyle = 'bg-white dark:bg-[#0f1524] border-slate-200 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-750';
                if (isUrgent) {
                  cardStyle = 'bg-rose-500/[0.03] border-rose-500/20 hover:border-rose-500/35';
                } else if (notice.pinned) {
                  cardStyle = 'bg-indigo-500/[0.02] border-indigo-500/20 hover:border-indigo-500/35';
                }

                return (
                  <div
                    key={notice.id}
                    className={`p-6 rounded-2xl border shadow-sm transition-all duration-200 flex flex-col justify-between ${cardStyle}`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          {notice.pinned && <Pin className="w-4 h-4 text-indigo-500 fill-indigo-500 shrink-0" />}
                          {notice.title}
                        </h2>
                        
                        <div className="flex items-center gap-2 shrink-0">
                          {isUrgent && (
                            <span className="text-[9px] font-extrabold uppercase bg-rose-500/10 text-rose-500 px-1.5 py-0.5 rounded border border-rose-500/20 animate-pulse">
                              Urgent
                            </span>
                          )}
                          <button
                            onClick={() => openEditDrawer(notice)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(notice.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-550/20 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      
                      <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed whitespace-pre-wrap">
                        {notice.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-850/60 pt-4 mt-6 text-xs text-slate-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Posted {new Date(notice.createdAt).toLocaleDateString()}
                      </span>
                      <span>By {notice.admin.name}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Notice Creation/Edit Drawer */}
        {showDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-[#0f1524] h-full shadow-2xl p-6 md:p-8 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250">
              
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
                  <div>
                    <h2 className="text-xl font-bold">
                      {editNoticeId ? 'Edit Announcement' : 'Publish Announcement'}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Post an announcement to the notice board
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowDrawer(false);
                      setEditNoticeId(null);
                      router.replace('/admin/notices');
                    }}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  {/* Title */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      {...register('title')}
                      placeholder="e.g. Schedule Maintenance, Water Shutdown"
                      className="w-full py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                    />
                    {errors.title && (
                      <p className="text-xs text-rose-400 mt-1.5">{errors.title.message}</p>
                    )}
                  </div>

                  {/* Content */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Notice content
                    </label>
                    <textarea
                      {...register('content')}
                      rows={8}
                      placeholder="Write announcement details here..."
                      className="w-full py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100 resize-none leading-relaxed"
                    />
                    {errors.content && (
                      <p className="text-xs text-rose-400 mt-1.5">{errors.content.message}</p>
                    )}
                  </div>

                  {/* Toggle Checklist */}
                  <div className="space-y-3.5 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-150 dark:border-slate-850 select-none">
                    {/* Pin Notice */}
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('pinned')}
                        className="w-4 h-4 rounded text-indigo-600 bg-slate-100 dark:bg-slate-950 border-slate-300 focus:ring-indigo-500"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Pin className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />
                          Pin Notice to Top
                        </span>
                        <p className="text-[10px] text-slate-450 mt-0.5">
                          Pinned notices appear first on the board.
                        </p>
                      </div>
                    </label>

                    {/* Important Broadcast */}
                    <label className="flex items-center gap-3 cursor-pointer border-t border-slate-100 dark:border-slate-850/80 pt-3.5">
                      <input
                        type="checkbox"
                        {...register('important')}
                        disabled={!!editNoticeId} // Broadcast only on new posts to avoid email spamming
                        className="w-4 h-4 rounded text-indigo-600 bg-slate-100 dark:bg-slate-950 border-slate-300 focus:ring-indigo-500 disabled:opacity-50"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Bell className="w-3.5 h-3.5 text-rose-400" />
                          Mark as Important (Email Broadcast)
                        </span>
                        <p className="text-[10px] text-slate-450 mt-0.5">
                          Sends an urgent email notification to all registered residents.
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-850">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDrawer(false);
                        setEditNoticeId(null);
                        router.replace('/admin/notices');
                      }}
                      className="w-1/2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-3 rounded-xl transition text-center cursor-pointer text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitLoading}
                      className="w-1/2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer text-sm"
                    >
                      {submitLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Publishing...
                        </>
                      ) : editNoticeId ? (
                        'Save Notice'
                      ) : (
                        'Publish Notice'
                      )}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function AdminNotices() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      </DashboardLayout>
    }>
      <AdminNoticesContent />
    </Suspense>
  );
}
