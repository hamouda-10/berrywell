import React, { useState, useMemo } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  Truck,
  Tag,
} from 'lucide-react';
import {
  CartItem,
  EGYPT_AREAS,
  FREE_DELIVERY_THRESHOLD_EGP,
  OrderRecord,
  PROMO_CODES,
  STANDARD_DELIVERY_FEE_EGP,
  formatEgp,
} from '../data/storeData';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'success';

const PAYMENT_METHODS = [
  { id: 'cod', label: 'الدفع عند الاستلام (كاش)', hint: 'ادفع للمندوب عند استلام الطلب' },
  { id: 'instapay', label: 'إنستاباي (InstaPay)', hint: 'تحويل لحظي على berrywell@instapay' },
  { id: 'vodafone', label: 'فودافون كاش', hint: 'محفظة إلكترونية فورية' },
  { id: 'card', label: 'بطاقة بنكية (Visa / Mastercard)', hint: 'دفع إلكتروني آمن' },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Checkout Form State
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [areaId, setAreaId] = useState(EGYPT_AREAS[0].id);
  const [address, setAddress] = useState('');
  const [paymentId, setPaymentId] = useState('cod');
  const [formError, setFormError] = useState('');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0),
    [items]
  );

  const promoObj = appliedPromo ? PROMO_CODES[appliedPromo] : null;

  const discount = useMemo(() => {
    if (!promoObj?.discountPercent) return 0;
    return Math.round((subtotal * promoObj.discountPercent) / 100);
  }, [subtotal, promoObj]);

  const deliveryFee = useMemo(() => {
    if (subtotal === 0) return 0;
    if (promoObj?.freeDelivery) return 0;
    if (subtotal - discount >= FREE_DELIVERY_THRESHOLD_EGP) return 0;
    return STANDARD_DELIVERY_FEE_EGP;
  }, [subtotal, discount, promoObj]);

  const total = Math.max(0, subtotal - discount + deliveryFee);
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD_EGP - (subtotal - discount));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('الكود غير صحيح. جرّب BERRY10 أو MASR');
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    const trimmedPhone = phone.replace(/\s+/g, '');
    const trimmedAddress = address.trim();

    if (trimmedName.length < 3) {
      setFormError('يرجى إدخال الاسم بالكامل.');
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(trimmedPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678).');
      return;
    }
    if (trimmedAddress.length < 8) {
      setFormError('يرجى كتابة العنوان بالتفصيل (الشارع، العمارة، الدور).');
      return;
    }

    setFormError('');
    const areaObj = EGYPT_AREAS.find((a) => a.id === areaId) || EGYPT_AREAS[0];
    const payObj = PAYMENT_METHODS.find((p) => p.id === paymentId) || PAYMENT_METHODS[0];

    const newOrder: OrderRecord = {
      orderNumber: `BW-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
        day: 'numeric',
        month: 'short',
      }),
      customerName: trimmedName,
      phone: trimmedPhone,
      area: areaObj.label,
      address: trimmedAddress,
      paymentMethod: payObj.label,
      items: [...items],
      subtotalEgp: subtotal,
      discountEgp: discount,
      deliveryEgp: deliveryFee,
      totalEgp: total,
      status: 'جاري التجهيز في المطبخ',
    };

    setLastOrder(newOrder);
    onPlaceOrder(newOrder);
    setStep('success');
  };

  const handleClose = () => {
    if (step === 'success') {
      setStep('cart');
      setAppliedPromo(null);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق وإتمام الطلب"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[460px] h-full bg-white text-[#1F171A] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#1F171A]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="العودة للسلة"
                className="w-8 h-8 rounded-lg border border-[#1F171A]/12 inline-flex items-center justify-center hover:bg-[#FAF8F6] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-ruqaa text-2xl font-bold text-[#1F171A]">
              {step === 'cart' && 'سلة التسوق'}
              {step === 'checkout' && 'بيانات التوصيل والدفع'}
              {step === 'success' && 'تأكيد الطلب'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full hover:bg-[#F5F1EE] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: CART ITEMS */}
        {step === 'cart' && (
          <>
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-[#FAF0F3] text-[#C8577A] flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="font-ruqaa text-2xl font-bold text-[#1F171A]">سلتك فارغة حالياً</h3>
                <p className="mt-2 text-sm text-[#6A5A60] max-w-xs">
                  اختر من أطباق السموذي الطازجة أو اصنع طبقك الخاص وسنوصله لك بارداً في دقائق.
                </p>
                <a
                  href="#bowls"
                  onClick={handleClose}
                  className="mt-6 px-6 py-3 rounded-xl bg-[#1F171A] text-white text-sm font-bold hover:bg-[#38292E] transition-colors"
                >
                  تصفح القائمة الآن
                </a>
              </div>
            ) : (
              <>
                {/* Free Delivery Progress Bar */}
                <div className="px-6 py-3.5 bg-[#FAF8F6] border-b border-[#1F171A]/8">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1F171A]">
                    <Truck className="w-4 h-4 text-[#9A3E5D] shrink-0" />
                    {deliveryFee === 0 ? (
                      <span className="text-[#2E7D5B]">مبروك! حصلت على توصيل مجاني لطلبك</span>
                    ) : (
                      <span>
                        أضف <strong className="tabular-nums">{formatEgp(remainingForFreeDelivery)}</strong> للحصول على توصيل مجاني
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[#E8E1DC] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, ((subtotal - discount) / FREE_DELIVERY_THRESHOLD_EGP) * 100)}%`,
                        backgroundColor: deliveryFee === 0 ? '#2E7D5B' : '#C8577A',
                      }}
                    />
                  </div>
                </div>

                {/* Items List */}
                <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#1F171A]/8">
                  {items.map((item) => (
                    <div key={item.cartKey} className="py-4 flex gap-3.5 items-start">
                      <div
                        className="w-18 h-18 rounded-xl shrink-0 overflow-hidden flex items-center justify-center border border-[#1F171A]/8"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${item.accentHex}, #ffffff 85%)`,
                        }}
                      >
                        {item.imageType === 'sprite' && item.spriteClass ? (
                          <div
                            className={`bw-card-sprite ${item.spriteClass} w-14 aspect-[900/880]`}
                          />
                        ) : (
                          <img
                            src={item.photoUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-sm text-[#1F171A]">{item.name}</h4>
                            <p className="text-xs text-[#6A5A60] mt-0.5">
                              الحجم: {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.cartKey)}
                            aria-label={`حذف ${item.name}`}
                            className="text-[#8E7F84] hover:text-[#D13B47] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {item.customDetails && (
                          <p className="mt-1 text-[11px] text-[#6A5A60] leading-relaxed">
                            {item.customDetails}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 border border-[#1F171A]/15 rounded-lg px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartKey, -1)}
                              aria-label="تقليل الكمية"
                              className="w-6 h-6 rounded inline-flex items-center justify-center hover:bg-[#F5F1EE] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold tabular-nums min-w-[2ch] text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartKey, 1)}
                              aria-label="زيادة الكمية"
                              className="w-6 h-6 rounded inline-flex items-center justify-center hover:bg-[#F5F1EE] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-extrabold text-[#1F171A] tabular-nums">
                            {formatEgp(item.unitPriceEgp * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promo Code + Totals Footer */}
                <div className="p-6 border-t border-[#1F171A]/10 bg-[#FAF8F6] space-y-4">
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-[#8E7F84] absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="كود الخصم (مثال: BERRY10 أو MASR)"
                        className="w-full pr-9 pl-3 py-2.5 text-xs bg-white border border-[#1F171A]/15 rounded-xl focus:outline-none focus:border-[#9A3E5D]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-[#1F171A] text-white text-xs font-bold hover:bg-[#38292E] cursor-pointer whitespace-nowrap"
                    >
                      تطبيق
                    </button>
                  </form>

                  {promoError && <p className="text-xs text-[#C62828]">{promoError}</p>}
                  {appliedPromo && promoObj && (
                    <div className="flex items-center justify-between text-xs text-[#2E7D5B] font-semibold bg-[#EBF7F1] px-3 py-2 rounded-lg">
                      <span>
                        تم تفعيل {appliedPromo}: {promoObj.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAppliedPromo(null)}
                        className="underline cursor-pointer"
                      >
                        إزالة
                      </button>
                    </div>
                  )}

                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#5C4E53]">
                      <span>المجموع الفرعي</span>
                      <span className="tabular-nums font-semibold">{formatEgp(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#2E7D5B]">
                        <span>الخصم ({appliedPromo})</span>
                        <span className="tabular-nums font-semibold">-{formatEgp(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#5C4E53]">
                      <span>التوصيل المبرد</span>
                      <span className="tabular-nums font-semibold">
                        {deliveryFee === 0 ? 'مجاني' : formatEgp(deliveryFee)}
                      </span>
                    </div>
                    <div className="pt-2.5 mt-2 border-t border-[#1F171A]/10 flex justify-between text-base font-extrabold text-[#1F171A]">
                      <span>الإجمالي النهائي</span>
                      <span className="tabular-nums">{formatEgp(total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#C8577A] hover:bg-[#B24768] text-white font-bold text-sm transition-colors cursor-pointer"
                  >
                    متابعة لإتمام الطلب ({formatEgp(total)})
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* STEP 2: EGYPTIAN CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-[#FDEDEE] border border-[#E8333F]/30 text-xs font-semibold text-[#B71C1C]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#1F171A] mb-1.5">
                  الاسم بالكامل
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="مثال: أحمد محمود"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1F171A]/18 rounded-xl focus:outline-none focus:border-[#C8577A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F171A] mb-1.5">
                  رقم الموبايل المصري
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  className="w-full px-3.5 py-2.5 text-sm text-right border border-[#1F171A]/18 rounded-xl focus:outline-none focus:border-[#C8577A] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F171A] mb-1.5">
                  المحافظة والمنطقة
                </label>
                <select
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1F171A]/18 rounded-xl focus:outline-none focus:border-[#C8577A]"
                >
                  {EGYPT_AREAS.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.label} ({area.eta})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F171A] mb-1.5">
                  العنوان بالتفصيل
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="اسم الشارع، رقم العمارة، الدور، الشقة، علامة مميزة"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1F171A]/18 rounded-xl focus:outline-none focus:border-[#C8577A] resize-none"
                />
              </div>

              <div className="pt-2">
                <p className="text-xs font-bold text-[#1F171A] mb-2.5">طريقة الدفع المناسبة لك</p>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = paymentId === pm.id;
                    return (
                      <label
                        key={pm.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                          active
                            ? 'border-[#C8577A] bg-[#FAF0F3]'
                            : 'border-[#1F171A]/12 hover:border-[#1F171A]/30'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={pm.id}
                          checked={active}
                          onChange={() => setPaymentId(pm.id)}
                          className="mt-1 accent-[#C8577A]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#1F171A]">{pm.label}</p>
                          <p className="text-xs text-[#6A5A60]">{pm.hint}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[#1F171A]/10 bg-[#FAF8F6] space-y-3">
              <div className="flex justify-between text-sm font-extrabold text-[#1F171A]">
                <span>المطلوب سداده</span>
                <span className="tabular-nums text-base">{formatEgp(total)}</span>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#1F171A] hover:bg-[#38292E] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                تأكيد الطلب الآن
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMATION RECEIPT */}
        {step === 'success' && lastOrder && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#EBF7F1] text-[#2E7D5B] flex items-center justify-center mt-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="mt-4 font-ruqaa text-3xl font-bold text-[#1F171A]">
              تم استلام طلبك بنجاح!
            </h3>
            <p className="mt-2 text-sm text-[#5C4E53]">
              رقم الطلب <strong className="tabular-nums text-[#1F171A]">#{lastOrder.orderNumber}</strong> · جاري التحضير الآن وسيصلك خلال ٣٠–٤٥ دقيقة.
            </p>

            <div className="mt-6 w-full text-right rounded-2xl bg-[#FAF8F6] border border-[#1F171A]/10 p-5 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6A5A60]">العميل</span>
                <span className="font-bold text-[#1F171A]">{lastOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A5A60]">الهاتف</span>
                <span className="font-bold text-[#1F171A] tabular-nums" dir="ltr">
                  {lastOrder.phone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A5A60]">المنطقة</span>
                <span className="font-bold text-[#1F171A]">{lastOrder.area}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A5A60]">طريقة الدفع</span>
                <span className="font-bold text-[#1F171A]">{lastOrder.paymentMethod}</span>
              </div>
              <div className="pt-3 border-t border-[#1F171A]/10 flex justify-between text-sm font-extrabold text-[#1F171A]">
                <span>الإجمالي المدفوع / المستحق</span>
                <span className="tabular-nums">{formatEgp(lastOrder.totalEgp)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full py-3.5 px-5 rounded-xl bg-[#1F171A] text-white font-bold text-sm hover:bg-[#38292E] cursor-pointer"
            >
              العودة للمتجر
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
