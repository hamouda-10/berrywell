import React, { useState } from 'react';
import { Plus, Eye, Check } from 'lucide-react';
import { PRODUCTS, Product, formatEgp } from '../data/storeData';

interface MenuSectionProps {
  onAddToCart: (product: Product, size: 'وسط' | 'كبير', quantity: number) => void;
  onInspectProduct: (product: Product) => void;
}

type FilterKey = 'all' | 'berry' | 'tropical' | 'protein';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'كل الأطباق' },
  { key: 'berry', label: 'توت وآساي' },
  { key: 'tropical', label: 'استوائي ومنعش' },
  { key: 'protein', label: 'بروتين وطاقة' },
];

export const MenuSection: React.FC<MenuSectionProps> = ({ onAddToCart, onInspectProduct }) => {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, 'وسط' | 'كبير'>>({});
  const [addedFeedback, setAddedFeedback] = useState<Record<string, boolean>>({});

  const filteredProducts =
    activeFilter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeFilter);

  const getSize = (id: string): 'وسط' | 'كبير' => selectedSizes[id] || 'وسط';

  const handleQuickAdd = (product: Product) => {
    const size = getSize(product.id);
    onAddToCart(product, size, 1);
    setAddedFeedback((prev) => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
      setAddedFeedback((prev) => ({ ...prev, [product.id]: false }));
    }, 1100);
  };

  return (
    <section id="bowls" className="py-20 md:py-28 px-5 sm:px-8 lg:px-12 bg-[#FAF8F6]">
      <div className="max-w-[1200px] mx-auto">
        {/* Section Header + Category Filter Control */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#1F171A]/10">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-wide text-[#9A3E5D] mb-2">
              قائمة بيري ويل اليومية · محضّرة طازجة عند الطلب
            </p>
            <h2 className="font-ruqaa text-4xl sm:text-5xl font-bold text-[#1F171A] leading-tight">
              أطباق السموذي المميّزة
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5C4E53] leading-relaxed">
              جميع أطباقنا تُخلط على البارد بدون سكر مضاف أو مواد حافظة، وتُقدم بأسعار شاملة الضريبة مع توصيل مبرد داخل القاهرة والجيزة والإسكندرية.
            </p>
          </div>

          {/* Interactive Category Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="تصفية الأطباق"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE6] rounded-xl self-start md:self-auto"
          >
            {FILTERS.map((f) => {
              const isActive = activeFilter === f.key;
              return (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveFilter(f.key)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#1F171A] shadow-sm'
                      : 'text-[#5C4E53] hover:text-[#1F171A]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Uniform 3-Column Storefront Product Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => {
            const size = getSize(product.id);
            const currentPrice =
              size === 'كبير' ? product.priceEgp + product.largeExtraEgp : product.priceEgp;
            const isAdded = Boolean(addedFeedback[product.id]);

            return (
              <article
                key={product.id}
                className="group bg-white rounded-2xl border border-[#1F171A]/8 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(31,23,26,0.08)]"
              >
                {/* Product Media Stage (uniform 4:3 aspect ratio) */}
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: product.bgTint }}
                  onClick={() => onInspectProduct(product)}
                >
                  {product.imageType === 'sprite' && product.spriteClass ? (
                    <div
                      role="img"
                      aria-label={product.name}
                      className={`bw-card-sprite ${product.spriteClass} w-[74%] aspect-[900/880] transition-transform duration-300 group-hover:scale-105`}
                    />
                  ) : (
                    <img
                      src={product.photoUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectProduct(product);
                    }}
                    aria-label={`عرض تفاصيل ${product.name}`}
                    className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/90 text-[#1F171A] inline-flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shadow-sm cursor-pointer hover:bg-white"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>

                {/* Clean Product Info & Purchase Controls */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* Unboxed quiet metadata */}
                  <div className="flex items-center justify-between text-xs text-[#7A6B70] font-medium">
                    <span>{product.categoryLabel}</span>
                    <span className="tabular-nums">
                      {product.calories} سعر · {product.proteinGrams} جم بروتين
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    className="mt-1.5 text-right cursor-pointer"
                  >
                    <h3 className="font-ruqaa text-2xl font-bold text-[#1F171A] group-hover:text-[#9A3E5D] transition-colors">
                      {product.name}
                    </h3>
                  </button>

                  <p className="mt-1.5 text-sm text-[#5C4E53] leading-relaxed line-clamp-2 flex-1">
                    {product.subtitle}
                  </p>

                  {/* Size Switcher */}
                  <div className="mt-4 flex items-center justify-between gap-3 pt-4 border-t border-[#1F171A]/8">
                    <div className="inline-flex items-center p-0.5 bg-[#F4F0ED] rounded-lg text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedSizes((prev) => ({ ...prev, [product.id]: 'وسط' }))
                        }
                        className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                          size === 'وسط'
                            ? 'bg-white text-[#1F171A] shadow-xs'
                            : 'text-[#6A5A60] hover:text-[#1F171A]'
                        }`}
                      >
                        وسط
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedSizes((prev) => ({ ...prev, [product.id]: 'كبير' }))
                        }
                        className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                          size === 'كبير'
                            ? 'bg-white text-[#1F171A] shadow-xs'
                            : 'text-[#6A5A60] hover:text-[#1F171A]'
                        }`}
                      >
                        كبير
                      </button>
                    </div>

                    <div className="text-left">
                      <span className="text-lg font-extrabold text-[#1F171A] tabular-nums">
                        {formatEgp(currentPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Primary Action Button */}
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product)}
                    className="mt-4 w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
                    style={{
                      backgroundColor: isAdded ? '#2E7D5B' : '#1F171A',
                    }}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>أُضيف إلى السلة</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>أضف للسلة</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
