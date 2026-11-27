import { useState, useEffect, useCallback } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import {
  CartItem,
  HeroSlide,
  OrderRecord,
  PRODUCTS,
  Product,
  formatEgp,
} from './data/storeData';
import { HeroSlider } from './components/HeroSlider';
import { MenuSection } from './components/MenuSection';
import { BowlBuilderSection } from './components/BowlBuilderSection';
import { StoryAndBranchesSection } from './components/StoryAndBranchesSection';
import { CartDrawer } from './components/CartDrawer';
import { AccountModal, ProductDetailModal } from './components/Modals';

const CART_STORAGE_KEY = 'berrywell_eg_cart_v1';
const ORDERS_STORAGE_KEY = 'berrywell_eg_orders_v1';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [
      {
        cartKey: 'ruby-acai-وسط',
        productId: 'ruby-acai',
        name: 'روبي آساي',
        subtitle: 'توت أحمر، آساي برازيلي عضوي، موز وجرانولا بالعسل',
        size: 'وسط',
        unitPriceEgp: 185,
        quantity: 1,
        imageType: 'sprite',
        spriteClass: 's0',
        accentHex: '#C8577A',
      },
    ];
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showFloatingCart, setShowFloatingCart] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingCart(window.scrollY > window.innerHeight * 0.65);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const addProductToCart = useCallback(
    (product: Product, size: 'وسط' | 'كبير', quantity: number) => {
      const unitPriceEgp =
        size === 'كبير' ? product.priceEgp + product.largeExtraEgp : product.priceEgp;
      const cartKey = `${product.id}-${size}`;

      setCart((prev) => {
        const existing = prev.find((it) => it.cartKey === cartKey);
        if (existing) {
          return prev.map((it) =>
            it.cartKey === cartKey ? { ...it, quantity: it.quantity + quantity } : it
          );
        }
        return [
          ...prev,
          {
            cartKey,
            productId: product.id,
            name: product.name,
            subtitle: product.subtitle,
            size,
            unitPriceEgp,
            quantity,
            imageType: product.imageType,
            spriteClass: product.spriteClass,
            photoUrl: product.photoUrl,
            accentHex: product.accentHex,
          },
        ];
      });

      showToast(`تمت إضافة ${product.name} (${size}) إلى السلة`);
    },
    [showToast]
  );

  const handleAddHeroBowl = useCallback(
    (slide: HeroSlide, quantity: number) => {
      const matched = PRODUCTS.find((p) => p.id === slide.productId) || PRODUCTS[0];
      addProductToCart(matched, 'وسط', quantity);
      setIsCartOpen(true);
    },
    [addProductToCart]
  );

  const handleAddCustomBowl = useCallback(
    (customItem: CartItem) => {
      setCart((prev) => {
        const existing = prev.find((it) => it.cartKey === customItem.cartKey);
        if (existing) {
          return prev.map((it) =>
            it.cartKey === customItem.cartKey ? { ...it, quantity: it.quantity + 1 } : it
          );
        }
        return [...prev, customItem];
      });
      showToast('تمت إضافة طبقك المخصص إلى السلة');
      setIsCartOpen(true);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) => (it.cartKey === cartKey ? { ...it, quantity: it.quantity + delta } : it))
        .filter((it) => it.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((it) => it.cartKey !== cartKey));
  }, []);

  const handlePlaceOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  }, []);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F6] text-[#1F171A] font-cairo">
      {/* 1. Split-Word Interactive Hero Slider (100svh) */}
      <HeroSlider
        cartCount={totalCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onAddHeroBowl={handleAddHeroBowl}
      />

      {/* 2. Featured Egyptian Storefront Catalog */}
      <main>
        <MenuSection
          onAddToCart={addProductToCart}
          onInspectProduct={(p) => setInspectedProduct(p)}
        />

        {/* 3. Interactive Custom Bowl Builder */}
        <BowlBuilderSection onAddCustomBowl={handleAddCustomBowl} />

        {/* 4. Editorial Story & Egyptian Branches */}
        <StoryAndBranchesSection />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="bg-[#1F171A] text-white/85 py-12 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <a href="#home" className="font-ruqaa text-3xl font-bold text-white">
              بيري ويل
            </a>
            <p className="mt-1.5 text-xs text-white/65">
              أطباق سموذي طبيعية ١٠٠٪ · القاهرة والجيزة والإسكندرية · الأسعار بالجنيه المصري
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-white/80">
            <a href="#bowls" className="hover:text-white transition-colors">
              قائمة الأطباق
            </a>
            <a href="#build" className="hover:text-white transition-colors">
              اصنع طبقك
            </a>
            <a href="#story" className="hover:text-white transition-colors">
              قصتنا
            </a>
            <a href="#visit" className="hover:text-white transition-colors">
              فروعنا
            </a>
            <button
              type="button"
              onClick={() => setIsAccountOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              تتبع طلباتي
            </button>
          </div>

          <p className="text-xs text-white/55">
            © {new Date().getFullYear()} بيري ويل مصر. جميع الحقوق محفوظة.
          </p>
        </div>
      </footer>

      {/* Floating Cart Button after scrolling past the hero */}
      {showFloatingCart && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-5 left-5 z-40 px-4 py-3 rounded-full bg-[#1F171A] text-white shadow-xl flex items-center gap-3 hover:bg-[#38292E] transition-all cursor-pointer"
          aria-label="فتح سلة التسوق"
        >
          <span className="relative inline-flex">
            <ShoppingBag className="w-5 h-5" />
            {totalCount > 0 && (
              <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8333F] text-[11px] font-bold flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            )}
          </span>
          <span className="text-xs font-bold tabular-nums">
            {totalCount > 0 ? formatEgp(totalAmount) : 'السلة'}
          </span>
        </button>
      )}

      {/* Subtle Toast Confirmation */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-xl bg-[#1F171A] text-white text-xs font-bold shadow-lg flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-[#6EE7B7]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Slide-Over Cart & Egyptian Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Product Detail & Account Order History Modals */}
      <ProductDetailModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={addProductToCart}
      />

      <AccountModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        orders={orders}
      />
    </div>
  );
}
