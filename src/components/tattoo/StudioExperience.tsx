'use client';

import React, { useState } from 'react';
import PortfolioGrid from './PortfolioGrid';
import FlashDrops from './FlashDrops';
import ArtistProfiles from './ArtistProfiles';
import BookingSystem from './BookingSystem';
import AftercareStandards from './AftercareStandards';

export default function StudioExperience() {
  const [prefillStyle, setPrefillStyle] = useState<string | undefined>(undefined);
  const [prefillIdea, setPrefillIdea] = useState<string | undefined>(undefined);
  const [prefillPriceBbd, setPrefillPriceBbd] = useState<number | null>(null);

  const handleSelectForBooking = (style: string, idea: string) => {
    setPrefillStyle(style);
    setPrefillIdea(idea);
    setPrefillPriceBbd(null);
  };

  const handleClaimFlash = (style: string, idea: string, priceBbd: number) => {
    setPrefillStyle(style);
    setPrefillIdea(idea);
    setPrefillPriceBbd(priceBbd);
  };

  return (
    <>
      <PortfolioGrid onSelectForBooking={handleSelectForBooking} />
      <FlashDrops onClaimFlash={handleClaimFlash} />
      <ArtistProfiles />
      <BookingSystem
        prefillStyle={prefillStyle}
        prefillIdea={prefillIdea}
        prefillPriceBbd={prefillPriceBbd}
      />
      <AftercareStandards />
    </>
  );
}
