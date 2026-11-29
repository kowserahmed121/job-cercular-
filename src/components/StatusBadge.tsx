import {
  CheckCircle2,
  Clock,
  FileEdit,
  Loader2,
  Star,
  XCircle,
  Lock,
  Radio,
} from 'lucide-react';
import type { ApplicationStatus, CircularStatus } from '../types';

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case 'Pending':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border bg-amber-50 text-amber-800 border-amber-200 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Pending
        </span>
      );
    case 'Processing':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border bg-sky-50 text-sky-800 border-sky-200 whitespace-nowrap">
          <Loader2 className="w-3.5 h-3.5 shrink-0" />
          Processing
        </span>
      );
    case 'Shortlisted':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border bg-indigo-50 text-indigo-800 border-indigo-200 whitespace-nowrap">
          <Star className="w-3.5 h-3.5 shrink-0" />
          Shortlisted
        </span>
      );
    case 'Approved':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border bg-emerald-50 text-emerald-800 border-emerald-200 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Approved
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border bg-rose-50 text-rose-800 border-rose-200 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          Rejected
        </span>
      );
  }
}

export function CircularStatusBadge({ status }: { status: CircularStatus }) {
  switch (status) {
    case 'Open':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border bg-emerald-50 text-emerald-800 border-emerald-200 whitespace-nowrap">
          <Radio className="w-3 h-3 shrink-0" />
          Open
        </span>
      );
    case 'Closed':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border bg-rose-50 text-rose-800 border-rose-200 whitespace-nowrap">
          <Lock className="w-3 h-3 shrink-0" />
          Closed
        </span>
      );
    case 'Draft':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border bg-slate-100 text-slate-700 border-slate-200 whitespace-nowrap">
          <FileEdit className="w-3 h-3 shrink-0" />
          Draft
        </span>
      );
  }
}
