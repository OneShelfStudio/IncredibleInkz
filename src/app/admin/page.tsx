'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  DollarSign,
  Flame,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  ARTIST_OPTIONS,
  BODY_PLACEMENTS,
  BookingStatus,
  FlashDrop,
  GalleryPost,
  SIZE_TIERS,
  STUDIO_INFO,
  TATTOO_STYLES,
  TIME_SLOTS,
  TattooBooking,
} from '@/data/studioData';
import { buildGoogleCalendarUrl } from '@/lib/calendarSync';

interface LedgerStats {
  perApptFeeBbd: number;
  billableCount: number;
  totalFeeDueBbd: number;
  totalBookings: number;
  confirmedCount: number;
  completedCount: number;
  pendingCount: number;
}

const STATUS_BADGE: Record<BookingStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  consult_scheduled: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  completed: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  cancelled: 'bg-red-500/15 text-red-300 border-red-500/30',
  no_show: 'bg-neutral-700/40 text-neutral-400 border-neutral-600',
};

function formatBbdUsd(bbd: number): string {
  const usd = Math.round(bbd * STUDIO_INFO.usdPerBbd * 100) / 100;
  const bbdStr = Number.isInteger(bbd) ? String(bbd) : bbd.toFixed(2);
  const usdStr = Number.isInteger(usd) ? String(usd) : usd.toFixed(2);
  return `$${bbdStr} BBD ($${usdStr} USD)`;
}

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function AdminDashboardPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeTab, setActiveTab] = useState<'schedule' | 'appointments' | 'media'>('schedule');
  const [bookings, setBookings] = useState<TattooBooking[]>([]);
  const [ledger, setLedger] = useState<LedgerStats | null>(null);
  const [gallery, setGallery] = useState<GalleryPost[]>([]);
  const [flashDrops, setFlashDrops] = useState<FlashDrop[]>([]);
  const [loading, setLoading] = useState(false);

  // Full Schedule state
  const [scheduleDate, setScheduleDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [studioSettings, setStudioSettings] = useState({
    ownerEmail: '',
    googleScriptWebhookUrl: '',
    googleScriptSecret: 'incredibleinkz_mail_2026',
    privateStudioPinNote:
      'Vauxhall, Christ Church (Private Home Studio). Directions sent on the morning of your confirmed session.',
    blockedDates: [] as string[],
    blockedSlots: {} as Record<string, string[]>,
  });

  // Appointments filters & detail
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<TattooBooking | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [quoteDraft, setQuoteDraft] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);

  // Manual New Appointment Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [manualForm, setManualForm] = useState({
    clientName: '',
    phone: '',
    email: '',
    artist: ARTIST_OPTIONS[0] as string,
    style: TATTOO_STYLES[0] as string,
    placement: BODY_PLACEMENTS[0] as string,
    size: SIZE_TIERS[2].label as string,
    preferredDate: new Date().toISOString().slice(0, 10),
    preferredTime: TIME_SLOTS[0] as string,
    estimatedPriceBbd: '',
    status: 'confirmed' as BookingStatus,
    tattooIdea: '',
  });

  // New gallery form
  const [newPost, setNewPost] = useState({
    title: '',
    style: 'Black & Grey',
    placement: 'Forearm',
    postedAt: new Date().toISOString().slice(0, 10),
    imageUrl: '',
    caption: '',
    instagramUrl: STUDIO_INFO.instagramUrl,
  });

  // New flash form
  const [newFlash, setNewFlash] = useState({
    title: '',
    style: 'Fine Line',
    size: '3 in',
    priceBbd: '180',
    spotsTotal: '3',
    imageUrl: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, gRes, fRes, sRes] = await Promise.all([
        fetch('/api/bookings'),
        fetch('/api/gallery'),
        fetch('/api/flash'),
        fetch('/api/settings'),
      ]);
      const [bData, gData, fData, sData] = await Promise.all([
        bRes.json(),
        gRes.json(),
        fRes.json(),
        sRes.json(),
      ]);
      if (bData.success) {
        setBookings(bData.bookings || []);
        setLedger(bData.ledger || null);
      }
      if (gData.success) setGallery(gData.posts || []);
      if (fData.success) setFlashDrops(fData.flashDrops || []);
      if (sData.success && sData.settings) {
        setStudioSettings({
          ...sData.settings,
          blockedDates: sData.settings.blockedDates || [],
          blockedSlots: sData.settings.blockedSlots || {},
        });
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadData();
    }
  }, [unlocked, loadData]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '1830') {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Default studio PIN is 1830.');
    }
  };

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const statusOk = statusFilter === 'all' || b.status === statusFilter;
      const queryOk =
        !q ||
        b.bookingRef.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.tattooIdea.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [bookings, statusFilter, searchQuery]);

  const openBookingDetail = (b: TattooBooking) => {
    setSelectedBooking(b);
    setNotesDraft(b.artistNotes || '');
    setQuoteDraft(String(b.estimatedPriceBbd || 0));
  };

  const handleUpdateBooking = async (bookingRef: string, status: BookingStatus) => {
    setSavingUpdate(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef,
          status,
          artistNotes: notesDraft,
          estimatedPriceBbd: Number(quoteDraft) || 0,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedBooking(data.booking);
        await loadData();
      }
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleToggleDayBlock = async (dateStr: string) => {
    const isBlocked = studioSettings.blockedDates.includes(dateStr);
    const nextDates = isBlocked
      ? studioSettings.blockedDates.filter((d) => d !== dateStr)
      : [...studioSettings.blockedDates, dateStr].sort();
    const nextSettings = { ...studioSettings, blockedDates: nextDates };
    setStudioSettings(nextSettings);
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextSettings),
    });
  };

  const handleToggleSlotBlock = async (dateStr: string, slot: string) => {
    const currentDaySlots = studioSettings.blockedSlots?.[dateStr] || [];
    const isBlocked = currentDaySlots.includes(slot);
    const nextDaySlots = isBlocked
      ? currentDaySlots.filter((s) => s !== slot)
      : [...currentDaySlots, slot];

    const nextBlockedSlots = {
      ...(studioSettings.blockedSlots || {}),
      [dateStr]: nextDaySlots,
    };
    const nextSettings = { ...studioSettings, blockedSlots: nextBlockedSlots };
    setStudioSettings(nextSettings);
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextSettings),
    });
  };

  const openManualAddForSlot = (dateStr?: string, slot?: string) => {
    setManualForm((prev) => ({
      ...prev,
      preferredDate: dateStr || scheduleDate,
      preferredTime: slot || TIME_SLOTS[0],
    }));
    setShowAddModal(true);
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...manualForm,
          estimatedPriceBbd: Number(manualForm.estimatedPriceBbd) || 0,
          depositBbd: 0,
          consentSigned: false,
          artistNotes: 'Added manually in Studio Console.',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setShowAddModal(false);
        setManualForm({
          clientName: '',
          phone: '',
          email: '',
          artist: ARTIST_OPTIONS[0],
          style: TATTOO_STYLES[0],
          placement: BODY_PLACEMENTS[0],
          size: SIZE_TIERS[2].label,
          preferredDate: scheduleDate,
          preferredTime: TIME_SLOTS[0],
          estimatedPriceBbd: '',
          status: 'confirmed',
          tattooIdea: '',
        });
        await loadData();
      } else {
        alert(data.error || 'Could not add appointment.');
      }
    } finally {
      setManualSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'BookingRef',
      'ClientName',
      'Phone',
      'Artist',
      'Style',
      'Placement',
      'PreferredDate',
      'PreferredTime',
      'QuoteBBD',
      'Status',
      'Billable',
      'PlatformFeeBBD',
    ];
    const rows = bookings.map((b) => [
      b.bookingRef,
      `"${b.clientName.replace(/"/g, '""')}"`,
      `"${b.phone}"`,
      `"${b.artist || 'Any'}"`,
      `"${b.style}"`,
      `"${b.placement}"`,
      b.preferredDate,
      b.preferredTime,
      b.estimatedPriceBbd,
      b.status,
      b.feeBillable ? 'YES' : 'NO',
      b.feeBillable ? b.platformFeeBbd : 0,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incredibleinkz-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddGalleryPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPost),
    });
    if (res.ok) {
      setNewPost({
        title: '',
        style: 'Black & Grey',
        placement: 'Forearm',
        postedAt: new Date().toISOString().slice(0, 10),
        imageUrl: '',
        caption: '',
        instagramUrl: STUDIO_INFO.instagramUrl,
      });
      await loadData();
    }
  };

  const handleAddFlash = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/flash', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newFlash),
    });
    if (res.ok) {
      setNewFlash({
        title: '',
        style: 'Fine Line',
        size: '3 in',
        priceBbd: '180',
        spotsTotal: '3',
        imageUrl: '',
      });
      await loadData();
    }
  };

  const handleToggleFlash = async (id: string, active: boolean) => {
    await fetch('/api/flash', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, active }),
    });
    await loadData();
  };

  const dayBookings = useMemo(() => {
    const active = new Set(['pending', 'consult_scheduled', 'confirmed', 'completed']);
    return bookings.filter((b) => b.preferredDate === scheduleDate && active.has(b.status));
  }, [bookings, scheduleDate]);

  const isSelectedDayBlocked = studioSettings.blockedDates.includes(scheduleDate);
  const blockedDaySlots = studioSettings.blockedSlots?.[scheduleDate] || [];

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-neutral-900 border border-white/15 rounded-sm p-8 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="IncredibleInkz"
              className="w-12 h-12 rounded-full object-cover border border-amber-400/60"
            />
            <div>
              <h1 className="text-xl font-serif font-bold">IncredibleInkz Studio</h1>
              <p className="text-xs text-neutral-400">Schedule &amp; Client Management</p>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                Studio PIN (Default: 1830)
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter 4-digit PIN"
                className="w-full px-4 py-3 rounded-sm bg-neutral-950 border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400"
              />
            </div>
            {pinError && <p className="text-xs text-red-400">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              Open Studio Console
            </button>
          </form>

          <Link
            href="/"
            className="block text-center text-xs text-neutral-400 hover:text-white pt-2"
          >
            Back to Public Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-neutral-900/70 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-sm border border-white/10 text-neutral-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <img
              src="/logo.jpg"
              alt="IncredibleInkz"
              className="w-9 h-9 rounded-full object-cover border border-amber-400/50"
            />
            <div>
              <h1 className="font-serif font-bold text-base sm:text-lg text-white leading-none">
                IncredibleInkz Studio
              </h1>
              <span className="text-[11px] font-mono text-amber-400">
                Schedule &amp; Booking Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openManualAddForSlot()}
              className="px-3.5 py-2 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              New Appointment
            </button>
            <button
              type="button"
              onClick={loadData}
              className="px-3 py-2 rounded-sm border border-white/15 bg-neutral-950 text-xs font-semibold text-neutral-200 hover:border-amber-400 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI & $2 BBD Ledger Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-sm bg-neutral-900 border border-white/10">
            <div className="flex items-center justify-between text-xs font-mono uppercase text-neutral-400">
              <span>Total Requests</span>
              <Users className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-3xl font-bold text-white mt-2">
              {ledger?.totalBookings ?? bookings.length}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              {ledger?.pendingCount ?? 0} waiting for review
            </div>
          </div>

          <div className="p-5 rounded-sm bg-neutral-900 border border-white/10">
            <div className="flex items-center justify-between text-xs font-mono uppercase text-neutral-400">
              <span>Confirmed &amp; Done</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-bold text-emerald-400 mt-2">
              {ledger?.billableCount ?? 0}
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              {ledger?.confirmedCount ?? 0} confirmed / {ledger?.completedCount ?? 0} completed
            </div>
          </div>

          <div className="p-5 rounded-sm bg-neutral-900 border border-amber-400/40 sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-amber-300">
                <DollarSign className="w-4 h-4" />
                <span>Booking Fee ($2 BBD / $1 USD per Appt)</span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white mt-2">
                {formatBbdUsd(ledger?.totalFeeDueBbd ?? 0)}
              </div>
              <div className="text-xs text-neutral-400 mt-1">
                {ledger?.billableCount ?? 0} confirmed/completed appointments
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              activeTab === 'schedule'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10'
            }`}
          >
            <Clock className="w-4 h-4" />
            Full Schedule
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              activeTab === 'appointments'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10'
            }`}
          >
            <Calendar className="w-4 h-4" />
            All Appointments ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              activeTab === 'media'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Gallery &amp; Flash
          </button>
        </div>

        {/* TAB 1: FULL DAILY SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <div className="p-4 rounded-sm bg-neutral-900 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScheduleDate(shiftDate(scheduleDate, -1))}
                  className="p-2 rounded-sm bg-neutral-950 border border-white/15 hover:border-amber-400"
                  aria-label="Previous day"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="px-3.5 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm font-bold text-white"
                />
                <button
                  type="button"
                  onClick={() => setScheduleDate(shiftDate(scheduleDate, 1))}
                  className="p-2 rounded-sm bg-neutral-950 border border-white/15 hover:border-amber-400"
                  aria-label="Next day"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleDayBlock(scheduleDate)}
                  className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider border ${
                    isSelectedDayBlocked
                      ? 'bg-red-500/20 border-red-500/40 text-red-300'
                      : 'bg-neutral-950 border-white/15 text-neutral-300 hover:border-amber-400'
                  }`}
                >
                  {isSelectedDayBlocked ? 'Day Blocked (Click to Open)' : 'Block Whole Day'}
                </button>
              </div>
            </div>

            {isSelectedDayBlocked && (
              <div className="p-4 rounded-sm bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                {scheduleDate} is marked closed. Clients cannot book online for this date.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {TIME_SLOTS.map((slot) => {
                const bookingInSlot = dayBookings.find((b) => b.preferredTime === slot);
                const isSlotBlocked = blockedDaySlots.includes(slot);

                return (
                  <div
                    key={slot}
                    className={`p-5 rounded-sm border flex flex-col justify-between gap-4 ${
                      bookingInSlot
                        ? 'bg-neutral-900 border-emerald-500/40'
                        : isSlotBlocked
                          ? 'bg-neutral-900/40 border-red-500/30'
                          : 'bg-neutral-900/70 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-base font-bold text-amber-300">
                        {slot}
                      </span>
                      {bookingInSlot ? (
                        <span
                          className={`px-2 py-0.5 rounded-sm text-[10px] font-mono uppercase border ${
                            STATUS_BADGE[bookingInSlot.status]
                          }`}
                        >
                          {bookingInSlot.status.replace('_', ' ')}
                        </span>
                      ) : isSlotBlocked ? (
                        <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono uppercase bg-red-500/15 text-red-300 border border-red-500/30">
                          Blocked
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono uppercase bg-neutral-800 text-neutral-300">
                          Open Slot
                        </span>
                      )}
                    </div>

                    {bookingInSlot ? (
                      <div className="space-y-1.5">
                        <div className="font-bold text-white text-lg">
                          {bookingInSlot.clientName}
                        </div>
                        <div className="text-xs text-neutral-300">
                          {bookingInSlot.style} / {bookingInSlot.placement}
                        </div>
                        <div className="text-xs text-neutral-400">
                          {bookingInSlot.phone}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            openBookingDetail(bookingInSlot);
                            setActiveTab('appointments');
                          }}
                          className="mt-2 w-full py-2 rounded-sm bg-neutral-950 border border-white/15 hover:border-amber-400 text-xs font-bold uppercase text-white"
                        >
                          Manage Booking
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2 pt-2">
                        {!isSlotBlocked && (
                          <button
                            type="button"
                            onClick={() => openManualAddForSlot(scheduleDate, slot)}
                            className="flex-1 py-2.5 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider"
                          >
                            + Book Client
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleSlotBlock(scheduleDate, slot)}
                          className={`px-3 py-2.5 rounded-sm text-xs font-bold uppercase border ${
                            isSlotBlocked
                              ? 'w-full bg-neutral-950 border-white/20 text-white hover:border-amber-400'
                              : 'bg-neutral-950 border-white/15 text-neutral-400 hover:text-red-300'
                          }`}
                        >
                          {isSlotBlocked ? 'Unblock Slot' : 'Block'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: APPOINTMENTS LIST */}
        {activeTab === 'appointments' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search client name or phone..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-sm bg-neutral-900 border border-white/10 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-sm bg-neutral-900 border border-white/10 text-xs font-semibold text-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="consult_scheduled">Consult Scheduled</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="space-y-3">
                {filteredBookings.map((b) => (
                  <div
                    key={b.bookingRef}
                    onClick={() => openBookingDetail(b)}
                    className={`p-4 rounded-sm border cursor-pointer transition-colors ${
                      selectedBooking?.bookingRef === b.bookingRef
                        ? 'bg-neutral-900 border-amber-400'
                        : 'bg-neutral-900/60 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-amber-300 font-bold">
                            {b.bookingRef}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-sm text-[10px] font-mono uppercase border ${
                              STATUS_BADGE[b.status]
                            }`}
                          >
                            {b.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h3 className="font-bold text-white mt-1">{b.clientName}</h3>
                        <p className="text-xs text-neutral-400">
                          {b.style} / {b.placement} / {b.preferredDate} at {b.preferredTime}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-white">
                          {b.estimatedPriceBbd > 0 ? formatBbdUsd(b.estimatedPriceBbd) : 'Quote Pending'}
                        </div>
                        <div className="text-[11px] text-neutral-500">{b.phone}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Detail Panel */}
            <div className="lg:col-span-5">
              {selectedBooking ? (
                <div className="p-6 rounded-sm bg-neutral-900 border border-white/15 space-y-5 sticky top-24">
                  <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <span className="text-xs font-mono text-amber-400">
                        {selectedBooking.bookingRef}
                      </span>
                      <h2 className="text-xl font-bold text-white">
                        {selectedBooking.clientName}
                      </h2>
                      <p className="text-xs text-neutral-400">{selectedBooking.phone}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`https://wa.me/${selectedBooking.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                          `Hello ${selectedBooking.clientName}, your IncredibleInkz appointment (${selectedBooking.bookingRef}) for ${selectedBooking.preferredDate} at ${selectedBooking.preferredTime} is confirmed. Studio directions: ${studioSettings.privateStudioPinNote}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        WhatsApp Pin
                      </a>
                      <a
                        href={buildGoogleCalendarUrl(selectedBooking, studioSettings.privateStudioPinNote)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-sm border border-white/20 hover:border-amber-400 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                      >
                        <Calendar className="w-3.5 h-3.5 text-amber-300" />
                        GCal
                      </a>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-xs font-mono uppercase text-neutral-400 block">
                        Idea / Notes
                      </span>
                      <p className="text-neutral-200 mt-0.5">{selectedBooking.tattooIdea}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="p-2.5 rounded-sm bg-neutral-950 border border-white/10">
                        <span className="text-neutral-400 block">Style &amp; Placement</span>
                        <span className="text-white font-semibold">
                          {selectedBooking.style} ({selectedBooking.placement})
                        </span>
                      </div>
                      <div className="p-2.5 rounded-sm bg-neutral-950 border border-white/10">
                        <span className="text-neutral-400 block">Slot</span>
                        <span className="text-white font-semibold">
                          {selectedBooking.preferredDate} @ {selectedBooking.preferredTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedBooking.consentSignatureDataUrl && (
                    <div className="p-3 rounded-sm bg-neutral-950 border border-white/10">
                      <span className="text-[11px] font-mono uppercase text-emerald-400 block mb-1">
                        Signed 18+ Agreement
                      </span>
                      <img
                        src={selectedBooking.consentSignatureDataUrl}
                        alt="Client signature"
                        className="h-16 object-contain bg-neutral-900 rounded-sm p-1"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                      Quoted Price (BBD) {Number(quoteDraft) > 0 && `= ${formatBbdUsd(Number(quoteDraft))}`}
                    </label>
                    <input
                      type="number"
                      value={quoteDraft}
                      onChange={(e) => setQuoteDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                      Studio Notes
                    </label>
                    <textarea
                      rows={2}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      disabled={savingUpdate}
                      onClick={() => handleUpdateBooking(selectedBooking.bookingRef, 'consult_scheduled')}
                      className="py-2.5 rounded-sm bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-bold uppercase"
                    >
                      Schedule Consult
                    </button>
                    <button
                      type="button"
                      disabled={savingUpdate}
                      onClick={() => handleUpdateBooking(selectedBooking.bookingRef, 'confirmed')}
                      className="py-2.5 rounded-sm bg-emerald-500 text-neutral-950 text-xs font-black uppercase"
                    >
                      Confirm Deposit
                    </button>
                    <button
                      type="button"
                      disabled={savingUpdate}
                      onClick={() => handleUpdateBooking(selectedBooking.bookingRef, 'completed')}
                      className="py-2.5 rounded-sm bg-amber-400 text-neutral-950 text-xs font-black uppercase"
                    >
                      Mark Completed
                    </button>
                    <button
                      type="button"
                      disabled={savingUpdate}
                      onClick={() => handleUpdateBooking(selectedBooking.bookingRef, 'cancelled')}
                      className="py-2.5 rounded-sm bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-bold uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-10 rounded-sm bg-neutral-900/40 border border-white/10 text-center text-sm text-neutral-400">
                  Tap an appointment on the left to view details, set a quote, or confirm.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: GALLERY & FLASH */}
        {activeTab === 'media' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddGalleryPost}
                className="lg:col-span-4 p-6 rounded-sm bg-neutral-900 border border-white/10 space-y-4 h-fit"
              >
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Plus className="w-4 h-4 text-amber-400" />
                  Add Gallery Photo
                </h3>
                <input
                  type="text"
                  required
                  placeholder="Piece Title"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newPost.style}
                    onChange={(e) => setNewPost({ ...newPost, style: e.target.value })}
                    className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                  >
                    {TATTOO_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={newPost.postedAt}
                    onChange={(e) => setNewPost({ ...newPost, postedAt: e.target.value })}
                    className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Photo link or /instagram/photo.jpg"
                  value={newPost.imageUrl}
                  onChange={(e) => setNewPost({ ...newPost, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Caption"
                  value={newPost.caption}
                  onChange={(e) => setNewPost({ ...newPost, caption: e.target.value })}
                  className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-sm bg-amber-400 text-neutral-950 text-xs font-black uppercase tracking-wider"
                >
                  Add to Gallery
                </button>
              </form>

              <div className="lg:col-span-8 space-y-6">
                <form
                  onSubmit={handleAddFlash}
                  className="p-6 rounded-sm bg-neutral-900 border border-white/10 space-y-4"
                >
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-400" />
                    Add Flash Special
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Flash Title"
                      value={newFlash.title}
                      onChange={(e) => setNewFlash({ ...newFlash, title: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                    />
                    <input
                      type="number"
                      required
                      placeholder="Price (BBD)"
                      value={newFlash.priceBbd}
                      onChange={(e) => setNewFlash({ ...newFlash, priceBbd: e.target.value })}
                      className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                    />
                    <input
                      type="number"
                      required
                      placeholder="Spots"
                      value={newFlash.spotsTotal}
                      onChange={(e) => setNewFlash({ ...newFlash, spotsTotal: e.target.value })}
                      className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-sm bg-amber-400 text-neutral-950 text-xs font-black uppercase tracking-wider"
                  >
                    Publish Flash Drop
                  </button>
                </form>

                <div className="space-y-2.5">
                  {flashDrops.map((drop) => (
                    <div
                      key={drop.id}
                      className="p-4 rounded-sm bg-neutral-900 border border-white/10 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-bold text-white">{drop.title}</div>
                        <div className="text-xs text-neutral-400 font-mono">
                          {formatBbdUsd(drop.priceBbd)} &bull; {drop.size} &bull; {drop.spotsClaimed}/{drop.spotsTotal} claimed
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleFlash(drop.id, !drop.active)}
                        className={`px-3.5 py-2 rounded-sm text-xs font-bold uppercase ${
                          drop.active
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-neutral-800 text-neutral-400 border border-white/10'
                        }`}
                      >
                        {drop.active ? 'Active' : 'Paused'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MANUAL NEW APPOINTMENT MODAL */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-neutral-900 border border-white/15 rounded-sm max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-serif font-bold text-white">
                Add Manual Appointment
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-sm bg-neutral-800 text-neutral-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleManualCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={manualForm.clientName}
                    onChange={(e) => setManualForm({ ...manualForm, clientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={manualForm.phone}
                    onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                    placeholder="+1 (246)..."
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={manualForm.preferredDate}
                    onChange={(e) => setManualForm({ ...manualForm, preferredDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Time Slot *
                  </label>
                  <select
                    value={manualForm.preferredTime}
                    onChange={(e) => setManualForm({ ...manualForm, preferredTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Artist
                  </label>
                  <select
                    value={manualForm.artist}
                    onChange={(e) => setManualForm({ ...manualForm, artist: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  >
                    {ARTIST_OPTIONS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Style
                  </label>
                  <select
                    value={manualForm.style}
                    onChange={(e) => setManualForm({ ...manualForm, style: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  >
                    {TATTOO_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Placement
                  </label>
                  <select
                    value={manualForm.placement}
                    onChange={(e) => setManualForm({ ...manualForm, placement: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  >
                    {BODY_PLACEMENTS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Quoted Price (BBD)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 250"
                    value={manualForm.estimatedPriceBbd}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, estimatedPriceBbd: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Initial Status
                  </label>
                  <select
                    value={manualForm.status}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, status: e.target.value as BookingStatus })
                    }
                    className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="consult_scheduled">Consult Scheduled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                  Tattoo Idea / Notes
                </label>
                <textarea
                  rows={2}
                  value={manualForm.tattooIdea}
                  onChange={(e) => setManualForm({ ...manualForm, tattooIdea: e.target.value })}
                  placeholder="Details of the piece..."
                  className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={manualSubmitting}
                className="w-full py-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider"
              >
                {manualSubmitting ? 'Saving...' : 'Save Appointment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
