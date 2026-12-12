import React from 'react';
import { Calendar, ArrowRight, Star } from 'lucide-react';
import TattooNav from '@/components/tattoo/TattooNav';
import StudioExperience from '@/components/tattoo/StudioExperience';
import TattooFooter from '@/components/tattoo/TattooFooter';
import { STUDIO_INFO } from '@/data/studioData';

export default function HomePage() {
  return (
    <div className="bg-neutral-950 text-white min-h-screen">
      <TattooNav />

      {/* HERO SECTION USING REAL STUDIO WORK */}
      <section className="relative min-h-[82vh] flex items-center justify-center pt-16 pb-16 overflow-hidden">
        <div className="absolute inset-0 z-0 grid grid-cols-3 gap-1 opacity-25">
          <img
            src="/instagram/DgTanLCs4jo.jpg"
            alt="IncredibleInkz realism tattoo"
            className="w-full h-full object-cover"
          />
          <img
            src="/instagram/DgtBDdmsPic.jpg"
            alt="IncredibleInkz sleeve tattoo"
            className="w-full h-full object-cover"
          />
          <img
            src="/instagram/DgPiggBMkDU.jpg"
            alt="IncredibleInkz custom tattoo"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-black via-black/80 to-red-950/35" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="flex justify-center">
            <img
              src="/logo.jpg"
              alt="IncredibleInkz Tattoo Studio"
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover border-2 border-amber-400/70 shadow-2xl shadow-red-950/50"
            />
          </div>
          <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-amber-300">
            {STUDIO_INFO.name} &bull; {STUDIO_INFO.location} &bull; Appointments Only
          </p>

          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold tracking-tight leading-[1.08]">
              Turning Your Ideas <br />
              <span className="text-amber-300 italic font-normal">
                Into Incredible Ink.
              </span>
            </h1>
            <p className="text-neutral-200 text-base sm:text-xl max-w-2xl mx-auto font-light leading-relaxed">
              Black and grey realism, sharp lettering, fine line work, and cover-ups by our Barbados studio artists. Browse our recent work by date and contact us for your custom quote today.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <a
              href="#booking"
              className="w-full sm:w-auto px-8 py-4 rounded-sm bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all flex items-center justify-center gap-2.5"
            >
              <Calendar className="w-4 h-4" />
              Book Your Session
            </a>

            <a
              href="#portfolio"
              className="w-full sm:w-auto px-8 py-4 rounded-sm bg-neutral-950/75 hover:bg-neutral-900 border border-white/25 text-white font-bold text-xs uppercase tracking-[0.2em] hover:border-amber-300 transition-all flex items-center justify-center gap-2"
            >
              View Dated Gallery
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-10 border-t border-white/15">
            <div className="p-4 bg-neutral-950/70 rounded-sm border border-white/10 backdrop-blur-sm">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-white block">100%</span>
              <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Fresh Sealed Needles</span>
            </div>
            <div className="p-4 bg-neutral-950/70 rounded-sm border border-white/10 backdrop-blur-sm">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 block">Custom</span>
              <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Quotes Tailored to You</span>
            </div>
            <div className="p-4 bg-neutral-950/70 rounded-sm border border-white/10 backdrop-blur-sm">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-emerald-400 block">Direct</span>
              <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Online Request &amp; Tracker</span>
            </div>
            <div className="p-4 bg-neutral-950/70 rounded-sm border border-white/10 backdrop-blur-sm">
              <div className="flex items-center justify-center gap-1 text-amber-300">
                <span className="text-2xl sm:text-3xl font-serif font-bold text-white">5.0</span>
                <Star className="w-5 h-5 fill-amber-300 text-amber-300" />
              </div>
              <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Private Studio (Public Soon)</span>
            </div>
          </div>
        </div>
      </section>

      <StudioExperience />
      <TattooFooter />
    </div>
  );
}
