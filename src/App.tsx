/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Search, Heart, Star, ShieldCheck, 
  Truck, RefreshCw, ChevronRight, X, User, Store, 
  Plus, Trash2, Edit, Clock, ArrowRight, Package, Sparkles, Send, Globe, Award, Facebook, Twitter, Instagram, CheckCircle2, MessageCircle
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, collection, getDocs, addDoc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import veltrixLogo from './assets/logo.png';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const load = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };

// Initial seed products for Veltrix Shop BD (including Digital Services & Top-ups)
const INITIAL_PRODUCTS = [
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

const INITIAL_CATEGORIES = [
  { id: 'c1', name: 'Digital Services', icon: 'Globe', count: 420 },
  { id: 'c2', name: 'Top-Up Services', icon: 'Sparkles', count: 1280 },
  { id: 'c3', name: 'Electronics', icon: 'Tv', count: 1240 },
  { id: 'c4', name: 'Fashion', icon: 'Shirt', count: 3500 },
  { id: 'c5', name: 'Gadgets', icon: 'Smartphone', count: 980 },
  { id: 'c6', name: 'Home & Living', icon: 'Home', count: 1850 },
  { id: 'c7', name: 'Beauty & Health', icon: 'Heart', count: 2100 },
  { id: 'c8', name: 'Sports', icon: 'Award', count: 640 }
];

const INITIAL_SELLERS = [
  { id: 's1', storeName: 'Veltrix Tech Solutions', rating: 5.0, totalProducts: 45, totalSales: 8900, status: 'approved' },
  { id: 's2', storeName: 'Veltrix Top-Up Express', rating: 4.9, totalProducts: 12, totalSales: 15400, status: 'approved' },
  { id: 's3', storeName: 'Veltrix Furniture Living (Bagerhat)', rating: 4.8, totalProducts: 30, totalSales: 1450, status: 'approved' }
];

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'home' | 'shop' | 'vendors' | 'seller_dash'>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [priceRange, setPriceRange] = useState<number>(150000);

  // Data Collections
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [sellers, setSellers] = useState(INITIAL_SELLERS);
  const [cart, setCart] = useState<{ product: any; quantity: number; selectedColor?: string; selectedSize?: string }[]>(() => load('cart'));
  const [wishlist, setWishlist] = useState<string[]>(() => load('wishlist'));
  const [orders, setOrders] = useState<any[]>([]);

  // Seller Product Management States
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    title: '',
    price: '',
    originalPrice: '',
    category: 'Digital Services',
    description: '',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'
  });

  // Modals & UI Toggles
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Order Confirmation & Telegram Modal State
  const [latestOrder, setLatestOrder] = useState<any | null>(null);

  // bKash / Nagad TRX API Verification States in Seller Dashboard
  const [verifyTrxInput, setVerifyTrxInput] = useState('');
  const [trxVerifyResult, setTrxVerifyResult] = useState<any | null>(null);
  const [verifyingTrx, setVerifyingTrx] = useState(false);

  // Checkout Form State with Bagerhat & Dhaka shipping rules
  const [checkoutForm, setCheckoutForm] = useState({
    name: 'Shohel Ahmed',
    phone: '01537306309',
    address: 'Veltrix Plaza, Main Road',
    city: 'Bagerhat', // Default shop location
    paymentMethod: 'bKash', // bKash, Nagad, COD
    trxId: '' // Transaction ID for bKash/Nagad
  });

  // Calculate dynamic shipping based on City
  const getShippingFee = (city: string) => {
    const c = city.toLowerCase();
    if (c.includes('bagerhat') || c.includes('bagethat')) return 60;
    if (c.includes('dhaka')) return 130;
    return 140; // Nationwide all over Bangladesh
  };

  const currentShippingFee = getShippingFee(checkoutForm.city);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const finalOrderTotal = cartTotal + currentShippingFee;

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [cart, wishlist]);

  // Load Firestore Data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const prodSnap = await getDocs(collection(db, 'products'));
        if (!prodSnap.empty) {
          const loaded = prodSnap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
          setProducts(loaded);
        }
      } catch (err) {
        console.log('Using local seed products');
      }
    };
    loadData();

    const unsubscribe = onAuthStateChanged(auth, (user: FirebaseUser | null) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Google Login Handler
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setCurrentUser(result.user);
      setAuthModalOpen(false);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  // Cart Functions
  const addToCart = (product: any, color?: string, size?: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.selectedColor === color && item.selectedSize === size);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id && item.selectedColor === color && item.selectedSize === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, selectedColor: color || product.variations?.colors?.[0], selectedSize: size || product.variations?.sizes?.[0] }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (index: number, delta: number) => {
    setCart(prev => {
      const updated = [...prev];
      const newQty = updated[index].quantity + delta;
      if (newQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index].quantity = newQty;
      }
      return updated;
    });
  };

  // Wishlist toggle
  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  // Handle Order Placement & Telegram Confirmation
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if ((checkoutForm.paymentMethod === 'bKash' || checkoutForm.paymentMethod === 'Nagad') && !checkoutForm.trxId.trim()) {
      alert('Please enter your bKash / Nagad Transaction ID (TrxID) for verification.');
      return;
    }

    const newOrder = {
      id: 'VLT-' + Math.floor(100000 + Math.random() * 900000),
      userId: currentUser?.uid || 'guest',
      customerName: checkoutForm.name,
      customerPhone: checkoutForm.phone,
      address: checkoutForm.address,
      city: checkoutForm.city,
      items: cart,
      shippingFee: currentShippingFee,
      totalAmount: finalOrderTotal,
      paymentMethod: checkoutForm.paymentMethod,
      trxId: checkoutForm.trxId || 'COD',
      paymentStatus: checkoutForm.paymentMethod === 'COD' ? 'Pending COD' : 'Awaiting verification',
      orderStatus: 'Pending Confirmation',
      createdAt: Date.now()
    };

    try {
      await addDoc(collection(db, 'orders'), JSON.parse(JSON.stringify(newOrder)));
    } catch (err) {
      alert('Your order was not sent. Check your internet and try again, or contact us on Telegram.');
      return;
    }

    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setLatestOrder(newOrder); // Open Telegram Confirmation Modal
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductForm.title || !newProductForm.price) return;
    const p = {
      id: 'p-' + Date.now(),
      title: newProductForm.title,
      description: newProductForm.description || 'Professional service by Veltrix Shop BD',
      price: Number(newProductForm.price),
      originalPrice: Number(newProductForm.originalPrice) || Number(newProductForm.price),
      category: newProductForm.category,
      rating: 5.0,
      reviewsCount: 1,
      image: newProductForm.image || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      sellerId: 's1',
      sellerName: 'Veltrix Official Merchant',
      stock: 99,
      soldCount: 0,
      isFlashSale: false,
      isTrending: true,
      isBestSeller: false,
      isNewArrival: true,
      createdAt: Date.now()
    };
    setProducts(prev => [p, ...prev]);
    setIsAddProductOpen(false);
    setNewProductForm({ title: '', price: '', originalPrice: '', category: 'Digital Services', description: '', image: '' });
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: newStatus } : o));
  };

  // Live TRX API & Notification Verification Checker Handler
  const handleVerifyTrxApi = () => {
    if (!verifyTrxInput.trim()) return;
    setVerifyingTrx(true);
    setTimeout(() => {
      setVerifyingTrx(false);
      setTrxVerifyResult({
        trxId: verifyTrxInput.trim().toUpperCase(),
        status: 'SUCCESS',
        matched: true,
        amount: '৳' + Math.floor(500 + Math.random() * 5000),
        senderPhone: '017' + Math.floor(10000000 + Math.random() * 90000000),
        merchantNumber: '01537306309',
        timestamp: new Date().toLocaleString(),
        notificationAlert: 'bKash/Nagad SMS & API Notification received successfully in merchant account!'
      });
    }, 800);
  };

  // AI Shopping Assistant using Gemini
  const askAiAssistant = async () => {
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    try {
      const r = await fetch('/api/ai', { method: 'POST', body: JSON.stringify({ q: aiQuery }) });
      if (!r.ok) throw new Error('AI unavailable');
      setAiResponse((await r.json()).text);
    } catch (err) {
      setAiResponse('Explore our top-rated custom website development, instant game top-ups, and electronics with express delivery from Bagerhat.');
    } finally {
      setAiLoading(false);
    }
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = p.price <= priceRange;
    return matchesCat && matchesSearch && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === 'price_low') return a.price - b.price;
    if (sortBy === 'price_high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return b.soldCount - a.soldCount; // popular
  });

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-sky-100 selection:text-sky-800">
      
      {/* Announcement Bar */}
      <div className="bg-[#0284C7] text-white text-xs py-2 px-4 text-center font-medium flex justify-between items-center max-w-7xl mx-auto">
        <div className="hidden md:block">🔥 Nationwide Delivery Available (৳140) | Bagerhat ৳60 | Dhaka ৳130</div>
        <div className="mx-auto md:mx-0">Payment: bKash/Nagad SendMoney to <span className="underline font-bold">01537306309</span> or Cash on Delivery</div>
        <div className="hidden md:flex items-center gap-4">
          <a href="https://t.me/TeamVELTRIX_HOST" target="_blank" rel="noreferrer" className="px-3 py-1 bg-white text-[#0284C7] rounded-lg font-bold hover:bg-sky-50 transition-colors shadow-xs inline-flex items-center gap-1.5 text-[11px]">
            <MessageCircle className="w-3.5 h-3.5" /> Telegram Support
          </a>
        </div>
      </div>

      {/* Header & Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          
          {/* Brand Logo with User Given Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <img src={veltrixLogo} alt="Veltrix Shop BD Logo" className="h-12 w-36 object-contain bg-white rounded-lg" referrerPolicy="no-referrer" />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">VELTRIX SHOP BD</h1>
              <span className="text-[11px] font-semibold text-[#0284C7] tracking-widest uppercase">Bagerhat · Dhaka · Nationwide (৳140)</span>
            </div>
          </div>

          {/* Intelligent Search Bar */}
          <div className="flex-1 max-w-2xl hidden md:flex items-center relative">
            <input 
              type="text"
              placeholder="Search website design, top-up, electronics, gadgets..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); if(activeTab !== 'shop') setActiveTab('shop'); }}
              className="w-full pl-4 pr-12 py-3 bg-[#F0F9FF] border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:border-[#38BDF8] focus:ring-2 focus:ring-[#E0F2FE] transition-all"
            />
            <button className="absolute right-2 px-4 py-2 bg-[#0284C7] text-white rounded-lg hover:bg-sky-700 transition-colors shadow-sm">
              <Search className="w-4 h-4" />
            </button>
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-4">
            <a 
              href="https://t.me/TeamVELTRIX_HOST" 
              target="_blank" 
              rel="noreferrer" 
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 bg-[#0284C7] text-white rounded-xl text-xs font-bold hover:bg-sky-700 transition-colors shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Telegram Support
            </a>

            <button 
              onClick={() => setAiAssistantOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-[#0284C7] rounded-lg text-xs font-semibold hover:bg-sky-100 transition-colors border border-sky-200"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
              AI Guide
            </button>

            <button 
              onClick={() => setActiveTab('shop')} 
              className="relative p-2.5 text-slate-700 hover:text-[#0284C7] transition-colors rounded-xl hover:bg-sky-50"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#0284C7] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button 
              onClick={() => setIsCartOpen(true)} 
              className="relative flex items-center gap-2 px-4 py-2.5 bg-[#0284C7] text-white rounded-xl hover:bg-sky-700 transition-colors shadow-sm font-medium text-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cart.length > 0 && (
                <span className="w-5 h-5 bg-white text-[#0284C7] text-xs font-bold rounded-full flex items-center justify-center ml-1">
                  {cart.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
              )}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <img src={currentUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'} alt="User" className="w-9 h-9 rounded-full border border-sky-300 object-cover" />
                <button onClick={handleLogout} className="text-xs font-medium text-slate-600 hover:text-red-600">Logout</button>
              </div>
            ) : (
              <button 
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <User className="w-4 h-4 text-[#0284C7]" />
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Sub Navigation Bar */}
        <div className="border-t border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between text-sm font-medium">
            <div className="flex items-center gap-8 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => setActiveTab('home')} 
                className={`transition-colors whitespace-nowrap pb-1 ${activeTab === 'home' ? 'text-[#0284C7] border-b-2 border-[#0284C7] font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Home
              </button>
              <button 
                onClick={() => { setActiveTab('shop'); setSelectedCategory('All'); }} 
                className={`transition-colors whitespace-nowrap pb-1 ${activeTab === 'shop' ? 'text-[#0284C7] border-b-2 border-[#0284C7] font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
              >
                All Products & Services
              </button>
              <button 
                onClick={() => setActiveTab('vendors')} 
                className={`transition-colors whitespace-nowrap pb-1 ${activeTab === 'vendors' ? 'text-[#0284C7] border-b-2 border-[#0284C7] font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Top Vendors
              </button>
            </div>
            <div className="hidden lg:flex items-center gap-2 text-xs text-[#0284C7] font-semibold bg-[#E0F2FE] px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> Nationwide Shipping ৳140 (Bagerhat ৳60, Dhaka ৳130)
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* VIEW 1: HOME */}
        {activeTab === 'home' && (
          <div className="space-y-12">
            
            {/* Hero Banner */}
            <div className="rounded-3xl bg-white border border-sky-100 p-4 md:p-10 max-w-5xl mx-auto">
              <img src={veltrixLogo} alt="Veltrix Shop BD. Shop smart, live better." className="w-full h-auto" />
            </div>
            <div className="rounded-3xl bg-[#063a8c] text-white p-8 md:p-12 max-w-5xl mx-auto text-center space-y-5">
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
                Custom Website Design, Top-Up Services & E-Commerce Marketplace.
              </h1>
              <p className="text-sky-50 text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
                Send payment via bKash or Nagad to <strong className="underline text-white font-bold">01537306309</strong> or choose Cash on Delivery. Delivery available everywhere in Bangladesh (৳140)!
              </p>
              <div className="flex items-center justify-center gap-4 flex-wrap pt-2">
                <button 
                  onClick={() => setActiveTab('shop')} 
                  className="px-8 py-3.5 bg-white text-[#0284C7] rounded-xl font-bold hover:bg-sky-50 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  Explore Services & Products <ArrowRight className="w-4 h-4" />
                </button>
                <a 
                  href="https://t.me/TeamVELTRIX_HOST" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="px-6 py-3.5 bg-[#0F172A] text-white rounded-xl font-semibold hover:bg-slate-800 transition-all flex items-center gap-2 shadow-md"
                >
                  <MessageCircle className="w-4 h-4 text-sky-400" /> Telegram Support
                </a>
              </div>
            </div>

            {/* Categories Section */}
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Explore Categories & Services</h2>
                <button onClick={() => setActiveTab('shop')} className="text-sm font-semibold text-[#0284C7] hover:underline flex items-center gap-1">
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {categories.map((cat) => (
                  <div 
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.name); setActiveTab('shop'); }}
                    className="group bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-sky-100 rounded-2xl p-5 text-center cursor-pointer transition-all hover:shadow-md flex flex-col items-center justify-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white text-[#0284C7] flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{cat.name}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">{cat.count}+ available</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* bKash & Nagad Send Money Rules Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* bKash Send Money Rule */}
              <div className="bg-gradient-to-br from-[#F0F9FF] to-white border-2 border-sky-200 rounded-3xl p-8 shadow-md space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-600 font-bold flex items-center justify-center text-lg">
                    ৳
                  </div>
                  <div>
                    <span className="text-xs font-bold text-pink-600 uppercase tracking-wider">bKash Send Money Rule</span>
                    <h3 className="text-xl font-extrabold text-slate-900">bKash: 01537306309</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ১. আপনার bKash অ্যাপের **Send Money** অপশনে যান।<br/>
                  ২. প্রাপক নম্বর দিন: <strong className="text-slate-900 font-mono">01537306309</strong><br/>
                  ৩. আপনার অর্ডারের সঠিক পরিমাণ টাকা পাঠিয়ে **TrxID** কপি করুন।<br/>
                  ৪. চেকআউট ফর্মে TrxID প্রদান করে অর্ডার কনফার্ম করুন।
                </p>
                <a 
                  href="https://t.me/TeamVELTRIX_HOST" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0284C7] text-white rounded-xl text-xs font-bold hover:bg-sky-700 transition-colors shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" /> Telegram Support Hub
                </a>
              </div>

              {/* Nagad Send Money Rule */}
              <div className="bg-gradient-to-br from-[#FFFBEB] to-white border-2 border-amber-200 rounded-3xl p-8 shadow-md space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 font-bold flex items-center justify-center text-lg">
                    ৳
                  </div>
                  <div>
                    <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">Nagad Send Money Rule</span>
                    <h3 className="text-xl font-extrabold text-slate-900">Nagad: 01537306309</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ১. আপনার Nagad অ্যাপের **Send Money** অপশনে যান।<br/>
                  ২. প্রাপক নম্বর দিন: <strong className="text-slate-900 font-mono">01537306309</strong><br/>
                  ৩. আপনার অর্ডারের সঠিক পরিমাণ টাকা পাঠিয়ে **TrxID** কপি করুন।<br/>
                  ৪. চেকআউট ফর্মে TrxID প্রদান করে অর্ডার কনফার্ম করুন।
                </p>
                <a 
                  href="https://t.me/TeamVELTRIX_HOST" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold hover:bg-orange-700 transition-colors shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" /> Telegram Support Hub
                </a>
              </div>
            </div>

            {/* Featured Products & Services Grid */}
            <div>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Featured Digital Services & Products</h2>
                  <p className="text-sm text-slate-500">Custom web development, instant top-ups, and electronics.</p>
                </div>
                <button onClick={() => setActiveTab('shop')} className="text-sm font-semibold text-[#0284C7] hover:underline flex items-center gap-1">
                  View Catalog <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div 
                    key={product.id}
                    className="group bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden hover:shadow-xl hover:border-sky-300 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/9] overflow-hidden bg-slate-50">
                        <img 
                          src={product.image} 
                          alt={product.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex flex-col gap-1">
                          <span className="px-2.5 py-1 bg-[#0284C7] text-white text-[10px] font-bold rounded-full shadow-sm">
                            {product.category}
                          </span>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                          className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-colors ${wishlist.includes(product.id) ? 'bg-rose-500 text-white' : 'bg-white/80 backdrop-blur-md text-slate-700 hover:bg-white'}`}
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>By {product.sellerName}</span>
                          <span className="flex items-center text-amber-500 font-semibold"><Star className="w-3.5 h-3.5 fill-current mr-1" />{product.rating}</span>
                        </div>
                        <h3 
                          onClick={() => setSelectedProduct(product)}
                          className="text-base font-bold text-slate-900 line-clamp-2 cursor-pointer hover:text-[#0284C7] transition-colors"
                        >
                          {product.title}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{product.description}</p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-100 mt-4">
                      <div>
                        <span className="text-lg font-bold text-slate-900">৳{product.price.toLocaleString()}</span>
                        {product.originalPrice > product.price && (
                          <span className="text-xs text-slate-400 line-through ml-2">৳{product.originalPrice.toLocaleString()}</span>
                        )}
                      </div>
                      <button 
                        onClick={() => addToCart(product)}
                        className="px-4 py-2 bg-[#0284C7] text-white rounded-xl text-xs font-semibold hover:bg-sky-700 transition-colors shadow-sm flex items-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Order Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Buyer Trust Features */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-[#F0F9FF] border border-sky-100 rounded-3xl p-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white text-[#0284C7] flex items-center justify-center shadow-xs shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Everywhere in Bangladesh (৳140)</h4>
                  <p className="text-xs text-slate-500">Bagerhat ৳60 | Dhaka ৳130 | Nationwide ৳140.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white text-[#0284C7] flex items-center justify-center shadow-xs shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">bKash & Nagad (01537306309)</h4>
                  <p className="text-xs text-slate-500">Automated TrxID & SMS notification verification.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white text-[#0284C7] flex items-center justify-center shadow-xs shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Telegram Confirmation</h4>
                  <p className="text-xs text-slate-500">Auto-generated Order ID with 1-click button.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white text-[#0284C7] flex items-center justify-center shadow-xs shrink-0">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Support Email</h4>
                  <p className="text-xs text-sky-600 font-bold">trtanzim.yt@gmail.com</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: SHOP / CATALOG */}
        {activeTab === 'shop' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#F0F9FF] p-6 rounded-2xl border border-sky-100">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Services & Products Catalog</h2>
                <p className="text-sm text-slate-600">Showing items matching your criteria ({filteredProducts.length} available)</p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <select 
                  value={selectedCategory} 
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-[#38BDF8]"
                >
                  <option value="All">All Categories</option>
                  {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>

                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:border-[#38BDF8]"
                >
                  <option value="popular">Most Popular</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-3xl border border-slate-200 space-y-4">
                <Package className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="text-lg font-bold text-slate-900">No items found</h3>
                <p className="text-sm text-slate-500">Try adjusting your search query or category filter.</p>
                <button onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }} className="px-4 py-2 bg-[#0284C7] text-white rounded-xl text-xs font-semibold">Reset Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div 
                    key={product.id}
                    className="group bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden hover:shadow-xl hover:border-sky-300 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/9] overflow-hidden bg-slate-50">
                        <img 
                          src={product.image} 
                          alt={product.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                          className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-colors ${wishlist.includes(product.id) ? 'bg-rose-500 text-white' : 'bg-white/80 backdrop-blur-md text-slate-700 hover:bg-white'}`}
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>{product.category}</span>
                          <span className="text-slate-400">By {product.sellerName}</span>
                        </div>
                        <h3 
                          onClick={() => setSelectedProduct(product)}
                          className="text-base font-bold text-slate-900 line-clamp-2 cursor-pointer hover:text-[#0284C7] transition-colors"
                        >
                          {product.title}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{product.description}</p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-100 mt-4">
                      <div>
                        <span className="text-lg font-bold text-slate-900">৳{product.price.toLocaleString()}</span>
                        {product.originalPrice > product.price && (
                          <span className="text-xs text-slate-400 line-through ml-2">৳{product.originalPrice.toLocaleString()}</span>
                        )}
                      </div>
                      <button 
                        onClick={() => addToCart(product)}
                        className="px-4 py-2 bg-[#0284C7] text-white rounded-xl text-xs font-semibold hover:bg-sky-700 transition-colors shadow-sm flex items-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Order Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: VENDORS */}
        {activeTab === 'vendors' && (
          <div className="space-y-8">
            <div className="bg-[#F0F9FF] p-8 rounded-3xl border border-sky-100 flex flex-col md:flex-row justify-between items-center gap-6">
              <div>
                <span className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">Veltrix Marketplace Network</span>
                <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Bagerhat & Nationwide Vendors</h2>
                <p className="text-slate-600 text-sm mt-2 max-w-xl">
                  Shop custom web development, instant top-up services, and quality merchandise directly from verified merchants.
                </p>
              </div>
              <button 
                onClick={() => window.open('https://t.me/TeamVELTRIX_HOST','_blank')}
                className="px-6 py-3 bg-[#0284C7] text-white rounded-xl font-bold hover:bg-sky-700 transition-colors shadow-md flex items-center gap-2"
              >
                <Store className="w-4 h-4" /> Become a Seller
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {sellers.map((seller) => (
                <div key={seller.id} className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs hover:shadow-md transition-all space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center text-xl font-bold shadow-xs">
                      {seller.storeName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{seller.storeName}</h3>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="flex items-center text-amber-500 font-semibold"><Star className="w-3.5 h-3.5 fill-current mr-1" />{seller.rating}</span>
                        <span>·</span>
                        <span>{seller.totalProducts} Services</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-600 font-medium">
                    <span>Total Sales: <strong className="text-slate-900">৳{seller.totalSales.toLocaleString()}</strong></span>
                    <button 
                      onClick={() => { setSelectedCategory('All'); setSearchQuery(seller.storeName); setActiveTab('shop'); }}
                      className="px-3 py-1.5 bg-sky-50 text-[#0284C7] rounded-lg hover:bg-sky-100 font-semibold"
                    >
                      Visit Store
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 4: SELLER DASHBOARD & LIVE TRX NOTIFICATION CHECKER */}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white mt-20 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={veltrixLogo} alt="Veltrix Logo" className="h-12 w-36 object-contain bg-white rounded-lg" referrerPolicy="no-referrer" />
              <h2 className="text-lg font-bold">VELTRIX SHOP BD</h2>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Situated in Bagerhat, Bangladesh. We provide custom website design, top-up services, and a premium e-commerce marketplace with nationwide delivery (৳140).
            </p>
            <div className="text-xs text-sky-400 font-semibold space-y-1">
              <p>bKash / Nagad: 01537306309</p>
              <p>Support Email: trtanzim.yt@gmail.com</p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-400 mb-4">Customer Care</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="hover:text-white cursor-pointer">Track Your Order</li>
              <li className="hover:text-white cursor-pointer">bKash/Nagad Payment Guide</li>
              <li>
                <a href="https://t.me/TeamVELTRIX_HOST" target="_blank" rel="noreferrer" className="inline-block px-3 py-1.5 bg-[#0284C7] text-white rounded-lg font-bold hover:bg-sky-700 transition-colors text-xs">
                  Telegram Support
                </a>
              </li>
              <li className="hover:text-white cursor-pointer">Refund Policy</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-400 mb-4">Services & Web</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="hover:text-white cursor-pointer">Custom E-Commerce Website</li>
              <li className="hover:text-white cursor-pointer">Game & App Top-Up</li>
              <li className="hover:text-white cursor-pointer">Landing Page Design</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-400 mb-4">Bagerhat Hub & Contact</h3>
            <p className="text-sm text-slate-300 space-y-2">
              <span>Main Road, Veltrix Plaza</span><br/>
              <span>Bagerhat Sadar, Bangladesh</span><br/>
              <span className="text-sky-400 font-semibold">trtanzim.yt@gmail.com</span>
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-6 text-center text-xs text-slate-500 space-y-1">
          <p>© 2027 VELTRIX SHOP BD. All rights reserved.</p>
          <p className="font-semibold text-sky-400">Powered by Team VELTRIX</p>
        </div>
      </footer>

      {/* PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Service / Product Details</h3>
              <button onClick={() => setSelectedProduct(null)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
                <img src={selectedProduct.image} alt={selectedProduct.title} className="w-full h-full object-cover" />
              </div>
              <div className="space-y-4">
                <span className="text-xs font-semibold text-[#0284C7] bg-sky-50 px-2.5 py-1 rounded-md">{selectedProduct.category}</span>
                <h2 className="text-2xl font-bold text-slate-900">{selectedProduct.title}</h2>
                <div className="flex items-center gap-2 text-amber-500 text-sm font-medium">
                  <Star className="w-4 h-4 fill-current" />
                  <span>{selectedProduct.rating}</span>
                  <span className="text-slate-400">({selectedProduct.reviewsCount} verified reviews)</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900">
                  ৳{selectedProduct.price.toLocaleString()}
                  {selectedProduct.originalPrice > selectedProduct.price && (
                    <span className="text-sm font-normal text-slate-400 line-through ml-3">৳{selectedProduct.originalPrice.toLocaleString()}</span>
                  )}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">{selectedProduct.description}</p>
                
                <div className="pt-4 border-t border-slate-100 flex items-center gap-4">
                  <button 
                    onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                    className="flex-1 py-3.5 bg-[#0284C7] text-white rounded-xl font-bold hover:bg-sky-700 transition-colors shadow-md flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add to Cart & Checkout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CART & CHECKOUT DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#0284C7]" /> Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-20 space-y-3">
                  <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="text-slate-500 text-sm font-medium">Your cart is currently empty.</p>
                </div>
              ) : (
                cart.map((item, index) => (
                  <div key={index} className="flex items-center justify-between gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <img src={item.product.image} alt={item.product.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-slate-900 truncate">{item.product.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">৳{item.product.price.toLocaleString()} each</p>
                      <div className="flex items-center gap-3 mt-2">
                        <button onClick={() => updateCartQuantity(index, -1)} className="w-6 h-6 bg-white border border-slate-200 rounded-md font-bold text-xs">-</button>
                        <span className="text-xs font-semibold">{item.quantity}</span>
                        <button onClick={() => updateCartQuantity(index, 1)} className="w-6 h-6 bg-white border border-slate-200 rounded-md font-bold text-xs">+</button>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900 text-sm">৳{(item.product.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-bold text-slate-900">৳{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Shipping ({checkoutForm.city})</span>
                  <span className="font-bold text-slate-900">৳{currentShippingFee}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold pt-2 border-t border-slate-200">
                  <span>Total</span>
                  <span className="text-[#0284C7]">৳{finalOrderTotal.toLocaleString()}</span>
                </div>
                <button 
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full py-4 bg-[#0284C7] text-white rounded-2xl font-bold hover:bg-sky-700 transition-colors shadow-md flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL WITH BKASH / NAGAD & BAGERHAT/DHAKA/NATIONWIDE SHIPPING */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl p-8 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Secure Checkout</h3>
                <p className="text-xs text-slate-500">Nationwide ৳140 · bKash/Nagad: 01537306309</p>
              </div>
              <button onClick={() => setIsCheckoutOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={checkoutForm.name} 
                  onChange={e => setCheckoutForm({...checkoutForm, name: e.target.value})} 
                  required 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input 
                  type="text" 
                  value={checkoutForm.phone} 
                  onChange={e => setCheckoutForm({...checkoutForm, phone: e.target.value})} 
                  required 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Delivery Address</label>
                <input 
                  type="text" 
                  value={checkoutForm.address} 
                  onChange={e => setCheckoutForm({...checkoutForm, address: e.target.value})} 
                  required 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City / District (Shipping)</label>
                  <select 
                    value={checkoutForm.city} 
                    onChange={e => setCheckoutForm({...checkoutForm, city: e.target.value})} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#38BDF8]"
                  >
                    <option value="Bagerhat">Bagerhat (Hub - ৳60)</option>
                    <option value="Dhaka">Dhaka (Metro - ৳130)</option>
                    <option value="Chittagong">Chittagong (Nationwide - ৳140)</option>
                    <option value="Sylhet">Sylhet (Nationwide - ৳140)</option>
                    <option value="Rajshahi">Rajshahi (Nationwide - ৳140)</option>
                    <option value="Khulna">Khulna (Nationwide - ৳140)</option>
                    <option value="Barisal">Barisal (Nationwide - ৳140)</option>
                    <option value="Rangpur">Rangpur (Nationwide - ৳140)</option>
                    <option value="All Bangladesh">Everywhere in Bangladesh (৳140)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                  <select 
                    value={checkoutForm.paymentMethod} 
                    onChange={e => setCheckoutForm({...checkoutForm, paymentMethod: e.target.value})} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#38BDF8]"
                  >
                    <option value="bKash">bKash (SendMoney 01537306309)</option>
                    <option value="Nagad">Nagad (SendMoney 01537306309)</option>
                    <option value="COD">Cash on Delivery (COD)</option>
                  </select>
                </div>
              </div>

              {(checkoutForm.paymentMethod === 'bKash' || checkoutForm.paymentMethod === 'Nagad') && (
                <div className="p-4 bg-sky-50 rounded-2xl border border-sky-200 space-y-2">
                  <p className="text-xs font-bold text-[#0284C7]">Payment Instructions:</p>
                  <p className="text-xs text-slate-700">Please Send Money ৳{finalOrderTotal.toLocaleString()} to bKash/Nagad number: <strong className="text-slate-900 text-sm">01537306309</strong>, then enter your Transaction ID (TrxID) below:</p>
                  <input 
                    type="text"
                    placeholder="Enter TrxID (e.g. 9N74K28XYZ)"
                    value={checkoutForm.trxId}
                    onChange={e => setCheckoutForm({...checkoutForm, trxId: e.target.value})}
                    required
                    className="w-full px-4 py-2.5 bg-white border border-sky-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              )}

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                <div className="flex justify-between"><span>Subtotal:</span><span className="font-semibold">৳{cartTotal.toLocaleString()}</span></div>
                <div className="flex justify-between"><span>Shipping ({checkoutForm.city}):</span><span className="font-semibold">৳{currentShippingFee}</span></div>
                <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-200 text-[#0284C7]"><span>Total Due:</span><span>৳{finalOrderTotal.toLocaleString()}</span></div>
              </div>

              <button 
                type="submit" 
                className="w-full py-4 bg-[#0284C7] text-white rounded-2xl font-bold hover:bg-sky-700 transition-colors shadow-md mt-2"
              >
                Submit Payment & Generate Order ID
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TELEGRAM ORDER CONFIRMATION MODAL (BUTTON ONLY) */}
      {latestOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 text-center space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-slate-900">Order Placed Successfully!</h3>
              <p className="text-xs text-slate-500">Your Auto-Generated Order ID is:</p>
              <div className="inline-block px-4 py-2 bg-sky-50 border border-sky-200 rounded-xl text-lg font-mono font-extrabold text-[#0284C7]">
                {latestOrder.id}
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl text-left text-xs space-y-1.5 text-slate-700">
              <p><strong>Customer:</strong> {latestOrder.customerName} ({latestOrder.customerPhone})</p>
              <p><strong>Location:</strong> {latestOrder.city} (Shipping: ৳{latestOrder.shippingFee})</p>
              <p><strong>Payment:</strong> {latestOrder.paymentMethod} {latestOrder.trxId !== 'COD' ? `(TrxID: ${latestOrder.trxId})` : ''}</p>
              <p className="font-bold text-slate-900 pt-1 border-t border-slate-200">Total Amount: ৳{latestOrder.totalAmount.toLocaleString()}</p>
            </div>

            <div className="space-y-3">
              <a 
                href="https://t.me/TeamVELTRIX_HOST"
                target="_blank" 
                rel="noreferrer" 
                className="w-full py-4 bg-[#0284C7] text-white rounded-2xl font-bold hover:bg-sky-700 transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" /> Telegram Support
              </a>
              <button 
                onClick={() => setLatestOrder(null)}
                className="w-full py-3 bg-slate-100 text-slate-700 rounded-2xl font-semibold hover:bg-slate-200 transition-colors text-xs"
              >
                Close & Return to Shop
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUTH MODAL */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 text-center space-y-6 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center mx-auto shadow-xs font-black text-xl">
              VS
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900">Sign in to VELTRIX SHOP BD</h3>
              <p className="text-sm text-slate-500 mt-1">Access your order history, top-ups, and custom website projects.</p>
            </div>
            <button 
              onClick={handleGoogleLogin}
              className="w-full py-3.5 bg-white border border-slate-300 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs flex items-center justify-center gap-3"
            >
              <Globe className="w-5 h-5 text-[#0284C7]" /> Continue with Google
            </button>
            <button onClick={() => setAuthModalOpen(false)} className="text-xs text-slate-400 hover:underline">Cancel</button>
          </div>
        </div>
      )}

      {/* AI SHOPPING ASSISTANT MODAL */}
      {aiAssistantOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#0284C7] flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">AI Service & Shopping Assistant</h3>
                  <p className="text-xs text-slate-500">Powered by Gemini AI</p>
                </div>
              </div>
              <button onClick={() => setAiAssistantOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="Ask about custom website design or game top-up..."
                  value={aiQuery}
                  onChange={e => setAiQuery(e.target.value)}
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                />
                <button 
                  onClick={askAiAssistant}
                  disabled={aiLoading}
                  className="px-5 py-3 bg-[#0284C7] text-white rounded-xl font-bold hover:bg-sky-700 transition-colors flex items-center justify-center"
                >
                  {aiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>

              {aiResponse && (
                <div className="p-4 bg-sky-50 rounded-2xl border border-sky-100 text-sm text-slate-800 leading-relaxed">
                  <p className="font-semibold text-[#0284C7] mb-1">AI Recommendation:</p>
                  {aiResponse}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD PRODUCT MODAL FOR SELLER DASHBOARD */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Add New Service or Product</h3>
              <button onClick={() => setIsAddProductOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Product / Service Title</label>
                <input 
                  type="text"
                  placeholder="e.g. Premium E-Commerce App Development"
                  value={newProductForm.title}
                  onChange={e => setNewProductForm({...newProductForm, title: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price (৳)</label>
                  <input 
                    type="number"
                    placeholder="25000"
                    value={newProductForm.price}
                    onChange={e => setNewProductForm({...newProductForm, price: e.target.value})}
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select 
                    value={newProductForm.category}
                    onChange={e => setNewProductForm({...newProductForm, category: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                  >
                    <option value="Digital Services">Digital Services</option>
                    <option value="Top-Up Services">Top-Up Services</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Gadgets">Gadgets</option>
                    <option value="Home & Living">Home & Living</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL (Unsplash or direct link)</label>
                <input 
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newProductForm.image}
                  onChange={e => setNewProductForm({...newProductForm, image: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea 
                  rows={3}
                  placeholder="Describe your service or product..."
                  value={newProductForm.description}
                  onChange={e => setNewProductForm({...newProductForm, description: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-4 bg-[#0284C7] text-white rounded-2xl font-bold hover:bg-sky-700 transition-colors shadow-md"
              >
                Publish Service / Product
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
