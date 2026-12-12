import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../data/products';
import { formatWishCount, getProductWishCount } from '../pages/ShopPage';
import { getDailyTimeSaleProducts, getNoonCycleInfo } from '../utils/timeSale';

interface CategoryShowcaseSectionsProps {
  products: Product[];
  onSelectCategory: (category: string) => void;
  onSelectBrand: (brand: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

type ShowcaseSectionConfig =
  | {
      type: 'category';
      id: Product['category'];
      title: string;
      koreanLabel: string;
    }
  | {
      type: 'brand';
      id: string;
      brand: string;
      title: string;
    };

const SHOWCASE_SECTIONS: ShowcaseSectionConfig[] = [
  {
    type: 'category',
    id: 'outer',
    title: 'OUTER',
    koreanLabel: '아우터'
  },
  {
    type: 'brand',
    id: 'verre-studio',
    brand: 'VERRE STUDIO',
    title: 'VERRE STUDIO'
  },
  {
    type: 'category',
    id: 'shoes',
    title: 'SHOES',
    koreanLabel: '신발'
  },
  {
    type: 'brand',
    id: 'koma-studio',
    brand: 'KOMA STUDIO',
    title: 'KOMA STUDIO'
  },
  {
    type: 'category',
    id: 'top',
    title: 'TOP',
    koreanLabel: '상의'
  },
  {
    type: 'brand',
    id: 'mono-form',
    brand: 'MONO FORM',
    title: 'MONO FORM'
  },
  {
    type: 'category',
    id: 'bottom',
    title: 'BOTTOM',
    koreanLabel: '하의'
  },
  {
    type: 'brand',
    id: 'norde-atelier',
    brand: 'NORDE ATELIER',
    title: 'NORDE ATELIER'
  }
];

const getColorHex = (colorName: string): string => {
  const lower = colorName.toLowerCase();
  if (lower.includes('black')) return '#111111';
  if (lower.includes('white') || lower.includes('cream')) return '#f5f5f5';
  if (lower.includes('grey') || lower.includes('gray')) return '#9e9ea0';
  if (lower.includes('navy') || lower.includes('blue')) return '#1a2b49';
  if (lower.includes('beige') || lower.includes('camel')) return '#d4b996';
  if (lower.includes('olive') || lower.includes('green')) return '#4a5b43';
  if (lower.includes('brown')) return '#5a3d28';
  if (lower.includes('red') || lower.includes('burgundy')) return '#8b1e2a';
  if (lower.includes('pink')) return '#e098a8';
  return '#39393b';
};

export const CategoryShowcaseSections: React.FC<CategoryShowcaseSectionsProps> = ({
  products,
  onSelectCategory,
  onSelectBrand,
  onSelectProduct,
  onQuickAddToCart,
  onToggleWishlist,
  isWishlisted
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [sectionPages, setSectionPages] = useState<Record<string, number>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const cycleInfo = useMemo(() => getNoonCycleInfo(now), [now]);

  const timeSaleMap = useMemo(() => {
    const list = getDailyTimeSaleProducts(products, cycleInfo.cycleSeed);
    return new Map(list.map((item) => [item.id, item]));
  }, [products, cycleInfo.cycleSeed]);

  const enrichedProducts = useMemo(
    () => products.map((p) => timeSaleMap.get(p.id) || p),
    [products, timeSaleMap]
  );

  const pickShowcaseItems = (pool: Product[]): Product[] => {
    const sorted = [...pool].sort((a, b) => a.bestRank - b.bestRank);
    const womenTop = sorted.filter((p) => p.gender === 'women').slice(0, 8);
    const menTop = sorted.filter((p) => p.gender === 'men').slice(0, 8);
    const pickedIds = new Set([...womenTop, ...menTop].map((p) => p.id));

    const selected = [...womenTop, ...menTop];
    for (const p of sorted) {
      if (selected.length >= 16) break;
      if (!pickedIds.has(p.id)) {
        selected.push(p);
        pickedIds.add(p.id);
      }
    }

    selected.sort((a, b) => a.bestRank - b.bestRank);
    return selected;
  };

  const mixedSections = useMemo(() => {
    return SHOWCASE_SECTIONS.map((section) => {
      const pool =
        section.type === 'category'
          ? enrichedProducts.filter((p) => p.category === section.id)
          : enrichedProducts.filter(
              (p) => p.brand.toLowerCase() === section.brand.toLowerCase()
            );

      return {
        ...section,
        items: pickShowcaseItems(pool)
      };
    }).filter((section) => section.items.length > 0);
  }, [enrichedProducts]);

  const ITEMS_PER_PAGE = 8;

  const setSectionPage = (key: string, page: number) => {
    setSectionPages((prev) => ({ ...prev, [key]: page }));
  };

  const renderProductCard = (item: Product) => {
    const isWished = isWishlisted(item.id);
    const formattedPrice = item.price.toLocaleString();
    const originalPrice =
      item.discount > 0
        ? Math.round(item.price / (1 - item.discount / 100)).toLocaleString()
        : null;
    const wishCount = getProductWishCount(item, isWished);

    return (
      <div
        key={item.id}
        className="group flex flex-col justify-between relative bg-white rounded-none p-0"
      >
        {/* Image Frame */}
        <div className="relative w-full aspect-square bg-[#f5f5f5] rounded-none overflow-hidden mb-3">
          <img
            src={item.img1}
            alt={item.name}
            referrerPolicy="no-referrer"
            onClick={() => onSelectProduct(item)}
            className="w-full h-full object-cover cursor-pointer group-hover:scale-102 transition-transform duration-500 ease-out"
          />

          {/* Wishlist Pill */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(item.id);
            }}
            className="absolute top-2.5 right-2.5 flex items-center space-x-1 px-2.5 py-1 rounded-full bg-white/90 text-[#111111] hover:text-[#d30005] transition-all z-10 shadow-xs cursor-pointer"
            aria-label="Wishlist"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform active:scale-125 ${
                isWished ? 'text-[#d30005] fill-[#d30005]' : 'text-[#707072]'
              }`}
            />
            <span className="text-[10px] font-mono font-medium text-[#111111]">
              {formatWishCount(wishCount)}
            </span>
          </button>

          {/* Quick Add on Hover */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onQuickAddToCart(item);
            }}
            className={`absolute inset-x-0 bg-[#111111]/95 text-white text-[11px] text-center font-medium opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer uppercase tracking-wider flex items-center justify-center space-x-1.5 z-10 ${
              item.isTimeSale ? 'bottom-8 py-2 border-b border-white/15' : 'bottom-0 py-2.5'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-white" />
            <span>+ Quick Add</span>
          </div>

          {/* Time Sale Bar */}
          {item.isTimeSale && (
            <div className="absolute bottom-0 inset-x-0 h-8 bg-[#111111]/90 text-white px-3 flex items-center justify-between text-[11px] z-10">
              <span className="inline-flex items-center space-x-1.5 font-semibold tracking-tight">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff3b30] animate-pulse" />
                <span>타임세일 중</span>
              </span>
              <span className="tabular-nums text-[#f5f5f5] font-medium">
                {cycleInfo.countdown}
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-1 pt-1">
          {/* Swatch Dot Row */}
          <div className="flex items-center space-x-1.5 pb-1">
            {item.colors.slice(0, 4).map((c, cIdx) => (
              <span
                key={cIdx}
                className={`w-3 h-3 rounded-full border transition-all ${
                  cIdx === 0
                    ? 'ring-1 ring-[#111111] ring-offset-1 border-[#cacacb]'
                    : 'border-[#cacacb]'
                }`}
                style={{ backgroundColor: getColorHex(c) }}
                title={c}
              />
            ))}
          </div>

          {/* Brand & Rating */}
          <div className="flex justify-between items-center text-xs font-medium text-[#707072] uppercase">
            <span
              className="hover:underline cursor-pointer"
              onClick={() => onSelectProduct(item)}
            >
              {item.brand}
            </span>
            <span className="text-[#707072] font-mono text-[11px] flex items-center">
              <Star className="w-3 h-3 text-[#111111] fill-[#111111] mr-0.5" />
              {item.rating}
            </span>
          </div>

          {/* Product Title */}
          <h3
            onClick={() => onSelectProduct(item)}
            className="text-sm font-medium text-[#111111] line-clamp-1 hover:underline cursor-pointer leading-tight"
            title={item.name}
          >
            {item.name}
          </h3>

          {/* Price */}
          <div className="pt-0.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {item.discount > 0 ? (
                <>
                  <span className="text-sm font-medium text-[#d30005] tabular-nums">
                    {formattedPrice}원
                  </span>
                  {originalPrice && (
                    <span className="text-xs text-[#707072] line-through tabular-nums">
                      {originalPrice}원
                    </span>
                  )}
                  <span className="text-xs text-[#d30005] font-medium">
                    {item.discount}% off
                  </span>
                </>
              ) : (
                <span className="text-sm font-medium text-[#111111] tabular-nums">
                  {formattedPrice}원
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-12">
      {mixedSections.map((section) => {
        const sectionKey = `${section.type}-${section.id}`;
        const totalPages = Math.max(1, Math.ceil(section.items.length / ITEMS_PER_PAGE));
        const currentPage = Math.min(sectionPages[sectionKey] || 0, totalPages - 1);
        const visibleItems = section.items.slice(
          currentPage * ITEMS_PER_PAGE,
          (currentPage + 1) * ITEMS_PER_PAGE
        );

        return (
          <section
            key={sectionKey}
            id={sectionKey}
            className="max-w-[1440px] mx-auto px-6 sm:px-8"
          >
            <div className="bg-white border border-[#e5e5e5] rounded-none p-4 sm:p-8 relative">
              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8 pb-4 border-b border-[#e5e5e5]">
                <div>
                  <h2 className="text-xl sm:text-3xl font-medium text-[#111111] tracking-tight">
                    {section.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3 self-start sm:self-auto">
                  {totalPages > 1 && (
                    <div className="flex items-center space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setSectionPage(sectionKey, Math.max(0, currentPage - 1))}
                        disabled={currentPage === 0}
                        aria-label="이전 상품 보기"
                        className="w-8 h-8 rounded-full border border-[#cacacb] bg-white text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-[#111111] disabled:hover:border-[#cacacb] disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-mono text-[#707072] px-1 tabular-nums">
                        {currentPage + 1}/{totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSectionPage(sectionKey, Math.min(totalPages - 1, currentPage + 1))
                        }
                        disabled={currentPage >= totalPages - 1}
                        aria-label="다음 상품 보기"
                        className="w-8 h-8 rounded-full border border-[#cacacb] bg-white text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-[#111111] disabled:hover:border-[#cacacb] disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() =>
                      section.type === 'category'
                        ? onSelectCategory(section.id)
                        : onSelectBrand(section.brand)
                    }
                    className="inline-flex items-center space-x-2 px-5 py-2 rounded-full border border-[#cacacb] bg-white text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111] text-xs font-medium transition-colors cursor-pointer shrink-0"
                  >
                    <span>
                      {section.type === 'category' ? section.koreanLabel : section.title} 전체보기
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 8-Item Curated Product Grid (4x2 on desktop) + Side Arrow Controls */}
              <div className="relative">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8">
                  {visibleItems.map(renderProductCard)}
                </div>

                {currentPage > 0 && (
                  <button
                    type="button"
                    onClick={() => setSectionPage(sectionKey, currentPage - 1)}
                    aria-label="이전 상품 목록"
                    className="absolute -left-2 sm:-left-5 top-[38%] -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white border border-[#cacacb] hover:border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111] shadow-md flex items-center justify-center transition-all cursor-pointer z-20 active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                )}

                {currentPage < totalPages - 1 && (
                  <button
                    type="button"
                    onClick={() => setSectionPage(sectionKey, currentPage + 1)}
                    aria-label="더 많은 상품 보기"
                    className="absolute -right-2 sm:-right-5 top-[38%] -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white border border-[#cacacb] hover:border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111] shadow-md flex items-center justify-center transition-all cursor-pointer z-20 active:scale-95"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
