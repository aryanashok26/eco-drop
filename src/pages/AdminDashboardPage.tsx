import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Filter,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  RotateCcw,
  Search,
  ShieldCheck,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { EcoDropLogo } from '../components/EcoDropLogo';
import { DropletSpinner } from '../components/DropletSpinner';
import { RecordTypeBadge, StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/toastStore';
import {
  BOOKINGS_UPDATED_EVENT,
  computeImpactStats,
  getAllBookings,
  isSupabaseConfigured,
  resetDemoBookings,
  updateBookingStatus,
} from '../services/bookingService';
import {
  BOOKING_STATUSES,
  COLLECTION_TEAMS,
  type Booking,
  type BookingStatus,
} from '../types/booking';

const DEMO_SESSION_KEY = 'ecodrop_demo_admin_session';

interface DemoOperatorSession {
  operatorName: string;
  role: string;
  signedInAt: string;
}

type AdminTab = 'bookings' | 'records';

export function AdminDashboardPage() {
  const { showToast } = useToast();

  const [session, setSession] = useState<DemoOperatorSession | null>(() => {
    try {
      const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
      return raw ? (JSON.parse(raw) as DemoOperatorSession) : null;
    } catch {
      return null;
    }
  });

  const [operatorInput, setOperatorInput] = useState('Aryan Coordinator');
  const [roleInput, setRoleInput] = useState('Operations Coordinator');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [modalStatus, setModalStatus] = useState<BookingStatus>('Pending Approval');
  const [modalTeam, setModalTeam] = useState<string>('');
  const [modalNotes, setModalNotes] = useState<string>('');
  const [savingUpdate, setSavingUpdate] = useState(false);

  useEffect(() => {
    if (!session) return;
    let active = true;
    getAllBookings().then((data) => {
      if (active) {
        setBookings(data);
        setLoading(false);
      }
    });

    const handleUpdate = () => {
      getAllBookings().then((data) => {
        if (active) setBookings(data);
      });
    };
    window.addEventListener(BOOKINGS_UPDATED_EVENT, handleUpdate);
    return () => {
      active = false;
      window.removeEventListener(BOOKINGS_UPDATED_EVENT, handleUpdate);
    };
  }, [session]);

  const stats = useMemo(() => computeImpactStats(bookings), [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (activeTab === 'records') {
        const isRecord = ['Collected', 'Processing', 'Completed'].includes(b.status);
        if (!isRecord) return false;
      } else if (statusFilter !== 'All' && b.status !== statusFilter) {
        return false;
      }

      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.fullName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q) ||
        b.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [activeTab, bookings, searchQuery, statusFilter]);

  const handleDemoLogin = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = operatorInput.trim() || 'EcoDrop Coordinator';
    const nextSession: DemoOperatorSession = {
      operatorName: cleanName,
      role: roleInput,
      signedInAt: new Date().toISOString(),
    };
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    showToast('Demo Admin Session Started', `Signed in as ${cleanName}.`, 'info');
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    setSession(null);
    setSelectedBooking(null);
  };

  const openDetailsModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setModalStatus(booking.status);
    setModalTeam(booking.assignedTeam ?? '');
    setModalNotes(booking.adminNotes ?? '');
  };

  const handleQuickAction = async (
    booking: Booking,
    nextStatus: BookingStatus,
    note?: string
  ) => {
    const updated = await updateBookingStatus(booking.id, nextStatus, { note });
    if (updated) {
      setBookings((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showToast('Status Updated', `${booking.id} is now ${nextStatus}.`, 'success');
    }
  };

  const handleSaveModal = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setSavingUpdate(true);

    let effectiveStatus = modalStatus;
    if (
      modalTeam &&
      modalStatus === 'Pending Approval' &&
      selectedBooking.status === 'Pending Approval'
    ) {
      effectiveStatus = 'Team Assigned';
    }

    const updated = await updateBookingStatus(selectedBooking.id, effectiveStatus, {
      assignedTeam: modalTeam || undefined,
      adminNotes: modalNotes.trim() || undefined,
      note:
        modalTeam && effectiveStatus === 'Team Assigned'
          ? `Assigned to ${modalTeam}.`
          : `Coordinator updated status to ${effectiveStatus}.`,
    });

    setSavingUpdate(false);
    if (updated) {
      setBookings((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSelectedBooking(updated);
      showToast('Booking Updated', `Saved changes for ${updated.id}.`, 'success');
      setSelectedBooking(null);
    }
  };

  const handleResetDemo = async () => {
    const seeded = await resetDemoBookings();
    setBookings(seeded);
    setStatusFilter('All');
    setSearchQuery('');
    showToast('Demo Data Reset', 'Restored initial presentation sample records.', 'info');
  };

  // DEMO LOGIN GATE
  if (!session) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-[#F8FBF7] via-[#E5F4E8]/60 to-[#F8FBF7] px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-[#123D2A]/12 bg-white p-7 shadow-xl shadow-[#123D2A]/10 sm:p-9"
        >
          <div className="flex items-center justify-between">
            <Link to="/">
              <EcoDropLogo size="md" />
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E5F4E8] px-3 py-1 text-[11px] font-bold text-[#208B52] uppercase">
              Demo Gate
            </span>
          </div>

          <h1 className="mt-6 font-display text-2xl font-extrabold text-[#123D2A]">
            Admin Coordinator Portal
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#17251D]/70">
            Prototype demonstration sign-in for managing e-waste bookings, assigning
            collection teams, and updating recycling progress.
          </p>

          <form onSubmit={handleDemoLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="operatorName"
                className="mb-1.5 block text-sm font-medium text-[#123D2A]"
              >
                Coordinator Display Name
              </label>
              <input
                id="operatorName"
                type="text"
                required
                value={operatorInput}
                onChange={(e) => setOperatorInput(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
              />
            </div>

            <div>
              <label
                htmlFor="operatorRole"
                className="mb-1.5 block text-sm font-medium text-[#123D2A]"
              >
                Demo Role
              </label>
              <select
                id="operatorRole"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
              >
                <option value="Operations Coordinator">Operations Coordinator</option>
                <option value="Collection Fleet Lead">Collection Fleet Lead</option>
                <option value="Recycling Compliance Reviewer">
                  Recycling Compliance Reviewer
                </option>
              </select>
            </div>

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#208B52]/25 transition-all hover:-translate-y-0.5"
            >
              <ShieldCheck className="h-4 w-4" />
              Enter Demo Dashboard
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-[#123D2A]/10 bg-[#F8FBF7] p-3.5 text-xs leading-relaxed text-[#17251D]/70">
            <strong>Security Note:</strong> No administrator passwords are hardcoded in the
            frontend. Production deployments connect this route to authenticated role-based
            access control.
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="text-xs font-semibold text-[#208B52] hover:text-[#123D2A]"
            >
              ← Return to ECO DROP Homepage
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FBF7] text-[#17251D]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#123D2A]/10 bg-[#123D2A] p-5 text-[#E5F4E8] lg:flex">
        <div>
          <Link to="/" className="block px-1 py-1">
            <EcoDropLogo variant="light" size="md" />
          </Link>

          <div className="mt-8 space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'bookings'
                  ? 'bg-[#208B52] text-white shadow-sm'
                  : 'text-[#E5F4E8]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Booking Requests
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'records'
                  ? 'bg-[#208B52] text-white shadow-sm'
                  : 'text-[#E5F4E8]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <PackageCheck className="h-4 w-4" />
              Collection Records
            </button>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <p className="px-3 text-[11px] font-bold tracking-wider text-[#B5E48C]/80 uppercase">
              Quick Navigation
            </p>
            <div className="mt-2.5 space-y-1">
              <Link
                to="/"
                className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-[#E5F4E8]/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Home className="h-4 w-4" />
                Public Homepage
              </Link>
              <Link
                to="/track"
                className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-[#E5F4E8]/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ClipboardList className="h-4 w-4" />
                Track Request View
              </Link>
              <button
                type="button"
                onClick={handleResetDemo}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm text-[#E5F4E8]/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
          <p className="text-xs font-semibold text-white">{session.operatorName}</p>
          <p className="text-[11px] text-[#B5E48C]">{session.role}</p>
          <p className="mt-1.5 text-[10px] text-[#E5F4E8]/60">
            Storage: {isSupabaseConfigured() ? 'Supabase Connected' : 'LocalStorage Prototype'}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#123D2A]/10 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] text-[#123D2A] lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-extrabold text-[#123D2A] sm:text-xl">
                {activeTab === 'bookings' ? 'Booking Management' : 'Collection Records'}
              </h1>
              <p className="hidden text-xs text-[#17251D]/65 sm:block">
                Review pickup requests, assign green fleets, and verify completion.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/book"
              className="rounded-xl border border-[#208B52]/25 bg-[#E5F4E8] px-3.5 py-2 text-xs font-semibold text-[#123D2A] transition-colors hover:bg-[#208B52] hover:text-white"
            >
              + New Booking
            </Link>
          </div>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex bg-[#123D2A]/45 backdrop-blur-xs lg:hidden"
            >
              <motion.div
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="flex h-full w-72 flex-col justify-between bg-[#123D2A] p-5 text-[#E5F4E8]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <EcoDropLogo variant="light" size="sm" />
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
                      aria-label="Close admin menu"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-7 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('bookings');
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                        activeTab === 'bookings' ? 'bg-[#208B52] text-white' : 'text-[#E5F4E8]/80'
                      }`}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Booking Requests
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('records');
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                        activeTab === 'records' ? 'bg-[#208B52] text-white' : 'text-[#E5F4E8]/80'
                      }`}
                    >
                      <PackageCheck className="h-4 w-4" />
                      Collection Records
                    </button>
                    <Link
                      to="/"
                      className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-[#E5F4E8]/80"
                    >
                      <Home className="h-4 w-4" />
                      Public Homepage
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        handleResetDemo();
                        setMobileMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-[#E5F4E8]/80"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset Demo Data
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({session.operatorName})
                </button>
              </motion.div>
              <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#123D2A]/10 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#17251D]/65 uppercase">
                  Total Bookings
                </span>
                <ClipboardList className="h-5 w-5 text-[#208B52]" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#123D2A]">
                {stats.totalBookings}
              </p>
              <p className="mt-1 text-xs text-[#17251D]/60">
                {stats.liveCount} live • {stats.sampleCount} sample
              </p>
            </div>

            <div className="rounded-2xl border border-[#123D2A]/10 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#17251D]/65 uppercase">
                  Pending Requests
                </span>
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#123D2A]">
                {stats.pendingRequests}
              </p>
              <p className="mt-1 text-xs text-[#17251D]/60">Awaiting coordinator approval</p>
            </div>

            <div className="rounded-2xl border border-[#123D2A]/10 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#17251D]/65 uppercase">
                  Confirmed Pickups
                </span>
                <Truck className="h-5 w-5 text-sky-600" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#123D2A]">
                {stats.confirmedPickups}
              </p>
              <p className="mt-1 text-xs text-[#17251D]/60">Confirmed or team assigned</p>
            </div>

            <div className="rounded-2xl border border-[#123D2A]/10 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#17251D]/65 uppercase">
                  Completed Collections
                </span>
                <CheckCircle2 className="h-5 w-5 text-[#208B52]" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#123D2A]">
                {stats.completedCollections}
              </p>
              <p className="mt-1 text-xs text-[#17251D]/60">
                {stats.totalEWasteKg} kg processed/collected
              </p>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#123D2A]/10 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#17251D]/40" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Booking ID, customer name, area, phone, or category..."
                className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] py-2.5 pr-4 pl-10 text-sm text-[#17251D] focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
              />
            </div>

            {activeTab === 'bookings' && (
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 shrink-0 text-[#17251D]/55" />
                <select
                  aria-label="Filter bookings by status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as BookingStatus | 'All')
                  }
                  className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-3.5 py-2.5 text-sm font-medium text-[#123D2A] focus:border-[#208B52] focus:bg-white focus:outline-none sm:w-52"
                >
                  <option value="All">All Statuses</option>
                  {BOOKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Bookings List / Table */}
          {loading ? (
            <div className="rounded-2xl border border-[#123D2A]/10 bg-white p-10">
              <DropletSpinner label="Loading bookings..." />
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-[#123D2A]/10 bg-white p-12 text-center">
              <p className="font-display text-lg font-bold text-[#123D2A]">
                No matching records found
              </p>
              <p className="mt-1 text-sm text-[#17251D]/65">
                Try clearing your search filter or submit a new pickup booking.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-hidden rounded-2xl border border-[#123D2A]/10 bg-white shadow-xs xl:block">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#123D2A]/10 bg-[#F8FBF7] text-xs font-bold tracking-wider text-[#123D2A]/75 uppercase">
                        <th className="px-4 py-3.5">Booking ID</th>
                        <th className="px-4 py-3.5">Customer</th>
                        <th className="px-4 py-3.5">Contact</th>
                        <th className="px-4 py-3.5">Type &amp; Address</th>
                        <th className="px-4 py-3.5">E-Waste &amp; Qty</th>
                        <th className="px-4 py-3.5">Pickup Date</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#123D2A]/8">
                      {filteredBookings.map((booking) => (
                        <tr
                          key={booking.id}
                          className="transition-colors hover:bg-[#F8FBF7]/80"
                        >
                          <td className="px-4 py-4 align-top">
                            <div className="font-display font-bold text-[#123D2A]">
                              {booking.id}
                            </div>
                            <div className="mt-1">
                              <RecordTypeBadge isSample={booking.isSample} />
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <p className="font-semibold text-[#17251D]">
                              {booking.fullName}
                            </p>
                            {booking.assignedTeam && (
                              <p className="mt-1 text-xs font-medium text-[#208B52]">
                                {booking.assignedTeam}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-4 align-top text-xs text-[#17251D]/80">
                            <p>{booking.phone}</p>
                            <p className="mt-0.5 text-[#17251D]/60">{booking.email}</p>
                          </td>
                          <td className="max-w-[210px] px-4 py-4 align-top text-xs">
                            <span className="font-semibold text-[#123D2A]">
                              {booking.pickupType}
                            </span>
                            <p className="mt-0.5 line-clamp-2 text-[#17251D]/70">
                              {booking.address}, {booking.area}
                            </p>
                          </td>
                          <td className="max-w-[200px] px-4 py-4 align-top text-xs">
                            <p className="font-medium text-[#17251D]">
                              {booking.categories.join(', ')}
                            </p>
                            <p className="mt-0.5 text-[#17251D]/60">
                              {booking.quantity}
                            </p>
                          </td>
                          <td className="px-4 py-4 align-top text-xs whitespace-nowrap">
                            <p className="font-semibold text-[#123D2A]">
                              {booking.preferredDate}
                            </p>
                            <p className="mt-0.5 text-[#17251D]/60">
                              {booking.preferredTimeSlot}
                            </p>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <StatusBadge status={booking.status} />
                          </td>
                          <td className="px-4 py-4 align-top text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              {booking.status === 'Pending Approval' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuickAction(
                                        booking,
                                        'Confirmed',
                                        'Approved by coordinator.'
                                      )
                                    }
                                    title="Approve booking"
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#E5F4E8] px-2.5 py-1.5 text-xs font-semibold text-[#123D2A] transition-colors hover:bg-[#208B52] hover:text-white"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleQuickAction(
                                        booking,
                                        'Rejected',
                                        'Rejected by coordinator.'
                                      )
                                    }
                                    title="Reject booking"
                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white"
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => openDetailsModal(booking)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#123D2A]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#123D2A] transition-colors hover:bg-[#E5F4E8]"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                Manage
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile / Tablet Cards */}
              <div className="grid gap-4 xl:hidden">
                {filteredBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-2xl border border-[#123D2A]/10 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-base font-extrabold text-[#123D2A]">
                            {booking.id}
                          </span>
                          <RecordTypeBadge isSample={booking.isSample} />
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#17251D]">
                          {booking.fullName} • {booking.pickupType}
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-[#17251D]/75">
                      <p>
                        <strong>Contact:</strong> {booking.phone} ({booking.email})
                      </p>
                      <p>
                        <strong>Address:</strong> {booking.address}, {booking.area}
                      </p>
                      <p>
                        <strong>E-Waste:</strong> {booking.categories.join(', ')} —{' '}
                        {booking.quantity}
                      </p>
                      <p>
                        <strong>Schedule:</strong> {booking.preferredDate} •{' '}
                        {booking.preferredTimeSlot}
                      </p>
                      {booking.assignedTeam && (
                        <p className="font-semibold text-[#208B52]">
                          Assigned Team: {booking.assignedTeam}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#123D2A]/10 pt-3">
                      {booking.status === 'Pending Approval' && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickAction(
                                booking,
                                'Confirmed',
                                'Approved by coordinator.'
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#208B52] px-3.5 py-2 text-xs font-semibold text-white"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickAction(
                                booking,
                                'Rejected',
                                'Rejected by coordinator.'
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => openDetailsModal(booking)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-3.5 py-2 text-xs font-semibold text-[#123D2A]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details &amp; Status
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* BOOKING DETAILS & UPDATE MODAL */}
      <AnimatePresence>
        {selectedBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#123D2A]/45 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#123D2A]/15 bg-white p-6 shadow-2xl sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#123D2A]/10 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-extrabold text-[#123D2A]">
                      {selectedBooking.id}
                    </h2>
                    <RecordTypeBadge isSample={selectedBooking.isSample} />
                  </div>
                  <p className="mt-1 text-xs text-[#17251D]/65">
                    Submitted on{' '}
                    {new Date(selectedBooking.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-xl p-2 text-[#17251D]/60 hover:bg-[#E5F4E8] hover:text-[#123D2A]"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 grid gap-4 rounded-2xl bg-[#F8FBF7] p-4 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-[#17251D]/60">Customer</span>
                  <p className="font-semibold text-[#123D2A]">
                    {selectedBooking.fullName}
                  </p>
                  <p className="text-xs text-[#17251D]/75">{selectedBooking.phone}</p>
                  <p className="text-xs text-[#17251D]/75">{selectedBooking.email}</p>
                </div>
                <div>
                  <span className="text-xs text-[#17251D]/60">Pickup Schedule</span>
                  <p className="font-semibold text-[#123D2A]">
                    {selectedBooking.preferredDate}
                  </p>
                  <p className="text-xs text-[#17251D]/75">
                    {selectedBooking.preferredTimeSlot}
                  </p>
                  <p className="text-xs font-medium text-[#208B52]">
                    {selectedBooking.pickupType} • ~{selectedBooking.estimatedWeightKg} kg
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-xs text-[#17251D]/60">Complete Address</span>
                  <p className="font-medium text-[#17251D]">
                    {selectedBooking.address}, {selectedBooking.area}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-xs text-[#17251D]/60">E-Waste Categories</span>
                  <p className="font-medium text-[#17251D]">
                    {selectedBooking.categories.join(', ')} ({selectedBooking.quantity})
                  </p>
                </div>
                {selectedBooking.instructions && (
                  <div className="sm:col-span-2">
                    <span className="text-xs text-[#17251D]/60">Customer Instructions</span>
                    <p className="text-xs text-[#17251D]/80">
                      {selectedBooking.instructions}
                    </p>
                  </div>
                )}
                {selectedBooking.imageDataUrl && (
                  <div className="sm:col-span-2">
                    <span className="mb-1.5 block text-xs text-[#17251D]/60">
                      Uploaded Photo
                    </span>
                    <img
                      src={selectedBooking.imageDataUrl}
                      alt="Customer e-waste attachment"
                      className="max-h-44 rounded-xl border border-[#123D2A]/10 object-cover"
                    />
                  </div>
                )}
              </div>

              <form onSubmit={handleSaveModal} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="modalStatus"
                      className="mb-1.5 block text-xs font-bold tracking-wider text-[#123D2A] uppercase"
                    >
                      Update Status
                    </label>
                    <select
                      id="modalStatus"
                      value={modalStatus}
                      onChange={(e) => setModalStatus(e.target.value as BookingStatus)}
                      className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-3.5 py-2.5 text-sm font-medium text-[#123D2A] focus:border-[#208B52] focus:bg-white focus:outline-none"
                    >
                      {BOOKING_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="modalTeam"
                      className="mb-1.5 block text-xs font-bold tracking-wider text-[#123D2A] uppercase"
                    >
                      Assign Collection Team
                    </label>
                    <select
                      id="modalTeam"
                      value={modalTeam}
                      onChange={(e) => setModalTeam(e.target.value)}
                      className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-3.5 py-2.5 text-sm font-medium text-[#123D2A] focus:border-[#208B52] focus:bg-white focus:outline-none"
                    >
                      <option value="">Unassigned</option>
                      {COLLECTION_TEAMS.map((team) => (
                        <option key={team} value={team}>
                          {team}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="modalNotes"
                    className="mb-1.5 block text-xs font-bold tracking-wider text-[#123D2A] uppercase"
                  >
                    Coordinator / Recycling Notes
                  </label>
                  <textarea
                    id="modalNotes"
                    rows={2}
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
                    placeholder="Add dispatch note or recycling partner confirmation..."
                    className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-3.5 py-2.5 text-sm text-[#17251D] focus:border-[#208B52] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#123D2A]/10 pt-4">
                  <Link
                    to={`/track?id=${encodeURIComponent(selectedBooking.id)}`}
                    className="text-xs font-semibold text-[#208B52] hover:underline"
                  >
                    Open Public Tracker →
                  </Link>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(null)}
                      className="rounded-xl border border-[#123D2A]/15 px-4 py-2.5 text-sm font-semibold text-[#123D2A] hover:bg-[#F8FBF7]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingUpdate}
                      className="rounded-xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#208B52]/20 hover:opacity-95 disabled:opacity-60"
                    >
                      {savingUpdate ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
