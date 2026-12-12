'use client';

import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, CheckCircle2 } from 'lucide-react';
import { AFTERCARE_TIMELINE, STUDIO_FAQS } from '@/data/studioData';

export default function AftercareStandards() {
  const [activePhase, setActivePhase] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section id="aftercare" className="py-20 bg-neutral-900/40 text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Aftercare Interactive Timeline */}
        <div>
          <div className="max-w-2xl mb-10">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold uppercase tracking-widest mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Hospital-Grade Hygiene & Healing</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
              Aftercare <span className="text-amber-300 italic font-normal">Timeline</span>
            </h2>
            <p className="text-neutral-400 text-sm mt-2">
              Follow these steps so your ink heals crisp and vibrant in Barbados weather.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-2">
              {AFTERCARE_TIMELINE.map((item, idx) => (
                <button
                  key={item.phase}
                  type="button"
                  onClick={() => setActivePhase(idx)}
                  className={`w-full text-left p-4 rounded-sm border transition-all ${
                    activePhase === idx
                      ? 'bg-amber-400 text-neutral-950 border-amber-400 font-bold'
                      : 'bg-neutral-950 text-neutral-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="text-[11px] font-mono uppercase tracking-wider opacity-80">
                    {item.phase}
                  </div>
                  <div className="text-sm font-bold mt-0.5">{item.title}</div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-8 bg-neutral-950 border border-white/10 rounded-sm p-6 sm:p-8 flex flex-col justify-center">
              <div className="text-xs font-mono uppercase tracking-widest text-amber-400 mb-2">
                {AFTERCARE_TIMELINE[activePhase].phase}
              </div>
              <h3 className="text-2xl font-serif font-bold text-white mb-5">
                {AFTERCARE_TIMELINE[activePhase].title}
              </h3>
              <ul className="space-y-4">
                {AFTERCARE_TIMELINE[activePhase].steps.map((step) => (
                  <li key={step} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-sm text-neutral-300 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="pt-8 border-t border-white/10">
          <h3 className="text-2xl font-serif font-bold text-white mb-6">
            Frequently Asked Questions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {STUDIO_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-neutral-950 border border-white/10 rounded-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-neutral-900/60 transition-colors"
                  >
                    <span className="text-sm font-bold text-white">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-amber-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-sm text-neutral-400 leading-relaxed border-t border-white/5 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
