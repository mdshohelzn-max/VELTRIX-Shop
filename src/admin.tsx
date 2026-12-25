import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User,
  signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, updateDoc, deleteDoc, setDoc, doc } from 'firebase/firestore';
import config from '../firebase-applet-config.json';
import logo from './assets/logo.png';
import './index.css';
import { cfg, loadConfig, INITIAL_PRODUCTS } from './config';

const ADMIN = 'mdshohelzn@gmail.com'; // must match firestore.rules
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);
const auth = getAuth(app);
const STATUSES = ['Pending Confirmation', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned', 'Refunded'];
const btn = 'px-4 py-2 rounded-lg text-sm font-semibold ';
const field = 'border border-slate-300 rounded-lg px-3 py-2 text-sm w-full bg-white';
const card = 'bg-white border border-slate-200 rounded-xl p-4';
const fail = (e: any) => alert('Not saved: ' + e.message);

// shrink a phone photo so it fits inside the database
const shrink = async (file: File) => {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 800 / img.width);
  const c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.75);
};

function Picture({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      {value && <img src={value} alt="" className="h-20 rounded-lg object-contain" />}
      <input type="file" accept="image/*" className={field} onChange={async e => e.target.files?.[0] && onChange(await shrink(e.target.files[0]))} />
      <input placeholder="Or paste an image link" className={field} value={value.startsWith('data:') ? '' : value} onChange={e => onChange(e.target.value)} />
      {value && <button type="button" className="text-xs text-red-600" onClick={() => onChange('')}>Remove picture</button>}
    </div>
  );
}

const LABELS: Record<string, string> = { name: 'Shop name', phone: 'bKash/Nagad number', email: 'Support email', telegram: 'Telegram link',
  copyright: 'Copyright line', feeHub: 'Bagerhat delivery (৳)', feeDhaka: 'Dhaka delivery (৳)', feeOther: 'Other areas delivery (৳)', categories: 'Categories (separate with commas)' };

function Settings() {
  const [v, setV] = useState<any>(cfg);
  const slide = (i: number, data: object) => setV((old: any) => ({ ...old, slides: old.slides.map((x: any, j: number) => j === i ? { ...x, ...data } : x) }));
  return (
    <div className={card + ' space-y-3'}>
      <p className="font-bold">Logo</p>
      <Picture value={v.logo} onChange={logo => setV((o: any) => ({ ...o, logo }))} />
      {Object.entries(LABELS).map(([k, label]) => (
        <label key={k} className="block text-sm">{label}<input className={field} value={v[k]} onChange={e => setV({ ...v, [k]: e.target.value })} /></label>
      ))}
      {[['color', 'Main color'], ['darkColor', 'Dark color'], ['bgColor', 'Page background color']].map(([k, label]) => (
        <div key={k} className="flex items-center gap-3 text-sm">
          <input type="color" value={v[k] || '#0284c7'} onChange={e => setV({ ...v, [k]: e.target.value })} />{label}
          {v[k] && <button type="button" className="text-red-600" onClick={() => setV({ ...v, [k]: '' })}>Reset</button>}
        </div>
      ))}
      <p className="font-bold">Background picture</p>
      <Picture value={v.bgImage} onChange={bgImage => setV((o: any) => ({ ...o, bgImage }))} />
      <p className="font-bold">Change any text on the website</p>
      {v.texts.map((t: any, i: number) => (
        <div key={i} className="space-y-1 border-t pt-2">
          {['from', 'to'].map(k => (
            <textarea key={k} className={field} placeholder={k === 'from' ? 'Current text (copy it exactly)' : 'New text'} value={t[k]}
              onChange={e => setV({ ...v, texts: v.texts.map((x: any, j: number) => j === i ? { ...x, [k]: e.target.value } : x) })} />
          ))}
          <button type="button" className="text-xs text-red-600" onClick={() => setV({ ...v, texts: v.texts.filter((_: any, j: number) => j !== i) })}>Remove</button>
        </div>
      ))}
      <button type="button" className={btn + 'border'} onClick={() => setV({ ...v, texts: [...v.texts, { from: '', to: '' }] })}>Change another text</button>
      {v.slides.map((x: any, i: number) => (
        <div key={i} className="space-y-1 border-t pt-2">
          <p className="font-bold text-sm">Slide {i + 1}</p>
          <input className={field} placeholder="Title (empty hides the slide)" value={x.title} onChange={e => slide(i, { title: e.target.value })} />
          <textarea className={field} value={x.text} onChange={e => slide(i, { text: e.target.value })} />
          <label className="flex items-center gap-3 text-sm"><input type="color" value={x.color || '#0284c7'} onChange={e => slide(i, { color: e.target.value })} />Slide color</label>
          <Picture value={x.image} onChange={image => slide(i, { image })} />
        </div>
      ))}
      <button type="button" className={btn + 'border'} onClick={() => setV({ ...v, slides: [...v.slides, { title: 'New slide', text: '', image: '' }] })}>Add slide</button>
      <button type="button" className={btn + 'bg-[#0284C7] text-white w-full'}
        onClick={() => setDoc(doc(db, 'settings', 'site'), v).then(() => { Object.assign(cfg, v); alert('Saved. Refresh the shop to see it.'); }, fail)}>Save settings</button>
    </div>
  );
}

function PasswordLogin() {
  const login = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('user')).trim().toLowerCase();
    signInWithEmailAndPassword(auth, name === 'admin' ? ADMIN : name, String(f.get('pass')))
      .catch(err => alert('Login failed: ' + err.code));
  };
  return (
    <form onSubmit={login} className="space-y-2">
      <input name="user" required placeholder="Username" autoComplete="username" className={field} />
      <input name="pass" required type="password" placeholder="Password" autoComplete="current-password" className={field} />
      <button className={btn + 'bg-[#063a8c] text-white w-full'}>Log in</button>
      <button type="button" className="text-xs text-sky-700"
        onClick={() => sendPasswordResetEmail(auth, ADMIN).then(() => alert('Password reset email sent to the admin email.'), e => alert(e.message))}>Forgot password?</button>
    </form>
  );
}

const DEAD = ['Cancelled', 'Returned', 'Refunded'];
const money = (n: number) => '৳' + n.toLocaleString();
const total = (list: any[]) => money(list.reduce((t, o) => t + (o.totalAmount || 0), 0));

const csv = (orders: any[]) => {
  const cell = (v: any) => '"' + String(v ?? '').replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
  const rows = [['Order', 'Date', 'Name', 'Phone', 'City', 'Total', 'Payment', 'TrxID', 'Status'],
    ...orders.map(o => [o.id, new Date(o.createdAt).toLocaleDateString('en-GB'), o.customerName, o.customerPhone, o.city, o.totalAmount, o.paymentStatus, o.trxId, o.orderStatus])];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  a.download = 'orders.csv';
  a.click();
};

const invoice = (o: any) => {
  const w = window.open('', '_blank');
  if (!w) return alert('Allow pop-ups to open the invoice.');
  const esc = (v: any) => String(v ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
  w.document.write(`<meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:20px">
    <h2>${esc(cfg.name)}</h2><p>${esc(cfg.phone)} · ${esc(cfg.email)}</p><hr><p><b>Invoice ${esc(o.id)}</b><br>${new Date(o.createdAt).toLocaleString('en-GB')}</p>
    <p>${esc(o.customerName)}<br>${esc(o.customerPhone)}<br>${esc(o.address)}, ${esc(o.city)}</p>
    <table width="100%">${(o.items || []).map((i: any) => `<tr><td>${esc(i.quantity)} × ${esc(i.product.title)}</td><td align="right">৳${esc(i.quantity * i.product.price)}</td></tr>`).join('')}</table>
    <hr><h3 align="right">Total ৳${esc(o.totalAmount)}</h3><p>${esc(o.paymentMethod)}: ${esc(o.paymentStatus)}</p><button onclick="print()">Print / Save PDF</button>`);
  w.document.close();
};

function Dashboard({ orders, products }: { orders: any[]; products: any[] }) {
  const good = orders.filter(o => !DEAD.includes(o.orderStatus));
  const day = new Date().setHours(0, 0, 0, 0);
  const since = (days: number) => total(good.filter(o => o.createdAt >= day - (days - 1) * 864e5));
  const sold: Record<string, number> = {};
  good.forEach(o => o.items?.forEach((i: any) => { sold[i.product.title] = (sold[i.product.title] || 0) + i.quantity; }));
  const list = (title: string, rows: string[]) => (
    <div className={card + ' text-sm space-y-1'}><p className="font-bold">{title}</p>{rows.length ? rows.map((r, i) => <p key={i}>{r}</p>) : <p className="text-slate-500">Nothing yet.</p>}</div>
  );
  const week = [6, 5, 4, 3, 2, 1, 0].map(n => {
    const from = day - n * 864e5;
    return { label: new Date(from).toLocaleDateString('en-GB', { weekday: 'short' }), sum: good.filter(o => o.createdAt >= from && o.createdAt < from + 864e5).reduce((s, o) => s + (o.totalAmount || 0), 0) };
  });
  const max = Math.max(1, ...week.map(w => w.sum));
  const cities: Record<string, number> = {}, buyers: Record<string, number> = {};
  good.forEach(o => { cities[o.city] = (cities[o.city] || 0) + 1; buyers[o.customerPhone] = (buyers[o.customerPhone] || 0) + 1; });
  const counts = Object.values(buyers);
  return (
    <div className="grid md:grid-cols-2 gap-3">
      <div className={card + ' md:col-span-2'}>
        <p className="font-bold text-sm">Sales, last 7 days</p>
        <div className="flex items-end gap-2 h-32">
          {week.map((w, i) => <div key={i} className="flex-1 flex flex-col items-center justify-end h-full text-xs">
            <div className="w-full bg-[#0284C7] rounded-t" style={{ height: `${(w.sum / max) * 80}%` }} title={money(w.sum)} />{w.label}
          </div>)}
        </div>
      </div>
      {list('Sales', [`Today: ${since(1)}`, `Last 7 days: ${since(7)}`, `Last 30 days: ${since(30)}`, `All time: ${total(good)}`])}
      {list('Customers', [`New (1 order): ${counts.filter(n => n === 1).length}`, `Returning: ${counts.filter(n => n > 1).length}`, `Average order: ${money(Math.round(good.reduce((s, o) => s + (o.totalAmount || 0), 0) / (good.length || 1)))}`])}
      {list('Orders by city', Object.entries(cities).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c}: ${n}`))}
      {list('Slowest products', [...products].sort((a, b) => (sold[a.title] || 0) - (sold[b.title] || 0)).slice(0, 5).map(p => `${p.title}: ${sold[p.title] || 0} sold`))}
      {list('Orders by status', STATUSES.map(s => `${s}: ${orders.filter(o => o.orderStatus === s).length}`))}
      {list('Best sellers', Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${k}: ${n} sold`))}
      {list('Low stock (5 or less)', products.filter(p => p.stock <= 5).map(p => `${p.title}: ${p.stock}`))}
    </div>
  );
}

function Customers({ orders }: { orders: any[] }) {
  const by: Record<string, any[]> = {};
  orders.forEach(o => (by[o.customerPhone] ||= []).push(o));
  return <>{Object.entries(by).map(([phone, list]) => (
    <div key={phone} className={card + ' text-sm'}>
      <p className="font-bold">{list[0].customerName}</p>
      <a className="text-sky-700 underline" href={'tel:' + phone}>{phone}</a>
      <p>{list.length} orders, {total(list.filter(o => !DEAD.includes(o.orderStatus)))}</p>
    </div>
  ))}</>;
}

function Admin() {
  const [status, setStatus] = useState('');
  const [find, setFind] = useState('');
  const [edit, setEdit] = useState<any>(null);
  const [pic, setPic] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState('Dashboard');
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const ok = user?.email === ADMIN && user.emailVerified;

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    const n = orders.filter(o => o.orderStatus === STATUSES[0]).length;
    document.title = (n ? `(${n}) ` : '') + 'Veltrix Super Admin';
    if (n) navigator.vibrate?.(200);
  }, [orders]);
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
        <img src={cfg.logo || logo} alt="Veltrix Shop BD" />
        <h1 className="text-xl font-bold">Super admin</h1>
        {user && user.email !== ADMIN && <p className="text-sm text-red-600">{user.email} is not the admin account.</p>}
        {user && user.email === ADMIN && <div className="space-y-2 text-sm">
          <p className="text-red-600">Password is correct, but {ADMIN} is not verified yet.</p>
          <button className={btn + 'border w-full'} onClick={() => sendEmailVerification(user).then(() => alert('Link sent. Check Inbox and Spam.'), e => alert(e.code))}>Send verification link</button>
          <button className={btn + 'border w-full'} onClick={() => user.reload().then(() => user.getIdToken(true)).then(() => location.reload(), e => alert(e.code))}>I clicked the link</button>
        </div>}
        {!user && <PasswordLogin />}
        <button className={btn + 'bg-[#0284C7] text-white w-full'}
          onClick={() => user ? signOut(auth) : signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message))}>
          {user ? 'Sign out' : 'Sign in with Google'}
        </button>
      </div>
    </div>
  );

  const live = orders.filter(o => !DEAD.includes(o.orderStatus));
  const sum = (list: any[]) => '৳' + list.reduce((t, o) => t + (o.totalAmount || 0), 0).toLocaleString();
  const shown = orders.filter(o => !status || o.orderStatus === status).filter(o => [o.id, o.customerName, o.customerPhone, o.trxId].join(' ').toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt);
  const set = (o: any, data: object) => updateDoc(doc(db, 'orders', o.key), data).catch(fail);

  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!pic) return alert('Choose a picture first.');
    const data = { ...f, image: pic, price: +f.price, originalPrice: +(f.originalPrice || f.price), stock: +(f.stock || 99) };
    (edit ? updateDoc(doc(db, 'products', edit.key), data) : addDoc(collection(db, 'products'), {
      ...data, rating: 5, reviewsCount: 0, soldCount: 0,
      sellerId: 's1', sellerName: cfg.name, isNewArrival: true, isTrending: true, createdAt: Date.now(),
    })).then(() => { form.reset(); setEdit(null); setPic(''); }, fail);
  };
  const demo = () => Promise.all(INITIAL_PRODUCTS.map(p => setDoc(doc(db, 'products', p.id), p))).catch(fail);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 max-w-5xl mx-auto space-y-4">
      <header className="flex justify-between items-center gap-2">
        <img src={cfg.logo || logo} alt="Veltrix Shop BD" className="h-12" />
        <button className={btn + 'border'} onClick={() => signOut(auth)}>Sign out</button>
      </header>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[['Order value', sum(live)], ['Delivered sales', sum(orders.filter(o => o.orderStatus === 'Delivered'))],
          ['Waiting orders', orders.filter(o => o.orderStatus === STATUSES[0]).length], ['Products', products.length]].map(([k, v]) => (
          <div key={k} className={card}><p className="text-xs text-slate-500">{k}</p><p className="text-xl font-bold">{v}</p></div>
        ))}
      </div>
      <nav className="flex gap-2 overflow-x-auto">
        {['Dashboard', 'Orders', 'Customers', 'Products', 'Settings'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={btn + (tab === t ? 'bg-[#063a8c] text-white' : 'bg-white border')}>{t}</button>
        ))}
      </nav>
      {tab === 'Dashboard' ? <Dashboard orders={orders} products={products} /> : tab === 'Customers' ? <Customers orders={orders} /> : tab === 'Settings' ? <Settings /> : tab === 'Orders' ? <>
        <input className={field} placeholder="Search by order ID, name, phone or TrxID" value={q} onChange={e => setQ(e.target.value)} />
        <select className={field} value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All statuses</option>{STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button className={btn + 'border bg-white'} onClick={() => csv(shown)}>Download CSV (Excel)</button>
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
            <textarea className={field} placeholder="Private note (saves when you tap outside)" defaultValue={o.note} onBlur={e => e.target.value !== (o.note || '') && set(o, { note: e.target.value })} />
            <button className={btn + 'text-red-600'} onClick={() => confirm('Delete order ' + o.id + ' forever?') && deleteDoc(doc(db, 'orders', o.key)).catch(fail)}>Delete</button>
            <button className={btn + 'border mr-2'} onClick={() => invoice(o)}>Invoice</button>
            {o.paymentStatus !== 'Paid' && (
              <button className={btn + 'bg-emerald-600 text-white'}
                onClick={() => confirm('Did you see this money in your bKash/Nagad account?') && set(o, { paymentStatus: 'Paid' })}>Mark paid</button>
            )}
          </div>
        ))}
      </> : <>
        {!products.length && <button className={btn + 'border w-full'} onClick={demo}>Load demo products so I can edit them</button>}
        <form key={edit?.key || 'new'} onSubmit={add} className={card + ' space-y-2'}>
          <p className="font-bold">{edit ? 'Edit product' : 'Add product'}</p>
          <input name="title" required placeholder="Product name" defaultValue={edit?.title} className={field} />
          <input name="price" required type="number" min="1" placeholder="Price (৳)" defaultValue={edit?.price} className={field} />
          <input name="originalPrice" type="number" placeholder="Old price (optional)" defaultValue={edit?.originalPrice} className={field} />
          <input name="stock" type="number" placeholder="Stock" defaultValue={edit?.stock} className={field} />
          <select name="category" defaultValue={edit?.category} className={field}>{cfg.categories.split(',').map(c => <option key={c}>{c.trim()}</option>)}</select>
          <Picture value={pic} onChange={setPic} />
          <textarea name="description" required placeholder="Description" defaultValue={edit?.description} className={field} />
          <button className={btn + 'bg-[#0284C7] text-white'}>{edit ? 'Save changes' : 'Add product'}</button>
          {edit && <button type="button" className={btn} onClick={() => { setEdit(null); setPic(''); }}>Cancel</button>}
        </form>
        <input className={field} placeholder="Search products" value={find} onChange={e => setFind(e.target.value)} />
        {products.filter(p => p.title?.toLowerCase().includes(find.toLowerCase())).map(p => (
          <div key={p.key} className={card + ' flex justify-between items-center gap-2 text-sm'}>
            <span>{p.title}, ৳{p.price}</span>
            <button className={btn + 'ml-auto'} onClick={() => { setEdit(p); setPic(p.image || ''); scrollTo(0, 0); }}>Edit</button>
            <button className={btn} onClick={() => { const { key, id, ...copy } = p; addDoc(collection(db, 'products'), { ...copy, title: p.title + ' (copy)', createdAt: Date.now() }).catch(fail); }}>Copy</button>
            <button className={btn + 'text-red-600'} onClick={() => confirm('Delete ' + p.title + '?') && deleteDoc(doc(db, 'products', p.key)).catch(fail)}>Delete</button>
          </div>
        ))}
      </>}
    </div>
  );
}

loadConfig().then(() => createRoot(document.getElementById('root')!).render(<Admin />));
