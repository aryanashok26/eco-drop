import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  Info,
  MapPin,
  Package,
  Search,
  Sparkles,
  Truck,
  User,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { DropletSpinner } from '../components/DropletSpinner';
import { RecordTypeBadge, StatusBadge } from '../components/StatusBadge';
import {
  BOOKINGS_UPDATED_EVENT,
  getAllBookings,
  getBookingById,
} from '../services/bookingService';
import type { Booking, BookingStatus } from '../types/booking';

const TRACK_STEPS: {
  label: string;
  description: string;
  icon: typeof ClipboardCheck;
}[] = [
  {
    label: 'Request Submitted',
    description: 'Booking logged in queue',
    icon: ClipboardCheck,
  },
  {
    label: 'Request Confirmed',
    description: 'Pickup slot approved',
    icon: CheckCircle2,
  },
  {
    label: 'Team Assigned',
    description: 'Collection fleet assigned',
    icon: Truck,
  },
  {
    label: 'E-Waste Collected',
    description: 'Picked up from doorstep',
    icon: Package,
  },
  {
    label: 'Processing',
    description: 'Authorised sorting & dismantling',
    icon: Cog,
  },
  {
    label: 'Completed',
    description: 'Verified recycling completed',
    icon: Sparkles,
  },
];

function getStepIndex(status: BookingStatus): number {
  switch (status) {
    case 'Pending Approval':
      return 0;
    case 'Confirmed':
      return 1;
    case 'Team Assigned':
      return 2;
    case 'Collected':
      return 3;
    case 'Processing':
      return 4;
    case 'Completed':
      return 5;
    case 'Rejected':
      return -1;
  }
}

export function TrackRequestPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQueryId = searchParams.get('id') ?? '';

  const [bookingIdInput, setBookingIdInput] = useState(initialQueryId);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(Boolean(initialQueryId));
  const [hasSearched, setHasSearched] = useState(Boolean(initialQueryId));

  const fetchBooking = async (idToFetch: string) => {
    if (!idToFetch.trim()) {
      setBooking(null);
      setHasSearched(false);
      return;
    }
    setLoading(true);
    setHasSearched(true);
    const found = await getBookingById(idToFetch);
    setBooking(found);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    getAllBookings().then((data) => {
      if (active) setAllBookings(data);
    });

    if (initialQueryId) {
      getBookingById(initialQueryId).then((found) => {
        if (active) {
          setBooking(found);
          setLoading(false);
        }
      });
    }

    const onUpdated = () => {
      getAllBookings().then((data) => {
        if (active) setAllBookings(data);
      });
      const currentParam = new URLSearchParams(window.location.search).get('id');
      if (currentParam) {
        getBookingById(currentParam).then((found) => {
          if (active) setBooking(found);
        });
      }
    };
    window.addEventListener(BOOKINGS_UPDATED_EVENT, onUpdated);
    return () => {
      active = false;
      window.removeEventListener(BOOKINGS_UPDATED_EVENT, onUpdated);
    };
  }, [initialQueryId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = bookingIdInput.trim().toUpperCase();
    if (!cleaned) return;
    setSearchParams({ id: cleaned });
    fetchBooking(cleaned);
  };

  const handleQuickSelect = (id: string) => {
    setBookingIdInput(id);
    setSearchParams({ id });
    fetchBooking(id);
  };

  const currentStepIdx = useMemo(
    () => (booking ? getStepIndex(booking.status) : -1),
    [booking]
  );

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4E8] px-3.5 py-1 text-xs font-bold tracking-wider text-[#208B52] uppercase">
            Live Request Status
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#123D2A] sm:text-4xl">
            Track Your E-Waste Pickup
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#17251D]/70 sm:text-base">
            Enter your unique ECO DROP Booking ID to check pickup approval, fleet
            assignment, and authorised recycling progress.
          </p>
        </motion.div>

        {/* Search Box */}
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 max-w-2xl rounded-3xl border border-[#123D2A]/10 bg-white p-3 shadow-md shadow-[#123D2A]/5 sm:p-3.5"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-3.5 left-4 h-5 w-5 text-[#17251D]/40" />
              <input
                type="text"
                value={bookingIdInput}
                onChange={(e) => setBookingIdInput(e.target.value)}
                placeholder="Enter Booking ID (e.g. ECO-2026-1042)"
                aria-label="Booking ID"
                className="w-full rounded-2xl border border-[#123D2A]/12 bg-[#F8FBF7] py-3 pr-4 pl-12 font-display text-sm font-semibold tracking-wide text-[#123D2A] uppercase placeholder:font-sans placeholder:font-normal placeholder:normal-case focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-7 py-3 text-sm font-semibold text-white shadow-md shadow-[#208B52]/25 transition-all hover:-translate-y-0.5"
            >
              Track Status
            </button>
          </div>
        </form>

        {/* Quick Select Booking IDs for easy testing / live demo */}
        {allBookings.length > 0 && (
          <div className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-medium text-[#17251D]/60">
              Recent &amp; Sample IDs:
            </span>
            {allBookings.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleQuickSelect(item.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                  booking?.id === item.id
                    ? 'border-[#208B52] bg-[#208B52] text-white'
                    : 'border-[#123D2A]/15 bg-white text-[#123D2A] hover:border-[#208B52]/50 hover:bg-[#E5F4E8]'
                }`}
              >
                {item.id} {!item.isSample ? '• Live' : ''}
              </button>
            ))}
          </div>
        )}

        {/* Results Area */}
        <div className="mt-10">
          {loading ? (
            <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-12">
              <DropletSpinner label="Looking up your booking record..." />
            </div>
          ) : booking ? (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Simulated Demo Notice when applicable */}
              {booking.isSample && (
                <div className="flex items-start gap-3 rounded-2xl border border-[#208B52]/25 bg-[#E5F4E8]/80 px-4 py-3.5 text-xs text-[#123D2A] sm:text-sm">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#208B52]" />
                  <p>
                    <strong>Simulated Demo Data:</strong> This record ({booking.id}) is a
                    pre-seeded presentation sample. Its status reflects simulated progress
                    and can be updated live in the{' '}
                    <Link to="/admin" className="font-semibold underline">
                      Admin Dashboard
                    </Link>
                    .
                  </p>
                </div>
              )}

              {/* Summary Card */}
              <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#123D2A]/10 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-2xl font-extrabold text-[#123D2A]">
                        {booking.id}
                      </h2>
                      <RecordTypeBadge isSample={booking.isSample} />
                    </div>
                    <p className="mt-1 text-xs text-[#17251D]/60">
                      Last updated {new Date(booking.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-[#17251D]/60">
                        Customer Name
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-[#123D2A]">
                        {booking.fullName}
                      </p>
                      <p className="text-xs text-[#17251D]/65">{booking.pickupType}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-[#17251D]/60">
                        Pickup Date
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-[#123D2A]">
                        {booking.preferredDate}
                      </p>
                      <p className="text-xs text-[#17251D]/65">
                        {booking.preferredTimeSlot}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-[#17251D]/60">
                        Pickup Address
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-[#123D2A]">
                        {booking.area}
                      </p>
                      <p className="text-xs text-[#17251D]/65">{booking.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <Package className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-[#17251D]/60">
                        E-Waste Category
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-[#123D2A]">
                        {booking.categories.join(', ')}
                      </p>
                      <p className="text-xs text-[#17251D]/65">{booking.quantity}</p>
                    </div>
                  </div>
                </div>

                {booking.assignedTeam && (
                  <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-[#F8FBF7] px-4 py-3 text-sm">
                    <Truck className="h-4 w-4 text-[#208B52]" />
                    <span className="text-[#17251D]/75">Assigned Collection Fleet:</span>
                    <span className="font-semibold text-[#123D2A]">
                      {booking.assignedTeam}
                    </span>
                  </div>
                )}
              </div>

              {/* Animated Progress Tracker */}
              <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#123D2A]">
                    Collection &amp; Recycling Progress
                  </h3>
                  {booking.status !== 'Completed' && booking.status !== 'Rejected' && (
                    <span className="text-xs font-medium text-[#17251D]/65">
                      Recycling completes only after processing confirmation
                    </span>
                  )}
                </div>

                {booking.status === 'Rejected' ? (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-900">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    <div>
                      <p className="font-display text-base font-bold">
                        Pickup Request Rejected
                      </p>
                      <p className="mt-1 text-sm text-rose-800/85">
                        {booking.adminNotes ||
                          'This request could not be scheduled for the selected slot. Please submit a new request or contact our support team.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Horizontal Stepper on Desktop */}
                    <div className="relative mt-8 hidden lg:block">
                      {/* Background line */}
                      <div className="absolute top-6 right-8 left-8 h-1 rounded-full bg-[#E5F4E8]" />
                      {/* Animated active fill line */}
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(currentStepIdx / (TRACK_STEPS.length - 1)) * 100}%`,
                        }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="absolute top-6 left-8 h-1 max-w-[calc(100%-4rem)] rounded-full bg-gradient-to-r from-[#208B52] to-[#32A86B]"
                      />

                      <div className="relative grid grid-cols-6 gap-2">
                        {TRACK_STEPS.map((step, index) => {
                          const Icon = step.icon;
                          const isCompleted = index <= currentStepIdx;
                          const isCurrent = index === currentStepIdx;

                          return (
                            <div
                              key={step.label}
                              className="flex flex-col items-center text-center"
                            >
                              <motion.div
                                initial={{ scale: 0.85, opacity: 0.6 }}
                                animate={{ scale: isCurrent ? 1.08 : 1, opacity: 1 }}
                                transition={{ duration: 0.3, delay: index * 0.06 }}
                                className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-colors ${
                                  isCompleted
                                    ? 'border-[#208B52] bg-[#208B52] text-white shadow-md shadow-[#208B52]/25'
                                    : 'border-[#123D2A]/15 bg-white text-[#17251D]/40'
                                }`}
                              >
                                {isCompleted && index < currentStepIdx ? (
                                  <Check className="h-5 w-5" />
                                ) : (
                                  <Icon className="h-5 w-5" />
                                )}
                              </motion.div>
                              <p
                                className={`mt-3 text-xs font-bold ${
                                  isCompleted ? 'text-[#123D2A]' : 'text-[#17251D]/45'
                                }`}
                              >
                                {step.label}
                              </p>
                              <p className="mt-1 text-[11px] leading-snug text-[#17251D]/60">
                                {step.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vertical Stepper on Mobile & Tablet */}
                    <div className="mt-6 space-y-5 lg:hidden">
                      {TRACK_STEPS.map((step, index) => {
                        const Icon = step.icon;
                        const isCompleted = index <= currentStepIdx;
                        const isLast = index === TRACK_STEPS.length - 1;

                        return (
                          <div key={step.label} className="relative flex gap-4">
                            {!isLast && (
                              <div
                                className={`absolute top-11 bottom-[-20px] left-5 w-0.5 ${
                                  index < currentStepIdx ? 'bg-[#208B52]' : 'bg-[#E5F4E8]'
                                }`}
                              />
                            )}
                            <div
                              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 ${
                                isCompleted
                                  ? 'border-[#208B52] bg-[#208B52] text-white'
                                  : 'border-[#123D2A]/15 bg-white text-[#17251D]/40'
                              }`}
                            >
                              {isCompleted && index < currentStepIdx ? (
                                <Check className="h-4 w-4" />
                              ) : (
                                <Icon className="h-4 w-4" />
                              )}
                            </div>
                            <div className="pt-1">
                              <p
                                className={`text-sm font-bold ${
                                  isCompleted ? 'text-[#123D2A]' : 'text-[#17251D]/50'
                                }`}
                              >
                                {step.label}
                              </p>
                              <p className="text-xs text-[#17251D]/65">
                                {step.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Activity Log */}
                <div className="mt-8 border-t border-[#123D2A]/10 pt-6">
                  <h4 className="text-xs font-bold tracking-wider text-[#123D2A]/70 uppercase">
                    Status Activity Log
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {[...booking.statusHistory].reverse().map((entry, idx) => (
                      <li
                        key={`${entry.status}-${entry.timestamp}-${idx}`}
                        className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-[#F8FBF7] px-4 py-2.5 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#123D2A]">
                            {entry.status}
                          </span>
                          {entry.note && (
                            <span className="ml-2 text-[#17251D]/75">— {entry.note}</span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#17251D]/55">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ) : hasSearched ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-[#123D2A]/10 bg-white p-10 text-center shadow-sm">
              <p className="font-display text-xl font-bold text-[#123D2A]">
                Booking ID Not Found
              </p>
              <p className="mt-2 text-sm text-[#17251D]/70">
                We couldn&apos;t find a booking matching{' '}
                <span className="font-semibold text-[#123D2A]">{bookingIdInput}</span>.
                Check your Booking ID or try one of the sample IDs above.
              </p>
              <Link
                to="/book"
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#208B52] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Schedule a New Pickup
              </Link>
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-[#208B52]/30 bg-white/80 p-10 text-center">
              <p className="font-display text-lg font-bold text-[#123D2A]">
                Ready to Track
              </p>
              <p className="mt-1.5 text-sm text-[#17251D]/70">
                Enter your Booking ID above or click one of the sample/recent ID chips to
                view live tracking details.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
