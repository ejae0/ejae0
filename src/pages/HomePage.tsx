import React from 'react';
import { HeroSlider } from '../components/HeroSlider';
import { BentoGrid } from '../components/BentoGrid';
import { CategoryShowcaseSections } from '../components/CategoryShowcaseSections';
import { Product } from '../data/products';
import { NavTabType } from '../components/Header';

interface HomePageProps {
  products: Product[];
  onNavigateTab: (tab: NavTabType) => void;
  onOpenPTModal: () => void;
  onSelectBrand: (brand: string) => void;
  onSelectCategory: (gender: 'all' | 'women' | 'men', category: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  highlightProduct: Product;
  onClaimGiftCoupon: (code: string) => void;
  ptGiftStatus?: 'unclaimed' | 'available' | 'applied' | 'used';
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  onNavigateTab,
  onSelectBrand,
  onSelectCategory,
  onSelectProduct,
  onQuickAddToCart,
  onToggleWishlist,
  isWishlisted,
  highlightProduct
}) => {
  return (
    <div className="space-y-12">
      {/* 1. Hero Editorial Slider (Towering Display Typography & White Pill CTA) */}
      <HeroSlider
        onExploreShop={() => onNavigateTab('shop')}
        onViewPT={() => onNavigateTab('new')}
      />

      {/* 2. Today's Bento Editorial (Nike editorial bento tile layout) */}
      <BentoGrid
        onSelectBrand={(brand) => {
          onSelectBrand(brand);
          onNavigateTab('shop');
        }}
        onSelectCategory={(gender, category) => {
          onSelectCategory(gender, category);
          onNavigateTab('shop');
        }}
        onQuickAddToCart={onQuickAddToCart}
        onToggleWishlist={onToggleWishlist}
        isWishlisted={isWishlisted}
        highlightProduct={highlightProduct}
      />

      {/* 3. Category & Brand Showcase Sections */}
      <CategoryShowcaseSections
        products={products}
        onSelectCategory={(category) => {
          onSelectCategory('all', category);
          onNavigateTab('shop');
        }}
        onSelectBrand={(brand) => {
          onSelectBrand(brand);
          onNavigateTab('shop');
        }}
        onSelectProduct={onSelectProduct}
        onQuickAddToCart={onQuickAddToCart}
        onToggleWishlist={onToggleWishlist}
        isWishlisted={isWishlisted}
      />
    </div>
  );
};
