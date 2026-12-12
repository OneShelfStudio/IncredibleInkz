'use client';

import React from 'react';
import { Award, CheckCircle2, MapPin, MessageSquare } from 'lucide-react';
import { STUDIO_INFO } from '@/data/studioData';
import { InstagramIcon } from '@/components/icons/InstagramIcon';

export default function ArtistProfiles() {
  const artists = [
    {
      name: 'Lead Artist (Founder)',
      role: 'Black & Grey Realism / Sleeves / Cover-Ups',
      image: '/instagram/DgTanLCs4jo.jpg',
      bio: 'Known for smooth black and grey shading, full sleeve compositions, and high-contrast cover-ups built to heal clean in tropical weather.',
    },
    {
      name: 'Partner Artist',
      role: 'Fine Line / Lettering / Piercing & Custom Pieces',
      image: '/instagram/Dfx8LKzsYI2.jpg',
      bio: 'Specializing in crisp script, delicate single-needle placement, and custom studio commissions alongside our lead artist.',
    },
  ];

  return (
    <section id="artists" className="py-20 bg-neutral-950 text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-widest mb-2">
              <Award className="w-4 h-4" />
              <span>The Team Behind IncredibleInkz</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight">
              Our <span className="text-amber-300 italic font-normal">Artists</span>
            </h2>
            <p className="text-neutral-300 text-base leading-relaxed mt-3">
              Operating by appointment from our private home studio in Vauxhall, Christ Church while expanding to a full public storefront soon. Every session starts with custom stencil sizing and hospital-grade single-use cartridges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/${STUDIO_INFO.whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              WhatsApp Studio
            </a>
            <a
              href={STUDIO_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-sm border border-white/20 hover:border-amber-400 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <InstagramIcon className="w-4 h-4 text-amber-300" />
              @{STUDIO_INFO.instagramHandle}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {artists.map((artist) => (
            <div
              key={artist.name}
              className="bg-neutral-900/60 border border-white/10 rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-5 relative h-64 sm:h-auto bg-neutral-950">
                <img
                  src={artist.image}
                  alt={artist.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
                <div>
                  <span className="px-2.5 py-1 rounded-sm bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10px] font-mono uppercase tracking-wider">
                    IncredibleInkz
                  </span>
                  <h3 className="text-xl font-serif font-bold text-white mt-3">
                    {artist.name}
                  </h3>
                  <p className="text-xs font-mono text-amber-400 mt-1">{artist.role}</p>
                  <p className="text-sm text-neutral-300 leading-relaxed mt-3">
                    {artist.bio}
                  </p>
                </div>

                <a
                  href="#booking"
                  className="inline-flex items-center justify-center py-2.5 px-4 rounded-sm bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-black uppercase tracking-wider transition-colors"
                >
                  Request This Artist
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            'Private home studio now, public storefront opening soon',
            'Exact directions & pin sent after deposit confirmation',
            'Single-use sterile cartridges opened in front of you',
            '18+ only, appointments only, no extra guests allowed',
          ].map((item) => (
            <div
              key={item}
              className="flex items-start gap-2.5 p-3.5 rounded-sm bg-neutral-900/70 border border-white/10"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-xs text-neutral-200">{item}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
          <MapPin className="w-4 h-4 text-amber-400" />
          <span>{STUDIO_INFO.location} &bull; {STUDIO_INFO.hours}</span>
        </div>
      </div>
    </section>
  );
}
