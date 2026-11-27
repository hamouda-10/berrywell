import React, { useState } from 'react';
import { X, Plus, Minus, ShoppingBag, Package } from 'lucide-react';
import { OrderRecord, Product, formatEgp } from '../data/storeData';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: 'وسط' | 'كبير', quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [size, setSize] = useState<'وسط' | 'كبير'>('وسط');
  const [qty, setQty] = useState<number>(1);

  if (!product) return null;

  const unitPrice = size === 'كبير' ? product.priceEgp + product.largeExtraEgp : product.priceEgp;

  const handleConfirm = () => {
    onAddToCart(product, size, qty);
    setQty(1);
    setSize('وسط');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`تفاصيل ${product.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Media Side */}
        <div
          className="md:col-span-5 min-h-[240px] flex items-center justify-center relative"
          style={{ backgroundColor: product.bgTint }}
        >
          {product.imageType === 'sprite' && product.spriteClass ? (
            <div
              role="img"
              aria-label={product.name}
              className={`bw-card-sprite ${product.spriteClass} w-52 aspect-[900/880]`}
            />
          ) : (
            <img
              src={product.photoUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="md:col-span-7 p-6 flex flex-col justify-between relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="absolute top-4 left-4 w-8 h-8 rounded-full hover:bg-[#F5F1EE] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div>
            <p className="text-xs font-bold text-[#9A3E5D]">
              {product.categoryLabel} · {product.calories} سعر حراري · {product.proteinGrams} جم بروتين
            </p>
            <h3 className="mt-1 font-ruqaa text-3xl font-bold text-[#1F171A]">{product.name}</h3>
            <p className="mt-2.5 text-sm text-[#5C4E53] leading-relaxed">{product.description}</p>

            <div className="mt-4 pt-4 border-t border-[#1F171A]/8">
              <p className="text-xs font-bold text-[#1F171A] mb-1.5">المكونات الطازجة</p>
              <p className="text-xs text-[#6A5A60] leading-relaxed">
                {product.ingredients.join(' · ')}
              </p>
            </div>

            {/* Size & Qty */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#1F171A] mb-1.5">الحجم</p>
                <div className="inline-flex p-1 bg-[#F4F0ED] rounded-lg text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setSize('وسط')}
                    className={`px-3 py-1.5 rounded-md cursor-pointer ${
                      size === 'وسط' ? 'bg-white text-[#1F171A] shadow-xs' : 'text-[#6A5A60]'
                    }`}
                  >
                    وسط ({formatEgp(product.priceEgp)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSize('كبير')}
                    className={`px-3 py-1.5 rounded-md cursor-pointer ${
                      size === 'كبير' ? 'bg-white text-[#1F171A] shadow-xs' : 'text-[#6A5A60]'
                    }`}
                  >
                    كبير ({formatEgp(product.priceEgp + product.largeExtraEgp)})
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#1F171A] mb-1.5">الكمية</p>
                <div className="inline-flex items-center gap-3 border border-[#1F171A]/15 rounded-lg px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 inline-flex items-center justify-center rounded hover:bg-[#F5F1EE] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(9, q + 1))}
                    className="w-7 h-7 inline-flex items-center justify-center rounded hover:bg-[#F5F1EE] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="mt-6 w-full py-3.5 px-5 rounded-xl bg-[#1F171A] hover:bg-[#38292E] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>أضف للسلة · {formatEgp(unitPrice * qty)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose, orders }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="حسابي وطلباتي السابقة"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#1F171A]/10 flex items-center justify-between">
          <div>
            <h3 className="font-ruqaa text-2xl font-bold text-[#1F171A]">حسابي وطلباتي</h3>
            <p className="text-xs text-[#6A5A60] mt-0.5">تابع طلباتك الحالية والسابقة مع بيري ويل</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full hover:bg-[#F5F1EE] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {orders.length === 0 ? (
            <div className="py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-[#FAF8F6] text-[#9A3E5D] inline-flex items-center justify-center mb-3">
                <Package className="w-6 h-6" />
              </div>
              <p className="font-bold text-sm text-[#1F171A]">لا توجد طلبات مسجلة بعد</p>
              <p className="mt-1 text-xs text-[#6A5A60]">
                عند إتمام أول طلب لك سيظهر هنا رقم الطلب وحالة التوصيل والفاتورة بالجنيه المصري.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="p-4 rounded-xl bg-[#FAF8F6] border border-[#1F171A]/10 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#1F171A] tabular-nums">
                      طلب #{order.orderNumber}
                    </span>
                    <span className="text-xs font-bold text-[#2E7D5B]">{order.status}</span>
                  </div>
                  <p className="text-xs text-[#6A5A60]">
                    {order.createdAt} · {order.area} · {order.paymentMethod}
                  </p>
                  <div className="pt-2 border-t border-[#1F171A]/8 flex items-center justify-between text-xs">
                    <span className="text-[#5C4E53]">
                      {order.items.reduce((s, it) => s + it.quantity, 0)} أطباق
                    </span>
                    <span className="font-extrabold text-sm text-[#1F171A] tabular-nums">
                      {formatEgp(order.totalEgp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
