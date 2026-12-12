'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Search,
  Send,
  Copy,
  MessageSquare,
  RotateCcw,
  DollarSign,
} from 'lucide-react';
import {
  ARTIST_OPTIONS,
  BODY_PLACEMENTS,
  SIZE_TIERS,
  STUDIO_INFO,
  TATTOO_STYLES,
  TIME_SLOTS,
  TattooBooking,
} from '@/data/studioData';

interface BookingSystemProps {
  prefillStyle?: string;
  prefillIdea?: string;
  prefillPriceBbd?: number | null;
}

export default function BookingSystem({
  prefillStyle,
  prefillIdea,
  prefillPriceBbd,
}: BookingSystemProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'track'>('book');

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [artist, setArtist] = useState<string>(ARTIST_OPTIONS[0]);
  const [style, setStyle] = useState<string>('Black & Grey');
  const [placement, setPlacement] = useState<string>('Forearm');
  const [sizeIndex, setSizeIndex] = useState<number>(2);
  const [tattooIdea, setTattooIdea] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState<string>('1:00 PM');
  const [consentChecked, setConsentChecked] = useState(false);

  // Signature pad state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<TattooBooking | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [isBlockedDay, setIsBlockedDay] = useState(false);
  const [checkingSlots, setCheckingSlots] = useState(false);

  // Tracking state
  const [searchRef, setSearchRef] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingResult, setTrackingResult] = useState<TattooBooking | null>(null);
  const [trackingError, setTrackingError] = useState('');

  useEffect(() => {
    if (!preferredDate) {
      setBookedSlots([]);
      setIsBlockedDay(false);
      return;
    }
    setCheckingSlots(true);
    fetch(`/api/availability?date=${encodeURIComponent(preferredDate)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setBookedSlots(data.bookedTimes || []);
          setIsBlockedDay(Boolean(data.isBlockedDay));
        }
      })
      .catch(() => {})
      .finally(() => setCheckingSlots(false));
  }, [preferredDate]);

  useEffect(() => {
    if (prefillStyle) setStyle(prefillStyle);
    if (prefillIdea) setTattooIdea(prefillIdea);
    if (prefillStyle || prefillIdea) setActiveTab('book');
  }, [prefillStyle, prefillIdea]);

  const selectedTier = SIZE_TIERS[sizeIndex] || SIZE_TIERS[2];
  const estimatedBbd =
    prefillPriceBbd && prefillPriceBbd > 0
      ? prefillPriceBbd
      : Math.round((selectedTier.minBbd + selectedTier.maxBbd) / 2);
  const estimatedUsd = Math.round(estimatedBbd * STUDIO_INFO.usdPerBbd);

  // Canvas helpers
  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    const mouseEvent = e as React.MouseEvent;
    return {
      x: mouseEvent.clientX - rect.left,
      y: mouseEvent.clientY - rect.top,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSigned(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked || !hasSigned) {
      alert('Please confirm you are 18+ and sign inside the consent box before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const sigData = canvasRef.current?.toDataURL('image/png') || '';
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName,
          phone,
          email,
          artist,
          style,
          placement,
          size: selectedTier.label,
          tattooIdea,
          preferredDate: preferredDate || 'Flexible',
          preferredTime,
          estimatedPriceBbd: estimatedBbd,
          depositBbd: selectedTier.depositBbd,
          consentSigned: true,
          consentName: clientName,
          consentSignatureDataUrl: sigData,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubmittedBooking(data.booking);
      } else {
        alert(data.error || 'Could not submit booking. Please check your details.');
      }
    } catch {
      alert('Network error submitting booking. Please try WhatsApp directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSubmit = async (e?: React.FormEvent, overrideCode?: string) => {
    if (e) e.preventDefault();
    const query = (overrideCode ?? searchRef).trim();
    if (!query) return;

    setTrackingLoading(true);
    setTrackingError('');
    setTrackingResult(null);

    try {
      const res = await fetch(`/api/bookings?ref=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setTrackingResult(data.booking);
      } else {
        setTrackingError(data.error || 'No appointment found for that code or phone.');
      }
    } catch {
      setTrackingError('Network error checking appointment status.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const copyRefCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'pending':
        return 1;
      case 'consult_scheduled':
        return 2;
      case 'confirmed':
        return 3;
      case 'completed':
        return 4;
      default:
        return 1;
    }
  };

  const buildWhatsappBookingUrl = (booking: TattooBooking) => {
    const text = [
      `Hello IncredibleInkz, I submitted a booking on your website.`,
      `Ref: ${booking.bookingRef}`,
      `Name: ${booking.clientName}`,
      `Artist: ${booking.artist || 'Any Available Artist'}`,
      `Style: ${booking.style} | Placement: ${booking.placement}`,
      `Size: ${booking.size}`,
      `Preferred: ${booking.preferredDate} at ${booking.preferredTime}`,
      `Idea: ${booking.tattooIdea}`,
    ].join('\n');
    return `https://wa.me/${STUDIO_INFO.whatsappDigits}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="booking" className="py-20 bg-neutral-950 text-white border-t border-white/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="text-amber-400 text-xs font-mono font-bold uppercase tracking-widest">
            Live Studio Scheduling
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight mt-2">
            Book or Track Your <span className="text-amber-300 italic font-normal">Session</span>
          </h2>
          <p className="text-neutral-400 text-sm mt-2 max-w-xl mx-auto">
            Get an instant price estimate, sign your 18+ consent, and lock your slot with our studio artists.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex justify-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab('book')}
            className={`px-6 py-3 rounded-sm text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors ${
              activeTab === 'book'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10 hover:border-white/25'
            }`}
          >
            <Calendar className="w-4 h-4" />
            New Appointment
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`px-6 py-3 rounded-sm text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors ${
              activeTab === 'track'
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 border border-white/10 hover:border-white/25'
            }`}
          >
            <Search className="w-4 h-4" />
            Track Status
          </button>
        </div>

        {/* TAB 1: BOOKING */}
        {activeTab === 'book' && (
          <div className="bg-neutral-900/60 border border-white/10 rounded-sm p-6 sm:p-8">
            {submittedBooking ? (
              <div className="text-center space-y-6 py-6">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-serif font-bold text-white">
                    Request Received
                  </h3>
                  <p className="text-sm text-neutral-400 mt-1">
                    Save your reference code below to check your review and deposit status anytime.
                  </p>
                </div>

                <div className="inline-flex items-center gap-3 px-5 py-3 rounded-sm bg-neutral-950 border border-amber-400/40">
                  <span className="font-mono text-xl font-bold text-amber-300">
                    {submittedBooking.bookingRef}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyRefCode(submittedBooking.bookingRef)}
                    className="p-1.5 rounded-sm bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedCode ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                  <a
                    href={buildWhatsappBookingUrl(submittedBooking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Send to Studio on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchRef(submittedBooking.bookingRef);
                      setActiveTab('track');
                      handleTrackSubmit(undefined, submittedBooking.bookingRef);
                    }}
                    className="px-6 py-3.5 rounded-sm border border-white/20 hover:border-amber-400 text-white text-xs font-bold uppercase tracking-wider"
                  >
                    Track Live Status
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-6">
                {/* Live Estimate Banner */}
                <div className="p-4 rounded-sm bg-neutral-950 border border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-sm bg-amber-400/15 text-amber-300">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                        Estimated Session Quote
                      </div>
                      <div className="text-xl font-bold text-white">
                        ${selectedTier.minBbd} to ${selectedTier.maxBbd} BBD{' '}
                        <span className="text-xs font-mono text-neutral-400">
                          (Approx ${estimatedUsd} USD)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="text-xs font-mono uppercase text-emerald-400">
                      Deposit to Lock Date: ${selectedTier.depositBbd} BBD
                    </div>
                    <div className="text-xs text-neutral-400">
                      Est. Chair Time: {selectedTier.duration}
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      WhatsApp / Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (246) 000-0000"
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Tattoo Specs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Preferred Artist
                    </label>
                    <select
                      value={artist}
                      onChange={(e) => setArtist(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      {ARTIST_OPTIONS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Tattoo Style
                    </label>
                    <select
                      value={style}
                      onChange={(e) => setStyle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      {TATTOO_STYLES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Body Placement
                    </label>
                    <select
                      value={placement}
                      onChange={(e) => setPlacement(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      {BODY_PLACEMENTS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Size Tier
                    </label>
                    <select
                      value={sizeIndex}
                      onChange={(e) => setSizeIndex(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      {SIZE_TIERS.map((tier, idx) => (
                        <option key={tier.label} value={idx}>
                          {tier.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Date & Time Slot */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                      Preferred Time Slot {checkingSlots && '(Checking...)'}
                    </label>
                    {isBlockedDay ? (
                      <div className="p-3 rounded-sm bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                        This date is unavailable on the studio calendar. Please pick another day.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {TIME_SLOTS.map((slot) => {
                          const taken = bookedSlots.includes(slot);
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={taken}
                              onClick={() => setPreferredTime(slot)}
                              className={`py-2 px-2 rounded-sm text-xs font-mono border transition-colors ${
                                taken
                                  ? 'bg-neutral-900/40 text-neutral-600 border-white/5 line-through cursor-not-allowed'
                                  : preferredTime === slot
                                    ? 'bg-amber-400 text-neutral-950 border-amber-400 font-bold'
                                    : 'bg-neutral-950 text-neutral-300 border-white/15 hover:border-white/30'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Concept */}
                <div>
                  <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                    Describe Your Tattoo Idea
                  </label>
                  <textarea
                    rows={3}
                    value={tattooIdea}
                    onChange={(e) => setTattooIdea(e.target.value)}
                    placeholder="Share subject, text, color vs black and grey, or cover-up details..."
                    className="w-full px-3.5 py-2.5 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Digital Consent & Finger Signature */}
                <div className="p-4 rounded-sm bg-neutral-950 border border-white/15 space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="mt-1 accent-amber-400 w-4 h-4"
                    />
                    <span className="text-xs text-neutral-300 leading-relaxed">
                      I confirm I am at least 18 years old, will present valid photo ID at my session, will arrive alone (no extra guests), and understand a ${selectedTier.depositBbd} BBD deposit is required to lock my date and receive private home studio directions.
                    </span>
                  </label>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono uppercase text-neutral-400">
                        Sign With Finger or Mouse *
                      </span>
                      <button
                        type="button"
                        onClick={clearSignature}
                        className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Clear
                      </button>
                    </div>
                    <canvas
                      ref={canvasRef}
                      width={640}
                      height={130}
                      onMouseDown={startDraw}
                      onMouseMove={draw}
                      onMouseUp={stopDraw}
                      onMouseLeave={stopDraw}
                      onTouchStart={startDraw}
                      onTouchMove={draw}
                      onTouchEnd={stopDraw}
                      className="w-full h-32 bg-neutral-900 border border-dashed border-white/25 rounded-sm touch-none cursor-crosshair"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-sm bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-neutral-950 text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting Request...' : 'Submit Appointment Request'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 2: TRACK APPOINTMENT */}
        {activeTab === 'track' && (
          <div className="bg-neutral-900/60 border border-white/10 rounded-sm p-6 sm:p-8 space-y-6">
            <form onSubmit={(e) => handleTrackSubmit(e)} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                placeholder="Enter Reference Code (e.g. INC-2041) or Phone Number..."
                className="flex-1 px-4 py-3 rounded-sm bg-neutral-950 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={trackingLoading}
                className="px-6 py-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider"
              >
                {trackingLoading ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            <div className="text-xs text-neutral-500 font-mono">
              Sample test code:{' '}
              <button
                type="button"
                onClick={() => {
                  setSearchRef('INC-2041');
                  handleTrackSubmit(undefined, 'INC-2041');
                }}
                className="text-amber-300 underline"
              >
                INC-2041
              </button>
            </div>

            {trackingError && (
              <div className="p-4 rounded-sm bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                {trackingError}
              </div>
            )}

            {trackingResult && (
              <div className="p-6 rounded-sm bg-neutral-950 border border-white/15 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <div className="text-xs font-mono text-amber-400">
                      {trackingResult.bookingRef}
                    </div>
                    <h3 className="text-xl font-bold text-white">
                      {trackingResult.clientName}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {trackingResult.style} / {trackingResult.placement} / {trackingResult.size}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-mono uppercase text-neutral-400">
                      Requested Slot
                    </div>
                    <div className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {trackingResult.preferredDate} at {trackingResult.preferredTime}
                    </div>
                  </div>
                </div>

                {/* Progress Steps */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { step: 1, label: 'Request Sent' },
                    { step: 2, label: 'Consult Set' },
                    { step: 3, label: 'Confirmed' },
                    { step: 4, label: 'Completed' },
                  ].map((item) => {
                    const current = getStatusStep(trackingResult.status);
                    const done = current >= item.step;
                    return (
                      <div
                        key={item.step}
                        className={`p-3 rounded-sm border text-center ${
                          done
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-neutral-900 border-white/10 text-neutral-500'
                        }`}
                      >
                        <div className="text-[10px] font-mono uppercase">Step {item.step}</div>
                        <div className="text-xs font-bold mt-0.5">{item.label}</div>
                      </div>
                    );
                  })}
                </div>

                {trackingResult.artistNotes && (
                  <div className="p-4 rounded-sm bg-neutral-900 border border-white/10 text-sm text-neutral-300">
                    <span className="text-xs font-mono uppercase text-amber-400 block mb-1">
                      Studio Notes
                    </span>
                    {trackingResult.artistNotes}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
