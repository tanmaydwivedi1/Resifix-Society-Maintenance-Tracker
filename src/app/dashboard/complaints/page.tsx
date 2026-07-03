'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useToast } from '@/components/Providers';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Plus,
  Loader2,
  Image as ImageIcon,
  X,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  AlertTriangle,
  ChevronRight,
  Filter,
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface Complaint {
  id: string;
  description: string;
  image: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  category: { name: string };
}

const complaintFormSchema = z.object({
  description: z.string().min(10, 'Please write at least 10 characters describing the issue'),
  categoryId: z.string().min(1, 'Please select a complaint category'),
});

type ComplaintFormValues = z.infer<typeof complaintFormSchema>;

function ResidentComplaintsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [showRaiseForm, setShowRaiseForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Image Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintFormSchema),
  });

  // Check query param to auto-open form
  useEffect(() => {
    if (searchParams.get('raise') === 'true') {
      setShowRaiseForm(true);
    }
  }, [searchParams]);

  const fetchComplaints = async () => {
    try {
      const res = await fetch('/api/complaints');
      if (res.ok) {
        const data = await res.json();
        setComplaints(data.complaints);
      }
    } catch (err) {
      console.error(err);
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
    fetchComplaints();
    fetchCategories();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image size exceeds 5MB limit', 'error');
        return;
      }
      if (!file.type.startsWith('image/')) {
        showToast('Only image files are allowed', 'error');
        return;
      }
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
  };

  const onSubmit = async (values: ComplaintFormValues) => {
    setSubmitLoading(true);
    try {
      let imageUrl = null;

      // 1. Upload image if selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          throw new Error('Image upload failed');
        }

        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }

      // 2. Submit complaint
      const complaintRes = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: values.description,
          categoryId: values.categoryId,
          image: imageUrl,
        }),
      });

      if (complaintRes.ok) {
        showToast('Complaint submitted successfully', 'success');
        reset();
        clearImage();
        setShowRaiseForm(false);
        // Clear query params
        router.replace('/dashboard/complaints');
        fetchComplaints();
      } else {
        const errData = await complaintRes.json();
        showToast(errData.error || 'Failed to submit complaint', 'error');
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Error occurred during submission', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const filteredComplaints = complaints.filter((comp) => {
    if (statusFilter === 'ALL') return true;
    return comp.status === statusFilter;
  });

  return (
    <DashboardLayout>
      <div className="relative">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">My Complaints</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                View status updates, histories, and submit new maintenance requests.
              </p>
            </div>
            <button
              onClick={() => setShowRaiseForm(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-5 rounded-xl transition shadow-md shadow-indigo-600/15 duration-250 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              File New Request
            </button>
          </div>

          {/* Filters Row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 flex items-center gap-1.5 shrink-0">
              <Filter className="w-3.5 h-3.5" />
              Filter:
            </span>
            {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer shrink-0 ${
                  statusFilter === status
                    ? 'bg-slate-900 dark:bg-slate-800 text-white border border-slate-700'
                    : 'bg-white dark:bg-[#0f1524] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Complaints List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-slate-200 dark:bg-slate-850 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl">
              <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No complaints found</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                No tickets match the selected filter. Change filters or raise a new request.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredComplaints.map((comp) => {
                let statusColor = 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
                let StatusIcon = Clock;
                if (comp.status === 'IN_PROGRESS') {
                  statusColor = 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
                  StatusIcon = Loader2;
                } else if (comp.status === 'RESOLVED') {
                  statusColor = 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
                  StatusIcon = CheckCircle2;
                }

                let priorityBadge = 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';
                if (comp.priority === 'HIGH') {
                  priorityBadge = 'text-rose-500 bg-rose-500/10 border border-rose-500/15';
                } else if (comp.priority === 'MEDIUM') {
                  priorityBadge = 'text-amber-500 bg-amber-500/10 border border-amber-500/15';
                }

                return (
                  <div
                    key={comp.id}
                    onClick={() => router.push(`/dashboard/complaints/${comp.id}`)}
                    className="p-5 bg-white dark:bg-[#0f1524] border border-slate-200 dark:border-slate-850 rounded-2xl shadow-sm hover:shadow-md dark:hover:border-slate-750 transition-all duration-200 cursor-pointer group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md">
                            {comp.category.name}
                          </span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${priorityBadge}`}>
                            {comp.priority} Priority
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                          {comp.description}
                        </h3>
                        <div className="flex items-center gap-4 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            Filed {new Date(comp.createdAt).toLocaleDateString()}
                          </span>
                          {comp.image && (
                            <span className="flex items-center gap-1 text-indigo-400">
                              <ImageIcon className="w-3.5 h-3.5" />
                              Has Photo
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-850">
                        <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${statusColor}`}>
                          <StatusIcon className={`w-3.5 h-3.5 ${comp.status === 'IN_PROGRESS' ? 'animate-spin' : ''}`} />
                          {comp.status}
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Slide-out Sidebar Form for Raising Complaint */}
        {showRaiseForm && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-[#0f1524] h-full shadow-2xl p-6 md:p-8 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250">
              
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4">
                  <div>
                    <h2 className="text-xl font-bold">Raise New Complaint</h2>
                    <p className="text-xs text-slate-400 mt-1">Submit a ticket to building management</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowRaiseForm(false);
                      router.replace('/dashboard/complaints');
                    }}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  {/* Category Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Department / Category
                    </label>
                    <select
                      {...register('categoryId')}
                      className="w-full py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100"
                    >
                      <option value="">-- Select Category --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <p className="text-xs text-rose-400 mt-1.5">{errors.categoryId.message}</p>
                    )}
                  </div>

                  {/* Description Textarea */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Description of issue
                    </label>
                    <textarea
                      {...register('description')}
                      rows={5}
                      placeholder="Please describe the maintenance issue in detail (e.g. location, severity, when it started)..."
                      className="w-full py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-sm focus:border-indigo-500 outline-none text-slate-800 dark:text-slate-100 resize-none leading-relaxed"
                    />
                    {errors.description && (
                      <p className="text-xs text-rose-400 mt-1.5">{errors.description.message}</p>
                    )}
                  </div>

                  {/* Image Attachment with Preview */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Attach Image (Optional)
                    </label>
                    
                    {!imagePreview ? (
                      <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                          Upload image (PNG, JPG, Max 5MB)
                        </span>
                      </div>
                    ) : (
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950/20 p-2 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imagePreview}
                            alt="Attachment preview"
                            className="w-16 h-16 object-cover rounded-lg border border-slate-100 dark:border-slate-900"
                          />
                          <div className="truncate max-w-[180px]">
                            <span className="text-xs font-bold truncate block">
                              {selectedFile?.name}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {((selectedFile?.size || 0) / (1024 * 1024)).toFixed(2)} MB
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={clearImage}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition mr-2"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-850">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRaiseForm(false);
                        router.replace('/dashboard/complaints');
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
                          Submitting...
                        </>
                      ) : (
                        'Submit Ticket'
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

export default function ResidentComplaints() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      </DashboardLayout>
    }>
      <ResidentComplaintsContent />
    </Suspense>
  );
}
