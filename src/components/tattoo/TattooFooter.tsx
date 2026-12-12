import React from 'react';
import Link from 'next/link';
import { MapPin, Clock, MessageSquare } from 'lucide-react';
import { STUDIO_INFO } from '@/data/studioData';
import { InstagramIcon } from '@/components/icons/InstagramIcon';

export default function TattooFooter() {
  return (
    <footer className="bg-neutral-950 border-t border-white/10 text-neutral-400 py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <img
                src="/logo.jpg"
                alt="IncredibleInkz Tattoo Studio"
                className="w-12 h-12 rounded-full object-cover border border-amber-400/50"
              />
              <div>
                <h3 className="font-serif font-bold text-xl text-white leading-none">
                  {STUDIO_INFO.name}
                </h3>
                <span className="text-[11px] font-mono text-amber-400">
                  Turning your ideas into incredible ink
                </span>
              </div>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Custom tattooing and fine art by our studio artists in Barbados. Built for clean lines and bold healing.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="font-mono text-xs uppercase tracking-wider text-amber-400 mb-2">
              Studio Details
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Private Home Studio, {STUDIO_INFO.location} (Public Studio Soon)</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{STUDIO_INFO.hours}</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              <a
                href={`https://wa.me/${STUDIO_INFO.whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                WhatsApp: {STUDIO_INFO.whatsappDisplay}
              </a>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="font-mono text-xs uppercase tracking-wider text-amber-400 mb-2">
              Quick Links
            </div>
            <div className="flex flex-col space-y-1.5">
              <a href="#portfolio" className="hover:text-white transition-colors">
                Dated Instagram Gallery
              </a>
              <a href="#flash" className="hover:text-white transition-colors">
                Flash Drops
              </a>
              <a href="#booking" className="hover:text-white transition-colors">
                Book or Track Appointment
              </a>
              <a
                href={STUDIO_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                @{STUDIO_INFO.instagramHandle}
              </a>
              <Link href="/admin" className="text-amber-400 hover:text-amber-300 transition-colors">
                Studio Admin & Appointment Ledger
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <span>
            &copy; {new Date().getFullYear()} {STUDIO_INFO.name}. All rights reserved.
          </span>
          <span>18+ Photo ID required for all tattoo appointments.</span>
        </div>
      </div>
    </footer>
  );
}
