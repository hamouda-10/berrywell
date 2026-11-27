export interface HeroSlide {
  id: string;
  productId: string;
  index: 0 | 1 | 2;
  color: string;
  accent: string;
  shortLabel: string;
  titleLine1: string;
  titleLine2: string;
  spec: string;
  traits: string[];
  priceEgp: number;
  bowlAria: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: 'berry' | 'tropical' | 'protein';
  categoryLabel: string;
  priceEgp: number;
  largeExtraEgp: number;
  calories: number;
  proteinGrams: number;
  ingredients: string[];
  description: string;
  traits: string[];
  imageType: 'sprite' | 'photo';
  spriteClass?: 's0' | 's1' | 's2';
  photoUrl?: string;
  accentHex: string;
  bgTint: string;
}

export interface BuilderOption {
  id: string;
  name: string;
  priceEgp: number;
  calories: number;
  note?: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  subtitle: string;
  size: 'وسط' | 'كبير' | 'مخصص';
  unitPriceEgp: number;
  quantity: number;
  imageType: 'sprite' | 'photo';
  spriteClass?: 's0' | 's1' | 's2';
  photoUrl?: string;
  accentHex: string;
  customDetails?: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  area: string;
  address: string;
  paymentMethod: string;
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  deliveryEgp: number;
  totalEgp: number;
  status: string;
}

export const FREE_DELIVERY_THRESHOLD_EGP = 400;
export const STANDARD_DELIVERY_FEE_EGP = 35;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'ruby',
    productId: 'ruby-acai',
    index: 0,
    color: '#C8577A',
    accent: '#FFD3DF',
    shortLabel: 'روبي آساي',
    titleLine1: 'بيري بول /',
    titleLine2: 'روبي آساي',
    spec: 'توت أحمر + آساي عضوي + موز + جرانولا',
    traits: ['نباتي ١٠٠٪', 'فاكهة طازجة'],
    priceEgp: 185,
    bowlAria: 'طبق سموذي روبي بالتوت والآساي',
  },
  {
    id: 'peach',
    productId: 'peach-mango',
    index: 1,
    color: '#E8A07A',
    accent: '#FFF4EA',
    shortLabel: 'بيتش مانجو',
    titleLine1: 'بيري بول /',
    titleLine2: 'بيتش مانجو',
    spec: 'خوخ طازج + مانجو عويس + شيا + جوز هند',
    traits: ['بدون سكر مضاف', 'طاقة طبيعية'],
    priceEgp: 195,
    bowlAria: 'طبق سموذي بيتش بالخوخ والمانجو',
  },
  {
    id: 'ube',
    productId: 'ube-taro',
    index: 2,
    color: '#9C84C8',
    accent: '#F3ECFF',
    shortLabel: 'أوبي تارو',
    titleLine1: 'بيري بول /',
    titleLine2: 'أوبي تارو',
    spec: 'تارو بنفسجي + حليب جوز هند + توت أزرق',
    traits: ['نباتي ١٠٠٪', 'مضادات أكسدة'],
    priceEgp: 210,
    bowlAria: 'طبق سموذي أوبي باللافندر والتارو',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'ruby-acai',
    name: 'روبي آساي',
    subtitle: 'توت أحمر، آساي برازيلي عضوي، موز وجرانولا بالعسل',
    category: 'berry',
    categoryLabel: 'توت وآساي',
    priceEgp: 185,
    largeExtraEgp: 45,
    calories: 365,
    proteinGrams: 11,
    ingredients: ['توت أحمر طازج', 'آساي عضوي بارد', 'موز بلدي', 'جرانولا شوفان بالعسل', 'بذور شيا'],
    description:
      'مزيجنا الأشهر من الآساي العضوي البارد مع التوت الأحمر الطبيعي والموز الطازج، مُزيّن بجرانولا محمصة يومياً في مطبخنا بدون أي سكر أبيض.',
    traits: ['نباتي ١٠٠٪', 'فاكهة طازجة', 'غني بالألياف'],
    imageType: 'sprite',
    spriteClass: 's0',
    accentHex: '#C8577A',
    bgTint: '#F9EEF2',
  },
  {
    id: 'peach-mango',
    name: 'بيتش مانجو عويس',
    subtitle: 'خوخ طازج، مانجو عويس إسماعيلاوي، شيا وجوز هند محمص',
    category: 'tropical',
    categoryLabel: 'استوائي',
    priceEgp: 195,
    largeExtraEgp: 45,
    calories: 340,
    proteinGrams: 9,
    ingredients: ['مانجو عويس مصري', 'خوخ طازج', 'أناناس ذهبي', 'شرائح جوز هند محمص', 'بذور شيا'],
    description:
      'انتعاش صيفي بطعم المانجو العويس الإسماعيلاوي والخوخ الطازج، قوام كريمي غني بالفيتامينات يمنحك طاقة نظيفة طوال اليوم.',
    traits: ['بدون سكر مضاف', 'فيتامين C', 'منعش'],
    imageType: 'sprite',
    spriteClass: 's1',
    accentHex: '#D88255',
    bgTint: '#FBF3EC',
  },
  {
    id: 'ube-taro',
    name: 'أوبي لافندر وتارو',
    subtitle: 'تارو بنفسجي كريمي، حليب جوز هند، توت أزرق وفستق',
    category: 'berry',
    categoryLabel: 'توت وآساي',
    priceEgp: 210,
    largeExtraEgp: 50,
    calories: 390,
    proteinGrams: 12,
    ingredients: ['جذور أوبي تارو', 'حليب جوز هند طبيعي', 'توت أزرق', 'فانيليا مدغشقر', 'لوز شرائح'],
    description:
      'نكهة مخملية فريدة تجمع بين حلاوة التارو البنفسجي الطبيعية وحليب جوز الهند الكريمي مع حبات التوت الأزرق الطازج.',
    traits: ['نباتي ١٠٠٪', 'مضادات أكسدة', 'خالي من الجلوتين'],
    imageType: 'sprite',
    spriteClass: 's2',
    accentHex: '#846BB3',
    bgTint: '#F4F0FA',
  },
  {
    id: 'matcha-pistachio',
    name: 'ماتشا فستق وكيوي',
    subtitle: 'ماتشا ياباني أصلي، كيوي طازج، فستق محمص ورقائق جوز هند',
    category: 'protein',
    categoryLabel: 'بروتين وطاقة',
    priceEgp: 225,
    largeExtraEgp: 50,
    calories: 380,
    proteinGrams: 15,
    ingredients: ['ماتشا ياباني درجة أولى', 'كيوي أخضر', 'فستق حلبي مجروش', 'بذور شيا بيضاء', 'رقائق جوز هند'],
    description:
      'تركيز هادئ وطاقة مستدامة من الماتشا اليابانية الأصلية ممزوجة بالكيوي الطازج وقرمشة الفستق المحمص.',
    traits: ['طاقة وتركيز', 'غني بالبروتين', 'بدون سكر مضاف'],
    imageType: 'photo',
    photoUrl: '/src/assets/images/bowl_matcha_pistachio_1795811371629.jpg',
    accentHex: '#5A8042',
    bgTint: '#F1F5EE',
  },
  {
    id: 'cacao-hazelnut',
    name: 'كاكاو خام وبندق',
    subtitle: 'كاكاو خام عضوي، زبدة فول سوداني طبيعية، موز وبندق محمص',
    category: 'protein',
    categoryLabel: 'بروتين وطاقة',
    priceEgp: 205,
    largeExtraEgp: 45,
    calories: 440,
    proteinGrams: 19,
    ingredients: ['كاكاو خام غير محلى', 'زبدة فول سوداني طبيعية', 'موز طازج', 'بندق محمص', 'حبيبات كاكاو نيبس'],
    description:
      'مثالي بعد التمرين أو لمحبي الشوكولاتة الصحية؛ قوام غني بالكاكاو الخام وزبدة الفول السوداني الطبيعية بدون زيوت مهدرجة.',
    traits: ['١٩ جم بروتين', 'مناسب للرياضيين', 'كاكاو خام'],
    imageType: 'photo',
    photoUrl: '/src/assets/images/bowl_cacao_hazelnut_1795811372176.jpg',
    accentHex: '#7A4C36',
    bgTint: '#F6F1EE',
  },
  {
    id: 'strawberry-fig',
    name: 'فراولة وتين برشومي',
    subtitle: 'فراولة بلدي، تين برشومي طازج، جرانولا مقرمشة وعسل جبلي',
    category: 'tropical',
    categoryLabel: 'استوائي',
    priceEgp: 190,
    largeExtraEgp: 45,
    calories: 350,
    proteinGrams: 13,
    ingredients: ['فراولة بلدي طازجة', 'تين برشومي مقسم', 'زبادي يوناني', 'جرانولا ذهبية', 'عسل نحل جبلي'],
    description:
      'وصفة مصرية بامتياز تجمع حلاوة الفراولة البلدي مع التين البرشومي الموسمي ولمسة عسل نحل جبلي طبيعي.',
    traits: ['فاكهة مصرية', 'زبادي يوناني', 'عسل طبيعي'],
    imageType: 'photo',
    photoUrl: '/src/assets/images/bowl_strawberry_fig_1795811373575.jpg',
    accentHex: '#C2536E',
    bgTint: '#FAF0F3',
  },
];

export const BUILDER_BASES: (BuilderOption & { spriteClass: 's0' | 's1' | 's2'; accentHex: string })[] = [
  { id: 'base-ruby', name: 'آساي وتوت أحمر', priceEgp: 135, calories: 220, note: 'منعش وحامض قليلاً', spriteClass: 's0', accentHex: '#C8577A' },
  { id: 'base-peach', name: 'مانجو عويس وخوخ', priceEgp: 135, calories: 210, note: 'استوائي وحلو طبيعي', spriteClass: 's1', accentHex: '#E8A07A' },
  { id: 'base-ube', name: 'أوبي تارو وجوز هند', priceEgp: 145, calories: 240, note: 'كريمي مخملي', spriteClass: 's2', accentHex: '#9C84C8' },
];

export const BUILDER_FRUITS: BuilderOption[] = [
  { id: 'f-strawberry', name: 'فراولة بلدي', priceEgp: 20, calories: 35 },
  { id: 'f-mango', name: 'مكعبات مانجو عويس', priceEgp: 25, calories: 55 },
  { id: 'f-banana', name: 'شرائح موز طازج', priceEgp: 15, calories: 60 },
  { id: 'f-kiwi', name: 'كيوي أخضر', priceEgp: 25, calories: 40 },
  { id: 'f-blueberry', name: 'توت أزرق طازج', priceEgp: 35, calories: 45 },
  { id: 'f-fig', name: 'تين برشومي', priceEgp: 25, calories: 50 },
];

export const BUILDER_TOPPINGS: BuilderOption[] = [
  { id: 't-granola', name: 'جرانولا بالعسل', priceEgp: 20, calories: 85 },
  { id: 't-chia', name: 'بذور شيا عضوية', priceEgp: 15, calories: 40 },
  { id: 't-pistachio', name: 'فستق حلبي مجروش', priceEgp: 35, calories: 75 },
  { id: 't-pb', name: 'زبدة فول سوداني طبيعية', priceEgp: 25, calories: 95 },
  { id: 't-coconut', name: 'رقائق جوز هند محمص', priceEgp: 15, calories: 55 },
  { id: 't-honey', name: 'عسل نحل جبلي', priceEgp: 20, calories: 60 },
];

export const EGYPT_AREAS = [
  { id: 'zamalek', label: 'القاهرة — الزمالك', eta: '٢٥ - ٣٥ دقيقة' },
  { id: 'maadi', label: 'القاهرة — المعادي ودجلة', eta: '٣٠ - ٤٠ دقيقة' },
  { id: 'new-cairo', label: 'القاهرة — التجمع الخامس', eta: '٣٠ - ٤٥ دقيقة' },
  { id: 'heliopolis', label: 'القاهرة — مصر الجديدة ومدينة نصر', eta: '٣٥ - ٤٥ دقيقة' },
  { id: 'zayed', label: 'الجيزة — الشيخ زايد و٦ أكتوبر', eta: '٣٠ - ٤٠ دقيقة' },
  { id: 'mohandessin', label: 'الجيزة — المهندسين والدقي', eta: '٣٠ - ٤٠ دقيقة' },
  { id: 'alex', label: 'الإسكندرية — كفر عبده وسموحة', eta: '٣٠ - ٤٥ دقيقة' },
];

export const BRANCHES = [
  {
    city: 'القاهرة',
    name: 'فرع الزمالك الرئيسي',
    address: '٢٤ شارع ٢٦ يوليو، بجوار ساقية الصاوي، الزمالك',
    hours: 'يومياً ٨:٠٠ صباحاً – ١٢:٠٠ منتصف الليل',
    phone: '0102 458 9910',
  },
  {
    city: 'القاهرة الجديدة',
    name: 'فرع التجمع الخامس',
    address: 'مجمع ووتر واي ٢، شارع التسعين الشمالي، التجمع الخامس',
    hours: 'يومياً ٩:٠٠ صباحاً – ١:٠٠ صباحاً',
    phone: '0102 458 9920',
  },
  {
    city: 'الجيزة',
    name: 'فرع الشيخ زايد',
    address: 'أركان بلازا، التوسعة الجديدة، بوابة ٢، الشيخ زايد',
    hours: 'يومياً ٩:٠٠ صباحاً – ١٢:٣٠ منتصف الليل',
    phone: '0102 458 9930',
  },
  {
    city: 'الإسكندرية',
    name: 'فرع كفر عبده',
    address: '١٨ شارع عبد القادر رجب، كفر عبده، الإسكندرية',
    hours: 'يومياً ٩:٠٠ صباحاً – ١٢:٠٠ منتصف الليل',
    phone: '0102 458 9940',
  },
];

export const PROMO_CODES: Record<string, { label: string; discountPercent?: number; freeDelivery?: boolean }> = {
  BERRY10: { label: 'خصم ١٠٪ على طلبك', discountPercent: 10 },
  WELCOME20: { label: 'خصم ٢٠٪ للطلب الأول', discountPercent: 20 },
  MASR: { label: 'توصيل مجاني داخل مصر', freeDelivery: true },
};

export function formatEgp(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}
