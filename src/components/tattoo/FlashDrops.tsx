'use client';

import React, { useEffect, useState } from 'react';
import { Flame, Clock, ArrowRight } from 'lucide-react';
import { FlashDrop, SEED_FLASH_DROPS, STUDIO_INFO } from '@/data/studioData';

interface FlashDropsProps {
  onClaimFlash?: (style: string, idea: string, estimatedBbd: number) => void;
}

export default function FlashDrops({ onClaimFlash }: FlashDropsProps) {
  const [drops, setDrops] = useState<FlashDrop[]>(SEED_FLASH_DROPS);

  useEffect(() => {
    fetch('/api/flash')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.flashDrops)) {
          setDrops(data.flashDrops.filter((d: FlashDrop) => d.active));
        }
      })
      .catch(() => {});
  }, []);

  if (drops.length === 0) return null;

  const handleClaim = (drop: FlashDrop) => {
    if (onClaimFlash) {
      onClaimFlash(
        drop.style,
        `Flash Drop Claim: ${drop.title} (${drop.size}) at $${drop.priceBbd} BBD`,
        drop.priceBbd
      );
    }
    const el = document.getElementById('booking');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="flash" className="py-20 bg-neutral-900/50 text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-widest mb-2">
              <Flame className="w-4 h-4" />
              <span>Limited Run Designs</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
              Studio <span className="text-amber-300 italic font-normal">Flash Drops</span>
            </h2>
            <p className="text-neutral-400 text-sm mt-2">
              Fixed-price custom designs with limited booking slots. Claim a spot before it closes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {drops.map((drop) => {
            const remaining = Math.max(0, drop.spotsTotal - drop.spotsClaimed);
            const usdPrice = Math.round(drop.priceBbd * STUDIO_INFO.usdPerBbd);
            return (
              <div
                key={drop.id}
                className="bg-neutral-950 border border-white/10 rounded-sm overflow-hidden flex flex-col justify-between hover:border-amber-400/50 transition-colors"
              >
                <div>
                  <div className="relative h-56 w-full bg-neutral-900">
                    <img
                      src={drop.imageUrl}
                      alt={drop.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-neutral-950/90 border border-white/15 text-xs font-mono text-amber-300">
                      {drop.style}
                    </div>
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-sm bg-red-600 text-white text-xs font-black shadow">
                      ${drop.priceBbd} BBD (${usdPrice} USD)
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <h3 className="text-lg font-bold text-white">{drop.title}</h3>
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-mono">
                      <span>Size: {drop.size}</span>
                      <span>${drop.priceBbd} BBD (${usdPrice} USD)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-amber-300">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {remaining} of {drop.spotsTotal} spots left
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    disabled={remaining === 0}
                    onClick={() => handleClaim(drop)}
                    className="w-full py-3 rounded-sm bg-amber-400 hover:bg-amber-300 disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    {remaining === 0 ? 'Sold Out' : 'Claim This Flash'}
                    {remaining > 0 && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
