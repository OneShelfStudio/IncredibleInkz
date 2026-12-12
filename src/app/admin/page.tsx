'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  DollarSign,
  ExternalLink,
  Flame,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import {
  BookingStatus,
  FlashDrop,
  GalleryPost,
  STUDIO_INFO,
  TATTOO_STYLES,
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

export default function AdminDashboardPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeTab, setActiveTab] = useState<'appointments' | 'gallery' | 'flash' | 'settings'>('appointments');
  const [bookings, setBookings] = useState<TattooBooking[]>([]);
  const [ledger, setLedger] = useState<LedgerStats | null>(null);
  const [gallery, setGallery] = useState<GalleryPost[]>([]);
  const [flashDrops, setFlashDrops] = useState<FlashDrop[]>([]);
  const [loading, setLoading] = useState(false);

  // Schedule & Email settings state
  const [studioSettings, setStudioSettings] = useState({
    ownerEmail: '',
    googleScriptWebhookUrl: '',
    googleScriptSecret: 'incredibleinkz_mail_2026',
    privateStudioPinNote: '',
    blockedDates: [] as string[],
  });
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');
  const [testEmailTarget, setTestEmailTarget] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<TattooBooking | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [quoteDraft, setQuoteDraft] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);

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
        setStudioSettings(sData.settings);
        if (!testEmailTarget && sData.settings.ownerEmail) {
          setTestEmailTarget(sData.settings.ownerEmail);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [testEmailTarget]);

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
          estimatedPriceBbd: Number(quoteDraft) || undefined,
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

  const handleExportCsv = () => {
    const headers = [
      'BookingRef',
      'ClientName',
      'Phone',
      'Style',
      'Placement',
      'PreferredDate',
      'PreferredTime',
      'QuoteBBD',
      'Status',
      'Billable',
      'PlatformFeeBBD',
      'CreatedAt',
    ];
    const rows = bookings.map((b) => [
      b.bookingRef,
      `"${b.clientName.replace(/"/g, '""')}"`,
      `"${b.phone}"`,
      `"${b.style}"`,
      `"${b.placement}"`,
      b.preferredDate,
      b.preferredTime,
      b.estimatedPriceBbd,
      b.status,
      b.feeBillable ? 'YES' : 'NO',
      b.feeBillable ? b.platformFeeBbd : 0,
      b.createdAt,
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

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-neutral-900 border border-white/15 rounded-sm p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-sm bg-amber-400/15 text-amber-300">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold">IncredibleInkz Studio Admin</h1>
              <p className="text-xs text-neutral-400">Appointment & $2 BBD Billing Tracker</p>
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
              className="w-full py-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider"
            >
              Unlock Dashboard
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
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
              <h1 className="font-serif font-bold text-lg text-white leading-none">
                IncredibleInkz Studio Console
              </h1>
              <span className="text-[11px] font-mono text-amber-400">
                Team Portal &bull; $2.00 BBD / Appointment Tracker
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadData}
              className="px-3 py-2 rounded-sm border border-white/15 bg-neutral-950 text-xs font-semibold text-neutral-200 hover:border-amber-400 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              href="/studio"
              className="px-3 py-2 rounded-sm border border-white/15 bg-neutral-950 text-xs font-semibold text-neutral-200 hover:border-amber-400 flex items-center gap-1.5"
            >
              Sanity CMS
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Foolproof 3-Step Studio Guide */}
        <div className="p-4 rounded-sm bg-neutral-900/70 border border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="flex items-start gap-2.5">
            <span className="px-2 py-0.5 rounded-sm bg-amber-400 text-neutral-950 font-black">1</span>
            <div>
              <strong className="text-white block">Review New Request</strong>
              <span className="text-neutral-400">Tap any client on the left to read their idea, placement, and signed 18+ consent.</span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="px-2 py-0.5 rounded-sm bg-emerald-500 text-neutral-950 font-black">2</span>
            <div>
              <strong className="text-white block">Confirm Deposit &amp; Send Pin</strong>
              <span className="text-neutral-400">Tap Confirm Deposit (auto-emails private directions) or tap WhatsApp Pin to send it yourself.</span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="px-2 py-0.5 rounded-sm bg-purple-400 text-neutral-950 font-black">3</span>
            <div>
              <strong className="text-white block">Mark Completed</strong>
              <span className="text-neutral-400">After the session, tap Mark Completed. Your $2.00 BBD per appt ledger updates live.</span>
            </div>
          </div>
        </div>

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
              {ledger?.pendingCount ?? 0} pending review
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
                <span>Platform Billing Ledger ($2.00 BBD / Appt)</span>
              </div>
              <div className="text-3xl font-bold text-white mt-2">
                ${(ledger?.totalFeeDueBbd ?? 0).toFixed(2)} BBD
              </div>
              <div className="text-xs text-neutral-400 mt-1">
                {ledger?.billableCount ?? 0} billable appointments x ${STUDIO_INFO.perApptFeeBbd}.00 BBD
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
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              activeTab === 'appointments'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Appointments ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              activeTab === 'gallery'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Gallery ({gallery.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('flash')}
            className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              activeTab === 'flash'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10'
            }`}
          >
            <Flame className="w-4 h-4" />
            Flash Drops ({flashDrops.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Schedule &amp; Email
          </button>
        </div>

        {/* TAB 1: APPOINTMENTS */}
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
                    placeholder="Search client, phone, or INC-XXXX..."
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
                  <option value="confirmed">Confirmed ($2 Fee)</option>
                  <option value="completed">Completed ($2 Fee)</option>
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
                          {b.feeBillable && (
                            <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              +$2 BBD
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-white mt-1">{b.clientName}</h3>
                        <p className="text-xs text-neutral-400">
                          {b.style} / {b.placement} / {b.preferredDate} at {b.preferredTime}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-white">
                          ${b.estimatedPriceBbd} BBD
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
                        Concept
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
                        Signed 18+ Consent Waiver
                      </span>
                      <img
                        src={selectedBooking.consentSignatureDataUrl}
                        alt="Client signature"
                        className="h-16 object-contain bg-neutral-900 rounded-sm p-1"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                        Quote (BBD)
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
                        Billable Status
                      </label>
                      <div className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/10 text-xs font-mono text-neutral-300">
                        {selectedBooking.feeBillable ? '$2.00 BBD Applied' : 'Not Billed Yet'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                      Artist Notes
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
                  Select an appointment on the left to review details, view consent signature, or update status.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: GALLERY MANAGER */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddGalleryPost}
              className="lg:col-span-4 p-6 rounded-sm bg-neutral-900 border border-white/10 space-y-4 h-fit"
            >
              <h3 className="font-bold text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                Add Dated Gallery Piece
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
                placeholder="Placement (e.g. Forearm)"
                value={newPost.placement}
                onChange={(e) => setNewPost({ ...newPost, placement: e.target.value })}
                className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Image URL or /instagram/filename.jpg"
                value={newPost.imageUrl}
                onChange={(e) => setNewPost({ ...newPost, imageUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Caption / Notes"
                value={newPost.caption}
                onChange={(e) => setNewPost({ ...newPost, caption: e.target.value })}
                className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-sm bg-amber-400 text-neutral-950 text-xs font-black uppercase tracking-wider"
              >
                Publish to Gallery
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {gallery.map((post) => (
                <div
                  key={post.id}
                  className="rounded-sm bg-neutral-900 border border-white/10 overflow-hidden"
                >
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-3">
                    <div className="text-[11px] font-mono text-amber-300">{post.postedAt}</div>
                    <div className="text-sm font-bold text-white truncate">{post.title}</div>
                    <div className="text-xs text-neutral-400">{post.style}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: FLASH DROPS */}
        {activeTab === 'flash' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddFlash}
              className="lg:col-span-4 p-6 rounded-sm bg-neutral-900 border border-white/10 space-y-4 h-fit"
            >
              <h3 className="font-bold text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                Create Flash Drop
              </h3>
              <input
                type="text"
                required
                placeholder="Flash Title"
                value={newFlash.title}
                onChange={(e) => setNewFlash({ ...newFlash, title: e.target.value })}
                className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Price BBD"
                  value={newFlash.priceBbd}
                  onChange={(e) => setNewFlash({ ...newFlash, priceBbd: e.target.value })}
                  className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Total Spots"
                  value={newFlash.spotsTotal}
                  onChange={(e) => setNewFlash({ ...newFlash, spotsTotal: e.target.value })}
                  className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Size (e.g. 3 in)"
                value={newFlash.size}
                onChange={(e) => setNewFlash({ ...newFlash, size: e.target.value })}
                className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
              />
              <input
                type="text"
                placeholder="Image URL"
                value={newFlash.imageUrl}
                onChange={(e) => setNewFlash({ ...newFlash, imageUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-sm bg-amber-400 text-neutral-950 text-xs font-black uppercase tracking-wider"
              >
                Add Flash Drop
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {flashDrops.map((drop) => (
                <div
                  key={drop.id}
                  className="p-4 rounded-sm bg-neutral-900 border border-white/10 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-bold text-white">{drop.title}</div>
                    <div className="text-xs text-neutral-400 font-mono">
                      ${drop.priceBbd} BBD • {drop.size} • {drop.spotsClaimed}/{drop.spotsTotal} claimed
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
        )}

        {/* TAB 4: SCHEDULE & EMAIL AUTOMATION */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 p-6 rounded-sm bg-neutral-900 border border-white/10 space-y-5">
              <h3 className="text-lg font-bold text-white">
                Email Automation &amp; Private Studio Pin
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Exact home studio directions are kept off the public website and emailed automatically only when you mark a booking as Confirmed.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Kyle&apos;s Notification Email
                  </label>
                  <input
                    type="email"
                    value={studioSettings.ownerEmail}
                    onChange={(e) =>
                      setStudioSettings({ ...studioSettings, ownerEmail: e.target.value })
                    }
                    placeholder="kyle@example.com"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Private Home Studio Pin / Arrival Note (Sent on Confirmation)
                  </label>
                  <textarea
                    rows={3}
                    value={studioSettings.privateStudioPinNote}
                    onChange={(e) =>
                      setStudioSettings({
                        ...studioSettings,
                        privateStudioPinNote: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1">
                    Google Apps Script Gmail Relay URL (Same setup as RidgeCars)
                  </label>
                  <input
                    type="url"
                    value={studioSettings.googleScriptWebhookUrl}
                    onChange={(e) =>
                      setStudioSettings({
                        ...studioSettings,
                        googleScriptWebhookUrl: e.target.value,
                      })
                    }
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setSettingsMsg('Saving...');
                      const res = await fetch('/api/settings', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(studioSettings),
                      });
                      setSettingsMsg(res.ok ? 'Settings saved.' : 'Save failed.');
                    }}
                    className="px-5 py-2.5 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider"
                  >
                    Save Settings
                  </button>

                  <input
                    type="email"
                    value={testEmailTarget}
                    onChange={(e) => setTestEmailTarget(e.target.value)}
                    placeholder="Test email recipient"
                    className="px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-xs text-white"
                  />

                  <button
                    type="button"
                    onClick={async () => {
                      setSettingsMsg('Sending test email...');
                      const res = await fetch('/api/settings', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'test_email', to: testEmailTarget }),
                      });
                      const data = await res.json();
                      setSettingsMsg(
                        data.success
                          ? `Test email sent via ${data.provider}.`
                          : data.error || 'Email not configured yet.'
                      );
                    }}
                    className="px-4 py-2.5 rounded-sm border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-bold uppercase tracking-wider"
                  >
                    Send Test Email
                  </button>
                </div>

                {settingsMsg && (
                  <p className="text-xs font-mono text-amber-300">{settingsMsg}</p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-sm bg-neutral-900 border border-white/10 space-y-4">
                <h3 className="text-base font-bold text-white">
                  Phone &amp; Google Calendar Sync (.ics)
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Subscribe to this URL in Google Calendar or Apple Calendar so every new tattoo appointment appears on your phone automatically.
                </p>
                <div className="p-3 rounded-sm bg-neutral-950 border border-white/15 font-mono text-xs text-amber-300 break-all">
                  {typeof window !== 'undefined'
                    ? `${window.location.origin}/api/calendar/feed?key=1830`
                    : '/api/calendar/feed?key=1830'}
                </div>
                <a
                  href="/api/calendar/feed?key=1830"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-neutral-950 border border-white/15 hover:border-amber-400 text-xs font-bold uppercase text-white"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                  Download .ics Calendar File
                </a>
              </div>

              <div className="p-6 rounded-sm bg-neutral-900 border border-white/10 space-y-4">
                <h3 className="text-base font-bold text-white">
                  Blocked Dates / Days Off
                </h3>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={newBlockedDate}
                    onChange={(e) => setNewBlockedDate(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newBlockedDate) return;
                      const nextDates = Array.from(
                        new Set([...studioSettings.blockedDates, newBlockedDate])
                      ).sort();
                      const next = { ...studioSettings, blockedDates: nextDates };
                      setStudioSettings(next);
                      setNewBlockedDate('');
                      await fetch('/api/settings', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(next),
                      });
                    }}
                    className="px-4 py-2 rounded-sm bg-amber-400 text-neutral-950 text-xs font-black uppercase"
                  >
                    Block Day
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {studioSettings.blockedDates.length === 0 ? (
                    <span className="text-xs text-neutral-500">No blocked dates set.</span>
                  ) : (
                    studioSettings.blockedDates.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={async () => {
                          const nextDates = studioSettings.blockedDates.filter((x) => x !== d);
                          const next = { ...studioSettings, blockedDates: nextDates };
                          setStudioSettings(next);
                          await fetch('/api/settings', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(next),
                          });
                        }}
                        className="px-2.5 py-1 rounded-sm bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-mono"
                      >
                        {d} x
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
