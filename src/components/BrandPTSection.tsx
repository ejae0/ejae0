import React from 'react';

interface BrandPTSectionProps {
  onOpenPTModal?: () => void;
  onExplorePTCollection?: () => void;
  onClaimGiftCoupon?: (code: string) => void;
  giftStatus?: 'unclaimed' | 'available' | 'applied' | 'used';
}

export const BrandPTSection: React.FC<BrandPTSectionProps> = () => {
  return (
    <section
      id="pt"
      className="w-full bg-[#111111] text-white my-12 relative overflow-hidden h-[210px] sm:h-[250px] lg:h-[290px] select-none"
    />
  );
};

