'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useToast } from '@/components/Providers';
import {
  Search,
  Filter,
  AlertTriangle,
  Clock,
  CheckCircle2,
  TrendingUp,
  SlidersHorizontal,
  RefreshCw,
  Calendar,
  User as UserIcon,
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface Complaint {
  id: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  image: string | null;
  overdue: boolean;
  createdAt: string;
  resident: { name: string; email: string };
  category: { name: string };
}

export default function AdminComplaints() {
  const router = useRouter();
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [overdue, setOverdue] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status) params.append('status', status);
      if (priority) params.append('priority', priority);
      if (categoryId) params.append('categoryId', categoryId);
      if (overdue) params.append('overdue', overdue);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const res = await fetch(`/api/complaints?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setComplaints(data.complaints);
      } else {
        showToast('Failed to fetch complaints list', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error fetching complaints', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch complaints whenever filters change
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchComplaints();
    }, 300); // Debounce search changes

    return () => clearTimeout(delayDebounceFn);
  }, [search, status, priority, categoryId, overdue, startDate, endDate]);

  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategoryId('');
    setOverdue('');
    setStartDate('');
    setEndDate('');
    showToast('Filters cleared', 'info');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-850 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Maintenance Requests</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Search, filter, prioritize and monitor complaints lifecycle.
            </p>
          </div>
          <button
            onClick={fetchComplaints}
            className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-250 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition cursor-pointer self-start"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Filter Controls Board */}
        <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
            <span className="font-bold flex items-center gap-2 text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
              Advanced Filters
            </span>
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              Reset Filters
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {/* Search */}
            <div className="space-y-1.5 lg:col-span-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Search description/resident
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Keyword..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 outline-none"
              >
                <option value="">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            {/* Priority */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 outline-none"
              >
                <option value="">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Overdue */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Overdue status
              </label>
              <select
                value={overdue}
                onChange={(e) => setOverdue(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 outline-none"
              >
                <option value="">All Timeframes</option>
                <option value="true">Overdue only</option>
                <option value="false">On-time / Resolved</option>
              </select>
            </div>

            {/* Start Date */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                <Calendar className="w-3 h-3 text-indigo-400" />
                From Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 outline-none"
              />
            </div>

            {/* End Date */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                <Calendar className="w-3 h-3 text-indigo-400" />
                To Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Complaints Table Grid */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-slate-200 dark:bg-slate-850 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : complaints.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl">
            <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-350">No requests found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              No tickets fit the selected filter parameters. Adjust filters and try again.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-250 dark:border-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6">ID</th>
                    <th className="py-4 px-4">Category</th>
                    <th className="py-4 px-4">Resident</th>
                    <th className="py-4 px-4 max-w-xs">Description</th>
                    <th className="py-4 px-4">Priority</th>
                    <th className="py-4 px-4">Status</th>
                    <th className="py-4 px-4">Overdue</th>
                    <th className="py-4 px-4">Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850 text-sm font-medium">
                  {complaints.map((comp) => {
                    let statusColor = 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
                    let StatusIcon = Clock;
                    if (comp.status === 'IN_PROGRESS') {
                      statusColor = 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
                      StatusIcon = TrendingUp;
                    } else if (comp.status === 'RESOLVED') {
                      statusColor = 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
                      StatusIcon = CheckCircle2;
                    }

                    let priorityColor = 'text-slate-500 bg-slate-100 dark:bg-slate-800';
                    if (comp.priority === 'HIGH') {
                      priorityColor = 'text-rose-500 bg-rose-500/10 border border-rose-500/15';
                    } else if (comp.priority === 'MEDIUM') {
                      priorityColor = 'text-amber-500 bg-amber-500/10 border border-amber-500/15';
                    }

                    return (
                      <tr
                        key={comp.id}
                        onClick={() => router.push(`/admin/complaints/${comp.id}`)}
                        className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer ${
                          comp.overdue ? 'bg-rose-500/[0.02]' : ''
                        }`}
                      >
                        <td className="py-4 px-6 font-mono text-xs text-slate-500">
                          #{comp.id.substring(0, 8)}
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 px-2 py-0.5 rounded">
                            {comp.category.name}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-800 dark:text-slate-200">
                          {comp.resident.name}
                        </td>
                        <td className="py-4 px-4 max-w-xs text-slate-700 dark:text-slate-300 truncate">
                          {comp.description}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${priorityColor}`}>
                            {comp.priority}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${statusColor}`}>
                            <StatusIcon className="w-3 h-3 shrink-0" />
                            {comp.status}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {comp.overdue ? (
                            <span className="text-[10px] font-bold uppercase bg-rose-500/15 text-rose-500 border border-rose-500/25 px-2 py-0.5 rounded animate-pulse">
                              Overdue
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">On Time</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-xs text-slate-500">
                          {new Date(comp.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => router.push(`/admin/complaints/${comp.id}`)}
                            className="text-xs font-bold text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            Manage →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
