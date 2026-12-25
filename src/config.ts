import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import fb from '../firebase-applet-config.json';

export const cfg = {
  name: 'VELTRIX SHOP BD', logo: '', phone: '01537306309', email: 'trtanzim.yt@gmail.com',
  telegram: 'https://t.me/TeamVELTRIX_HOST', copyright: '© 2027 VELTRIX SHOP BD. All rights reserved.',
  color: '', darkColor: '', bgColor: '', bgImage: '',
  texts: [] as { from: string; to: string }[],
  feeHub: '60', feeDhaka: '130', feeOther: '140',
  categories: 'Digital Services, Top-Up Services, Electronics, Fashion, Gadgets, Home & Living, Beauty & Health, Sports',
  slides: [
    { title: 'Game Top-Up', text: 'Diamonds, UC and in-app currency. Pay with bKash or Nagad.', image: '' },
    { title: 'Custom Website Design', text: 'A website designed around your business, ready for mobile.', image: '' },
    { title: 'E-Commerce Websites', text: 'Your own online store with products, orders and an admin panel.', image: '' },
    { title: 'Gadgets & Electronics', text: 'Cash on Delivery available all over Bangladesh.', image: '' },
  ],
};

export async function loadConfig() {
  try {
    const db = getFirestore(initializeApp(fb, 'cfg'), fb.firestoreDatabaseId);
    const snap: any = await Promise.race([getDoc(doc(db, 'settings', 'site')), new Promise(r => setTimeout(r, 3000))]);
    Object.assign(cfg, snap?.data());
  } catch {}
}

export const INITIAL_PRODUCTS = [
  {
    id: 'p1',
    title: 'Custom E-Commerce Website Development (Full Stack)',
    description: 'Professional custom e-commerce web solution with admin panel, payment gateway integration, and responsive design.',
    price: 25000,
    originalPrice: 35000,
    category: 'Digital Services',
    rating: 5.0,
    reviewsCount: 84,
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    sellerId: 's1',
    sellerName: 'Veltrix Tech Solutions',
    stock: 99,
    soldCount: 420,
    isFlashSale: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    createdAt: Date.now()
  },
  {
    id: 'p2',
    title: 'Game & App Top-Up Service (Instant Delivery)',
    description: 'Secure game diamond / UC / in-app currency top-up via bKash/Nagad to 01537306309 with instant Telegram confirmation.',
    price: 500,
    originalPrice: 600,
    category: 'Top-Up Services',
    rating: 4.9,
    reviewsCount: 1450,
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    sellerId: 's2',
    sellerName: 'Veltrix Top-Up Express',
    stock: 999,
    soldCount: 5200,
    isFlashSale: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    createdAt: Date.now()
  },
  {
    id: 'p3',
    title: 'Ultra-Slim 4K HDR Smart LED TV 55" with Dolby Vision',
    description: 'Immersive cinematic experience with bezel-less metal design, AI 4K Upscaling, and voice remote.',
    price: 48999,
    originalPrice: 65000,
    category: 'Electronics',
    rating: 4.8,
    reviewsCount: 142,
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
    sellerId: 's1',
    sellerName: 'Global Electronics Hub',
    stock: 25,
    soldCount: 310,
    isFlashSale: false,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    createdAt: Date.now()
  },
  {
    id: 'p4',
    title: 'Professional Wireless Noise-Canceling Headphones',
    description: 'Industry-leading noise cancellation with 40-hour battery life and high-res audio fidelity.',
    price: 12500,
    originalPrice: 16999,
    category: 'Gadgets',
    rating: 4.9,
    reviewsCount: 389,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    sellerId: 's2',
    sellerName: 'Gadget World BD',
    stock: 50,
    soldCount: 820,
    isFlashSale: true,
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    createdAt: Date.now()
  },
  {
    id: 'p5',
    title: 'Custom Brand Portfolio & Landing Page Design',
    description: 'Stunning responsive modern landing page tailored for your business with lightning fast load speeds.',
    price: 12000,
    originalPrice: 15000,
    category: 'Digital Services',
    rating: 4.8,
    reviewsCount: 65,
    image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    sellerId: 's1',
    sellerName: 'Veltrix Tech Solutions',
    stock: 50,
    soldCount: 180,
    isFlashSale: false,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    createdAt: Date.now()
  },
  {
    id: 'p6',
    title: 'Ergonomic Executive Mesh Office Chair (Bagerhat Warehouse)',
    description: 'Designed for long working hours with breathable mesh. Fast delivery from our Bagerhat hub (৳60 delivery).',
    price: 14800,
    originalPrice: 19500,
    category: 'Home & Living',
    rating: 4.7,
    reviewsCount: 94,
    image: 'https://images.unsplash.com/photo-1580481077494-e3299ac2511e?auto=format&fit=crop&w=800&q=80',
    sellerId: 's3',
    sellerName: 'Veltrix Furniture Living (Bagerhat)',
    stock: 35,
    soldCount: 245,
    isFlashSale: false,
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    createdAt: Date.now()
  }
];

export function applyTheme() {
  const { color, darkColor, bgColor, bgImage, texts, name } = cfg;
  let css = '';
  if (color) css += `:root{${[400, 500, 600, 700].map(n => `--color-sky-${n}:${color}`).join(';')}}
    .bg-\\[\\#0284C7\\]{background-color:${color}!important}.text-\\[\\#0284C7\\]{color:${color}!important}`;
  if (darkColor) css += `.bg-\\[\\#0F172A\\],.bg-slate-900{background-color:${darkColor}!important}`;
  if (bgColor) css += `body,#root>div{background-color:${bgColor}!important}`;
  if (bgImage) css += `body{background:url("${bgImage}") center/cover fixed!important}#root>div{background:transparent!important}`;
  document.head.appendChild(document.createElement('style')).textContent = css;
  document.title = name;

  // replace any wording on the shop with the admin's own text
  const list = texts.filter(t => t.from);
  if (!list.length) return;
  const done = new WeakMap<Node, string>();
  const run = () => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walk.nextNode())) {
      const old = node.nodeValue || '';
      if (done.get(node) === old) continue;
      const next = list.reduce((s, t) => s.split(t.from).join(t.to), old);
      done.set(node, next);
      if (next !== old) node.nodeValue = next;
    }
  };
  new MutationObserver(run).observe(document.body, { subtree: true, childList: true, characterData: true });
  run();
}
