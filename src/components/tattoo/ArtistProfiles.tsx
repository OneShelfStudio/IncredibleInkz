'use client';

import React from 'react';
import { Award, CheckCircle2, MapPin, MessageSquare } from 'lucide-react';
import { STUDIO_INFO } from '@/data/studioData';
import { InstagramIcon } from '@/components/icons/InstagramIcon';

export default function ArtistProfiles() {
  return (
    <section id="artist" className="py-20 bg-neutral-950 text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="relative rounded-sm overflow-hidden border border-white/15 bg-neutral-900 aspect-[4/5]">
              <img
                src="https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=900&q=80"
                alt="Kyle Hackett Tattoo Artist Barbados"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <span className="px-2.5 py-1 rounded-sm bg-amber-400 text-neutral-950 text-[10px] font-black uppercase tracking-wider">
                  Founder & Lead Artist
                </span>
                <h3 className="text-2xl font-serif font-bold text-white mt-2">
                  {STUDIO_INFO.artist}
                </h3>
                <p className="text-xs text-neutral-300 font-mono">
                  @{STUDIO_INFO.instagramHandle}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-widest">
              <Award className="w-4 h-4" />
              <span>The Artist Behind IncredibleInkz</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight">
              Custom Work Built Around <span className="text-amber-300 italic font-normal">Your Story</span>
            </h2>

            <p className="text-neutral-300 text-base leading-relaxed">
              Kyle Hackett founded {STUDIO_INFO.name} in Barbados to give clients clean linework, smooth black and grey shading, and custom compositions that age well in tropical sun. Currently operating by appointment from a private home studio in Vauxhall, Christ Church while preparing to open a full public studio soon.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                'Private home studio now, public storefront opening soon',
                'Exact directions & pin sent after deposit confirmation',
                'Single-use sterile cartridges opened in front of you',
                '18+ only, appointments only, no extra guests allowed',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 p-3 rounded-sm bg-neutral-900/70 border border-white/10"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-neutral-200">{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <a
                href={`https://wa.me/${STUDIO_INFO.whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-sm bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                Message Kyle ({STUDIO_INFO.whatsappDisplay})
              </a>

              <a
                href={STUDIO_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-sm border border-white/20 hover:border-amber-400 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
              >
                <InstagramIcon className="w-4 h-4 text-amber-300" />
                Follow @{STUDIO_INFO.instagramHandle}
              </a>

              <div className="flex items-center gap-1.5 text-xs text-neutral-400 font-mono">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>{STUDIO_INFO.location}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
