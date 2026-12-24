import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import config from '../firebase-applet-config.json';
import logo from './assets/logo.png';
import './index.css';

const ADMIN = 'trtanzim.yt@gmail.com'; // must match firestore.rules
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);
const auth = getAuth(app);
const STATUSES = ['Pending Confirmation', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const btn = 'px-4 py-2 rounded-lg text-sm font-semibold ';
const field = 'border border-slate-300 rounded-lg px-3 py-2 text-sm w-full bg-white';
const card = 'bg-white border border-slate-200 rounded-xl p-4';
const fail = (e: any) => alert('Not saved: ' + e.message);

function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState('Orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const ok = user?.email === ADMIN && user.emailVerified;

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    if (!ok) return;
    const watch = (name: string, set: (v: any[]) => void) =>
      onSnapshot(collection(db, name), s => set(s.docs.map(d => ({ ...d.data(), key: d.id }))), e => alert(e.message));
    const a = watch('orders', setOrders), b = watch('products', setProducts);
    return () => { a(); b(); };
  }, [ok]);

  if (!ok) return (
    <div className="min-h-screen bg-[#063a8c] grid place-items-center p-4">
      <div className={card + ' max-w-sm w-full text-center space-y-4'}>
        <img src={logo} alt="Veltrix Shop BD" />
        <h1 className="text-xl font-bold">Super admin</h1>
        {user && <p className="text-sm text-red-600">{user.email} is not the admin account.</p>}
        <button className={btn + 'bg-[#0284C7] text-white w-full'}
          onClick={() => user ? signOut(auth) : signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message))}>
          {user ? 'Sign out' : 'Sign in with Google'}
        </button>
      </div>
    </div>
  );

  const live = orders.filter(o => o.orderStatus !== 'Cancelled');
  const sum = (list: any[]) => '৳' + list.reduce((t, o) => t + (o.totalAmount || 0), 0).toLocaleString();
  const shown = orders.filter(o => [o.id, o.customerName, o.customerPhone, o.trxId].join(' ').toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt);
  const set = (o: any, data: object) => updateDoc(doc(db, 'orders', o.key), data).catch(fail);

  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    addDoc(collection(db, 'products'), {
      ...f, price: +f.price, originalPrice: +f.price, rating: 5, reviewsCount: 0, soldCount: 0, stock: 99,
      sellerId: 's1', sellerName: 'Veltrix Official Merchant', isNewArrival: true, isTrending: true, createdAt: Date.now(),
    }).then(() => form.reset(), fail);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 max-w-5xl mx-auto space-y-4">
      <header className="flex justify-between items-center gap-2">
        <img src={logo} alt="Veltrix Shop BD" className="h-12" />
        <button className={btn + 'border'} onClick={() => signOut(auth)}>Sign out</button>
      </header>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[['Order value', sum(live)], ['Delivered sales', sum(orders.filter(o => o.orderStatus === 'Delivered'))],
          ['Waiting orders', orders.filter(o => o.orderStatus === STATUSES[0]).length], ['Products', products.length]].map(([k, v]) => (
          <div key={k} className={card}><p className="text-xs text-slate-500">{k}</p><p className="text-xl font-bold">{v}</p></div>
        ))}
      </div>
      <nav className="flex gap-2">
        {['Orders', 'Products'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={btn + (tab === t ? 'bg-[#063a8c] text-white' : 'bg-white border')}>{t}</button>
        ))}
      </nav>
      {tab === 'Orders' ? <>
        <input className={field} placeholder="Search by order ID, name, phone or TrxID" value={q} onChange={e => setQ(e.target.value)} />
        {!shown.length && <p className="text-sm text-slate-500">No orders found.</p>}
        {shown.map(o => (
          <div key={o.key} className={card + ' space-y-2 text-sm'}>
            <p className="font-bold">{o.id}: ৳{o.totalAmount}</p>
            <p>{o.customerName}, <a className="text-sky-700 underline" href={'tel:' + o.customerPhone}>{o.customerPhone}</a></p>
            <p>{o.address}, {o.city}</p>
            <p>{o.items?.map((i: any) => `${i.quantity} × ${i.product.title} (৳${i.product.price})`).join(', ')}</p>
            <p>{o.paymentMethod}, TrxID {o.trxId}: {o.paymentStatus}</p>
            <select className={field} value={o.orderStatus} onChange={e => set(o, { orderStatus: e.target.value })}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            {o.paymentStatus !== 'Paid' && (
              <button className={btn + 'bg-emerald-600 text-white'}
                onClick={() => confirm('Did you see this money in your bKash/Nagad account?') && set(o, { paymentStatus: 'Paid' })}>Mark paid</button>
            )}
          </div>
        ))}
      </> : <>
        <form onSubmit={add} className={card + ' space-y-2'}>
          <input name="title" required placeholder="Product name" className={field} />
          <input name="price" required type="number" min="1" placeholder="Price (৳)" className={field} />
          <select name="category" className={field}>{['Digital Services', 'Top-Up Services', 'Electronics', 'Gadgets'].map(c => <option key={c}>{c}</option>)}</select>
          <input name="image" required type="url" placeholder="Image link" className={field} />
          <textarea name="description" required placeholder="Description" className={field} />
          <button className={btn + 'bg-[#0284C7] text-white'}>Add product</button>
        </form>
        {products.map(p => (
          <div key={p.key} className={card + ' flex justify-between items-center gap-2 text-sm'}>
            <span>{p.title}, ৳{p.price}</span>
            <button className={btn + 'text-red-600'} onClick={() => confirm('Delete ' + p.title + '?') && deleteDoc(doc(db, 'products', p.key)).catch(fail)}>Delete</button>
          </div>
        ))}
      </>}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Admin />);
