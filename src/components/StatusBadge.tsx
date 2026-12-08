import type { BookingStatus } from '../types/booking';

const STATUS_STYLES: Record<BookingStatus, string> = {
  'Pending Approval': 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  'Team Assigned': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Collected: 'bg-teal-50 text-teal-800 border-teal-200',
  Processing: 'bg-emerald-50 text-[#123D2A] border-[#32A86B]/30',
  Completed: 'bg-[#E5F4E8] text-[#123D2A] border-[#208B52]/30',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_DOTS: Record<BookingStatus, string> = {
  'Pending Approval': 'bg-amber-500',
  Confirmed: 'bg-sky-500',
  'Team Assigned': 'bg-indigo-500',
  Collected: 'bg-teal-500',
  Processing: 'bg-[#32A86B]',
  Completed: 'bg-[#208B52]',
  Rejected: 'bg-rose-500',
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status]}`} />
      {status}
    </span>
  );
}

export function RecordTypeBadge({ isSample }: { isSample: boolean }) {
  if (isSample) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#123D2A]/15 bg-[#F8FBF7] px-2 py-0.5 text-[11px] font-medium text-[#17251D]/70">
        Sample Demo
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#208B52]/30 bg-[#E5F4E8] px-2 py-0.5 text-[11px] font-semibold text-[#123D2A]">
      Live Request
    </span>
  );
}
