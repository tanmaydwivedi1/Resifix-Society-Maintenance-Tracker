'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Providers';
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  User,
  MessageSquare,
  ChevronRight,
  TrendingUp,
  ZoomIn,
  X,
  Loader2,
} from 'lucide-react';

interface History {
  id: string;
  oldStatus: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  newStatus: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  timestamp: string;
  note: string | null;
  changedBy: {
    name: string;
    role: 'ADMIN' | 'RESIDENT';
  };
}

interface Complaint {
  id: string;
  description: string;
  image: string | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  resolvedAt: string | null;
  overdue: boolean;
  resident: { name: string; email: string };
  category: { name: string };
  histories: History[];
}

interface ComplaintDetailsViewProps {
  id: string;
  role: 'ADMIN' | 'RESIDENT';
}

export function ComplaintDetailsView({ id, role }: ComplaintDetailsViewProps) {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);

  // Input states
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  
  // Admin action states
  const [statusVal, setStatusVal] = useState<string>('');
  const [priorityVal, setPriorityVal] = useState<string>('');
  const [actionNote, setActionNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchComplaint = async () => {
    try {
      const res = await fetch(`/api/complaints/${id}`);
      if (res.ok) {
        const data = await res.json();
        setComplaint(data.complaint);
        setStatusVal(data.complaint.status);
        setPriorityVal(data.complaint.priority);
      } else {
        showToast('Complaint not found or unauthorized access', 'error');
        router.push(role === 'ADMIN' ? '/admin/complaints' : '/dashboard/complaints');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error loading complaint details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id, role, showToast]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setCommentLoading(true);
    try {
      const res = await fetch(`/api/complaints/${id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: commentText }),
      });

      if (res.ok) {
        showToast('Comment added successfully', 'success');
        setCommentText('');
        fetchComplaint(); // Refresh timeline
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to add comment', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error adding comment', 'error');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleAdminUpdate = async (type: 'status' | 'priority') => {
    setActionLoading(true);
    try {
      const url = `/api/complaints/${id}/${type}`;
      const payload = type === 'status' 
        ? { status: statusVal, note: actionNote } 
        : { priority: priorityVal };

      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} updated successfully`, 'success');
        setActionNote('');
        fetchComplaint();
      } else {
        const data = await res.json();
        showToast(data.error || `Failed to update ${type}`, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast(`Network error updating ${type}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 bg-slate-200 dark:bg-slate-800 w-32 rounded" />
        <div className="h-10 bg-slate-200 dark:bg-slate-800 w-2/3 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!complaint) return null;

  const isResolved = complaint.status === 'RESOLVED';

  // Badges styling
  let statusBadge = 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20';
  let StatusIcon = Clock;
  if (complaint.status === 'IN_PROGRESS') {
    statusBadge = 'bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20';
    StatusIcon = TrendingUp;
  } else if (complaint.status === 'RESOLVED') {
    statusBadge = 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20';
    StatusIcon = CheckCircle2;
  }

  let priorityBadge = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
  if (complaint.priority === 'HIGH') {
    priorityBadge = 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20';
  } else if (complaint.priority === 'MEDIUM') {
    priorityBadge = 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20';
  }

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <button
        onClick={() => router.push(role === 'ADMIN' ? '/admin/complaints' : '/dashboard/complaints')}
        className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 uppercase tracking-wider transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to list
      </button>

      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-850 pb-6">
        <div className="space-y-2">
          <div className="flex items-center flex-wrap gap-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-600 text-white px-2.5 py-1 rounded-md shadow-sm">
              {complaint.category.name}
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${priorityBadge}`}>
              {complaint.priority} Priority
            </span>
            {complaint.overdue && (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-500 border border-rose-500/25 px-2.5 py-1 rounded-md animate-pulse">
                Overdue
              </span>
            )}
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Ticket ID: <span className="font-mono text-slate-500 dark:text-slate-400 text-lg md:text-xl font-normal">{complaint.id}</span>
          </h1>
          <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Filed {new Date(complaint.createdAt).toLocaleDateString()}
            </span>
            {role === 'ADMIN' && (
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                By {complaint.resident.name}
              </span>
            )}
          </div>
        </div>

        <div className={`flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-full self-start md:self-center ${statusBadge}`}>
          <StatusIcon className="w-4 h-4" />
          {complaint.status}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info (Left) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Details & Image */}
          <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Description</h2>
              <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {complaint.description}
              </p>
            </div>

            {complaint.image && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Attached Image</h2>
                <div
                  onClick={() => setIsZoomed(true)}
                  className="relative group w-full md:w-80 h-48 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 cursor-zoom-in"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={complaint.image}
                    alt="Complaint attachment"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <ZoomIn className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Timeline History */}
          <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-6">
            <h2 className="text-lg font-bold">Activity Timeline</h2>
            
            <div className="relative pl-6 border-l-2 border-slate-100 dark:border-slate-800 space-y-6">
              {complaint.histories.map((hist, idx) => {
                const isStatusChange = hist.oldStatus !== hist.newStatus;
                
                let dotColor = 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20';
                if (isStatusChange) {
                  if (hist.newStatus === 'RESOLVED') {
                    dotColor = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
                  } else if (hist.newStatus === 'IN_PROGRESS') {
                    dotColor = 'text-blue-500 bg-blue-500/10 border-blue-500/20';
                  }
                }

                return (
                  <div key={hist.id} className="relative group">
                    {/* Timeline Dot */}
                    <span className={`absolute left-[-31px] top-1.5 w-[11px] h-[11px] rounded-full border-2 ${dotColor}`} />

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {hist.changedBy.name}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          ({hist.changedBy.role})
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(hist.timestamp).toLocaleString()}
                        </span>
                      </div>
                      
                      {isStatusChange && (
                        <div className="inline-flex items-center gap-1 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-md px-2 py-0.5 text-[10px] font-bold">
                          <span className="text-slate-400">{hist.oldStatus}</span>
                          <ChevronRight className="w-3 h-3 text-slate-400" />
                          <span className="text-indigo-500 dark:text-indigo-400">{hist.newStatus}</span>
                        </div>
                      )}

                      {hist.note && (
                        <p className="text-xs text-slate-600 dark:text-slate-350 bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-lg border border-slate-100 dark:border-slate-850/50 mt-1 whitespace-pre-wrap leading-relaxed">
                          {hist.note}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Panel (Right) */}
        <div className="space-y-6">
          {/* Admin control panel */}
          {role === 'ADMIN' && (
            <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-5">
              <h2 className="text-md font-bold border-b border-slate-100 dark:border-slate-850 pb-3">Admin Actions</h2>
              
              {isResolved ? (
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Complaint Locked</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    This request has been resolved. No further modifications are allowed.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Status Dropdown */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                      Update Status
                    </label>
                    <select
                      value={statusVal}
                      onChange={(e) => setStatusVal(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none"
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved / Closed</option>
                    </select>
                  </div>

                  {/* Priority Dropdown */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                      Update Priority
                    </label>
                    <select
                      value={priorityVal}
                      onChange={(e) => setPriorityVal(e.target.value)}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>

                  {/* Action Note */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                      Timeline Note (Optional)
                    </label>
                    <textarea
                      value={actionNote}
                      onChange={(e) => setActionNote(e.target.value)}
                      rows={3}
                      placeholder="Add an update note (e.g. 'Plumber is on his way', 'Spares ordered')..."
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none resize-none leading-relaxed"
                    />
                  </div>

                  {/* Submit Actions */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={() => handleAdminUpdate('priority')}
                      disabled={actionLoading || priorityVal === complaint.priority}
                      className="py-2.5 px-3 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer text-center"
                    >
                      Save Priority
                    </button>
                    <button
                      onClick={() => handleAdminUpdate('status')}
                      disabled={actionLoading || (statusVal === complaint.status && !actionNote)}
                      className="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20 transition cursor-pointer text-center"
                    >
                      {actionLoading ? 'Saving...' : 'Save Status'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Add timeline comment panel */}
          {!isResolved && (
            <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                <h2 className="text-sm font-bold">Add Note to Timeline</h2>
              </div>
              <form onSubmit={handlePostComment} className="space-y-3">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={4}
                  placeholder="Post a comment or question to the ticket history..."
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-xs focus:border-indigo-500 outline-none resize-none leading-relaxed"
                />
                <button
                  type="submit"
                  disabled={commentLoading || !commentText.trim()}
                  className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {commentLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    'Add Note'
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Image Zoom Modal */}
      {isZoomed && complaint.image && (
        <div
          onClick={() => setIsZoomed(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
        >
          <button
            onClick={() => setIsZoomed(false)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-[90vw] max-h-[85vh] relative" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={complaint.image}
              alt="Complaint attachment enlarged"
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
}
