'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Calendar, MessageSquare, Shield } from 'lucide-react';
import { InstagramIcon } from '@/components/icons/InstagramIcon';
import { STUDIO_INFO } from '@/data/studioData';

export default function TattooNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Gallery', href: '#portfolio' },
    { label: 'Flash Drops', href: '#flash' },
    { label: 'Artists', href: '#artists' },
    { label: 'Aftercare & FAQ', href: '#aftercare' },
    { label: 'Request Session', href: '#booking' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-neutral-950/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src="/logo.jpg"
            alt="IncredibleInkz Tattoo Studio Logo"
            className="w-11 h-11 rounded-sm object-cover border border-amber-400/50 shadow-md"
          />
          <div>
            <span className="font-serif font-bold text-lg tracking-wide text-white block leading-none">
              {STUDIO_INFO.name}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-400">
              Tattoo Studio &bull; Barbados
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-semibold uppercase tracking-widest text-neutral-300 hover:text-amber-300 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={STUDIO_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="IncredibleInkz Instagram"
            className="p-2 rounded-sm border border-white/10 text-neutral-300 hover:text-amber-300 hover:border-amber-400/40 transition-colors"
          >
            <InstagramIcon className="w-4 h-4" />
          </a>
          <a
            href={`https://wa.me/${STUDIO_INFO.whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-sm border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp
          </a>
          <a
            href="#booking"
            className="px-4 py-2 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            Book Now
          </a>
          <Link
            href="/admin"
            title="Studio Admin Dashboard"
            className="p-2 rounded-sm border border-white/10 text-neutral-400 hover:text-white hover:border-white/30 transition-colors"
          >
            <Shield className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
          className="md:hidden p-2 rounded-sm border border-white/15 text-neutral-200"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-neutral-950 border-b border-white/10 px-4 py-4 space-y-3">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-semibold uppercase tracking-wider text-neutral-200 hover:text-amber-300"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <a
              href={`https://wa.me/${STUDIO_INFO.whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 rounded-sm bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider text-center"
            >
              WhatsApp {STUDIO_INFO.whatsappDisplay}
            </a>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="w-full py-2.5 rounded-sm bg-neutral-900 border border-white/15 text-neutral-300 text-xs font-bold uppercase tracking-wider text-center"
            >
              Studio Admin Dashboard
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
