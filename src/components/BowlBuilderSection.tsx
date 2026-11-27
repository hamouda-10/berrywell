import React, { useState, useMemo } from 'react';
import { Check, ShoppingBag, RotateCcw } from 'lucide-react';
import {
  BUILDER_BASES,
  BUILDER_FRUITS,
  BUILDER_TOPPINGS,
  CartItem,
  formatEgp,
} from '../data/storeData';

interface BowlBuilderSectionProps {
  onAddCustomBowl: (item: CartItem) => void;
}

export const BowlBuilderSection: React.FC<BowlBuilderSectionProps> = ({ onAddCustomBowl }) => {
  const [selectedBaseId, setSelectedBaseId] = useState<string>(BUILDER_BASES[0].id);
  const [selectedFruits, setSelectedFruits] = useState<string[]>(['f-strawberry', 'f-banana']);
  const [selectedToppings, setSelectedToppings] = useState<string[]>(['t-granola', 't-chia']);
  const [added, setAdded] = useState<boolean>(false);

  const selectedBase = useMemo(
    () => BUILDER_BASES.find((b) => b.id === selectedBaseId) || BUILDER_BASES[0],
    [selectedBaseId]
  );

  const toggleItem = (list: string[], id: string, max: number, setter: (v: string[]) => void) => {
    if (list.includes(id)) {
      setter(list.filter((item) => item !== id));
    } else if (list.length < max) {
      setter([...list, id]);
    }
  };

  const summary = useMemo(() => {
    const fruits = BUILDER_FRUITS.filter((f) => selectedFruits.includes(f.id));
    const toppings = BUILDER_TOPPINGS.filter((t) => selectedToppings.includes(t.id));

    const totalPrice =
      selectedBase.priceEgp +
      fruits.reduce((acc, f) => acc + f.priceEgp, 0) +
      toppings.reduce((acc, t) => acc + t.priceEgp, 0);

    const totalCalories =
      selectedBase.calories +
      fruits.reduce((acc, f) => acc + f.calories, 0) +
      toppings.reduce((acc, t) => acc + t.calories, 0);

    return { fruits, toppings, totalPrice, totalCalories };
  }, [selectedBase, selectedFruits, selectedToppings]);

  const handleReset = () => {
    setSelectedBaseId(BUILDER_BASES[0].id);
    setSelectedFruits(['f-strawberry']);
    setSelectedToppings(['t-granola']);
  };

  const handleAdd = () => {
    const detailsParts = [
      `القاعدة: ${selectedBase.name}`,
      summary.fruits.length > 0 ? `فاكهة: ${summary.fruits.map((f) => f.name).join('، ')}` : null,
      summary.toppings.length > 0 ? `إضافات: ${summary.toppings.map((t) => t.name).join('، ')}` : null,
    ].filter(Boolean);

    const customKey = `custom-${selectedBase.id}-${[...selectedFruits].sort().join(',')}-${[
      ...selectedToppings,
    ]
      .sort()
      .join(',')}`;

    onAddCustomBowl({
      cartKey: customKey,
      productId: 'custom-bowl',
      name: `طبق مخصص — ${selectedBase.name}`,
      subtitle: detailsParts.join(' · '),
      size: 'مخصص',
      unitPriceEgp: summary.totalPrice,
      quantity: 1,
      imageType: 'sprite',
      spriteClass: selectedBase.spriteClass,
      accentHex: selectedBase.accentHex,
      customDetails: detailsParts.join(' · '),
    });

    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  return (
    <section id="build" className="py-20 md:py-28 px-5 sm:px-8 lg:px-12 bg-white border-y border-[#1F171A]/8">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold tracking-wide text-[#9A3E5D] mb-2">
            تحكم كامل في المكونات والسعرات
          </p>
          <h2 className="font-ruqaa text-4xl sm:text-5xl font-bold text-[#1F171A] leading-tight">
            اصنع طبقك على مزاجك
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#5C4E53] leading-relaxed">
            اختر قاعدة السموذي المفضلة لديك وأضف حتى ٤ أنواع من الفاكهة الطازجة و٤ إضافات مقرمشة، مع حساب فوري للسعر بالجنيه المصري.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Right Column (RTL): Configuration Steps */}
          <div className="lg:col-span-7 space-y-10">
            {/* Step 01: Base */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="text-lg font-bold text-[#1F171A]">٠١. اختر قاعدة السموذي</h3>
                <span className="text-xs text-[#7A6B70]">اختيار واحد أساسي</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {BUILDER_BASES.map((base) => {
                  const active = base.id === selectedBaseId;
                  return (
                    <button
                      key={base.id}
                      type="button"
                      onClick={() => setSelectedBaseId(base.id)}
                      className={`p-4 rounded-xl border text-right transition-all cursor-pointer ${
                        active
                          ? 'border-[#1F171A] bg-[#FAF8F6] shadow-xs'
                          : 'border-[#1F171A]/12 bg-white hover:border-[#1F171A]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{ backgroundColor: base.accentHex }}
                        />
                        <span className="text-xs font-bold text-[#1F171A] tabular-nums">
                          {formatEgp(base.priceEgp)}
                        </span>
                      </div>
                      <p className="mt-3 font-bold text-sm text-[#1F171A]">{base.name}</p>
                      <p className="mt-0.5 text-xs text-[#6A5A60]">{base.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 02: Fresh Fruits */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="text-lg font-bold text-[#1F171A]">٠٢. أضف الفاكهة الطازجة</h3>
                <span className="text-xs text-[#7A6B70] tabular-nums">
                  {selectedFruits.length} / 4 مختار
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BUILDER_FRUITS.map((fruit) => {
                  const active = selectedFruits.includes(fruit.id);
                  const disabled = !active && selectedFruits.length >= 4;
                  return (
                    <button
                      key={fruit.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleItem(selectedFruits, fruit.id, 4, setSelectedFruits)}
                      className={`p-3.5 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[#9A3E5D] bg-[#FAF0F3] text-[#1F171A]'
                          : disabled
                          ? 'border-[#1F171A]/8 bg-[#F7F5F4] text-[#A29599] cursor-not-allowed'
                          : 'border-[#1F171A]/12 bg-white hover:border-[#1F171A]/35 text-[#1F171A]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{fruit.name}</p>
                        <p className="text-xs text-[#6A5A60] tabular-nums">+{formatEgp(fruit.priceEgp)}</p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#9A3E5D] border-[#9A3E5D] text-white'
                            : 'border-[#1F171A]/25'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 03: Toppings & Drizzles */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="text-lg font-bold text-[#1F171A]">٠٣. اختر الإضافات والمكسرات</h3>
                <span className="text-xs text-[#7A6B70] tabular-nums">
                  {selectedToppings.length} / 4 مختار
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BUILDER_TOPPINGS.map((top) => {
                  const active = selectedToppings.includes(top.id);
                  const disabled = !active && selectedToppings.length >= 4;
                  return (
                    <button
                      key={top.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleItem(selectedToppings, top.id, 4, setSelectedToppings)}
                      className={`p-3.5 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[#9A3E5D] bg-[#FAF0F3] text-[#1F171A]'
                          : disabled
                          ? 'border-[#1F171A]/8 bg-[#F7F5F4] text-[#A29599] cursor-not-allowed'
                          : 'border-[#1F171A]/12 bg-white hover:border-[#1F171A]/35 text-[#1F171A]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{top.name}</p>
                        <p className="text-xs text-[#6A5A60] tabular-nums">+{formatEgp(top.priceEgp)}</p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#9A3E5D] border-[#9A3E5D] text-white'
                            : 'border-[#1F171A]/25'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Left Column (RTL): Live Summary Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-8">
            <div className="rounded-2xl bg-[#FAF8F6] border border-[#1F171A]/10 p-6 sm:p-7">
              <div className="flex items-center justify-between pb-4 border-b border-[#1F171A]/8">
                <h3 className="font-ruqaa text-2xl font-bold text-[#1F171A]">ملخص طبقك المخصص</h3>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A5A60] hover:text-[#1F171A] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة ضبط</span>
                </button>
              </div>

              {/* Dynamic Ceramic Bowl Visual Preview */}
              <div
                className="mt-5 rounded-xl py-6 flex items-center justify-center transition-colors duration-300"
                style={{
                  backgroundColor: `color-mix(in srgb, ${selectedBase.accentHex}, #ffffff 82%)`,
                }}
              >
                <div
                  role="img"
                  aria-label={`معاينة ${selectedBase.name}`}
                  className={`bw-card-sprite ${selectedBase.spriteClass} w-44 aspect-[900/880] transition-transform duration-300`}
                />
              </div>

              {/* Itemized Recipe */}
              <div className="mt-5 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#1F171A]">
                  <span className="font-semibold">القاعدة: {selectedBase.name}</span>
                  <span className="tabular-nums font-bold">{formatEgp(selectedBase.priceEgp)}</span>
                </div>

                {summary.fruits.length > 0 && (
                  <div className="flex justify-between text-[#5C4E53]">
                    <span>الفاكهة: {summary.fruits.map((f) => f.name).join('، ')}</span>
                    <span className="tabular-nums shrink-0 mr-2">
                      +{formatEgp(summary.fruits.reduce((s, f) => s + f.priceEgp, 0))}
                    </span>
                  </div>
                )}

                {summary.toppings.length > 0 && (
                  <div className="flex justify-between text-[#5C4E53]">
                    <span>الإضافات: {summary.toppings.map((t) => t.name).join('، ')}</span>
                    <span className="tabular-nums shrink-0 mr-2">
                      +{formatEgp(summary.toppings.reduce((s, t) => s + t.priceEgp, 0))}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[#1F171A]/10 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#6A5A60]">الإجمالي التقريبي</p>
                  <p className="text-xs text-[#7A6B70] tabular-nums mt-0.5">
                    {summary.totalCalories} سعر حراري
                  </p>
                </div>
                <p className="text-2xl font-extrabold text-[#1F171A] tabular-nums">
                  {formatEgp(summary.totalPrice)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="mt-5 w-full py-3.5 px-5 rounded-xl font-bold text-sm text-white inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
                style={{ backgroundColor: added ? '#2E7D5B' : selectedBase.accentHex }}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>تمت إضافة طبقك المخصص للسلة</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>أضف طبقي المخصص للسلة</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
