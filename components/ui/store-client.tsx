'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpRight, Check, Eye, Minus, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { formatMoney } from '@/lib/format';

type Product = { id: string; slug: string; name: string; summary: string; description: string; category: string; rarity: string; priceMinor: number; compareAtMinor: number | null; currency: string; imageUrl: string | null; featured: boolean };
const categories = ['ALL', 'RANK', 'KEY', 'CRATE', 'COSMETIC', 'CAPE', 'PET', 'BUNDLE', 'SPECIAL'];

export function StoreClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<Product | null>(null);
  const [notice, setNotice] = useState('');
  const [coupon, setCoupon] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams(); if (category !== 'ALL') params.set('category', category); if (query.trim()) params.set('q', query.trim());
        const response = await fetch(`/api/store/products?${params.toString()}`, { cache: 'no-store' });
        const data = await response.json();
        if (alive && response.ok) setProducts(data.products || []);
        else if (alive) setNotice(data.error || 'Unable to load the store.');
      } catch { if (alive) setNotice('Unable to reach the store API.'); }
      finally { if (alive) setLoading(false); }
    };
    const timer = window.setTimeout(run, 180);
    return () => { alive = false; window.clearTimeout(timer); };
  }, [category, query]);

  const cartItems = useMemo(() => Object.entries(cart).map(([id, quantity]) => ({ product: products.find((p) => p.id === id), quantity })).filter((x): x is { product: Product; quantity: number } => Boolean(x.product)), [cart, products]);
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.priceMinor * item.quantity, 0);
  const setQty = (id: string, next: number) => setCart((old) => { const copy = { ...old }; if (next <= 0) delete copy[id]; else copy[id] = Math.min(10, next); return copy; });

  async function checkout() {
    setCheckoutError(''); setCheckoutLoading(true);
    try {
      const response = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity })), ...(coupon.trim() ? { couponCode: coupon.trim() } : {}) }) });
      const data = await response.json();
      if (response.status === 401) { router.push('/login'); return; }
      if (!response.ok) throw new Error(data.error || 'Checkout failed.');
      if (data.paymentUrl) window.location.href = data.paymentUrl;
    } catch (error) { setCheckoutError(error instanceof Error ? error.message : 'Checkout failed.'); }
    finally { setCheckoutLoading(false); }
  }

  return <div className="store-layout">
    <aside className="panel store-filter"><h3 className="filter-heading">CATEGORIES</h3><div className="filter-list">{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item === 'ALL' ? 'All products' : item[0] + item.slice(1).toLowerCase()}<span>{item === 'ALL' ? products.length : ''}</span></button>)}</div><div style={{height:1,background:'rgba(255,255,255,.07)',margin:'18px 0'}}/><span className="eyebrow" style={{fontSize:8}}>SECURE CHECKOUT</span><p className="muted" style={{fontSize:10,lineHeight:1.8}}>Prices and ownership are validated by KOMA’s backend at checkout. A browser-side cart never grants items.</p></aside>
    <div>
      <div className="page-toolbar"><div className="search-field"><Search size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the KOMA store..." /></div><span className="muted" style={{fontSize:9,letterSpacing:'.12em'}}>{products.length} ITEMS</span></div>
      {notice && <p className="form-error">{notice}</p>}
      {loading ? <div className="product-grid">{Array.from({length:6}).map((_,i)=><div className="product-card" key={i}><div className="product-art"/><div className="product-info"><div className="skeleton-line"/><div className="skeleton-line short"/></div></div>)}</div> : products.length ? <div className="product-grid">{products.map((product) => <article key={product.id} className="product-card"><div className="product-art"><span className="product-rarity">{product.rarity}</span>{product.imageUrl ? <img src={product.imageUrl} alt={product.name}/> : <span className="product-art-symbol">K</span>}</div><div className="product-info"><span className="eyebrow" style={{fontSize:7}}>{product.category}</span><h3>{product.name}</h3><p>{product.summary}</p><div className="product-meta"><strong className="product-price">{formatMoney(product.priceMinor, product.currency)}</strong><div style={{display:'flex',gap:6}}><button className="product-buy" onClick={() => setSelected(product)} aria-label={`Preview ${product.name}`}><Eye size={13}/></button><button className="product-buy" onClick={() => { setQty(product.id, (cart[product.id] || 0) + 1); setNotice(`${product.name} added to cart.`); }}><Plus size={13}/> ADD</button></div></div></div></article>)}</div> : <div className="panel empty-state"><ShoppingBag size={28}/><h3>The KOMA store is being prepared.</h3><p>No published products are available yet. The team can publish products from the admin dashboard; no sample prices or fake items are shown here.</p></div>}
      {cartItems.length > 0 && <section className="panel panel-pad" style={{marginTop:20}}><div className="section-topline" style={{marginBottom:18}}><div><span className="eyebrow"><i/>YOUR SELECTION</span><h2 style={{fontSize:28,margin:'10px 0 0'}}>THE CART.</h2></div><button className="button button-ghost button-small" onClick={() => setCart({})}>CLEAR CART</button></div>{cartItems.map(({product, quantity})=><div className="ticket-row" key={product.id}><div><strong>{product.name}</strong><span>{formatMoney(product.priceMinor, product.currency)} each</span></div><div style={{display:'flex',alignItems:'center',gap:10}}><button className="nav-icon-btn" onClick={() => setQty(product.id, quantity-1)} aria-label="Decrease quantity"><Minus size={14}/></button><b>{quantity}</b><button className="nav-icon-btn" onClick={() => setQty(product.id, quantity+1)} aria-label="Increase quantity"><Plus size={14}/></button><strong style={{minWidth:75,textAlign:'right'}}>{formatMoney(product.priceMinor*quantity,product.currency)}</strong></div></div>)}<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:17}}><div className="form-field" style={{minWidth:190}}><label>DISCOUNT CODE</label><input value={coupon} onChange={(e)=>setCoupon(e.target.value)} placeholder="Enter code (optional)"/></div><div style={{textAlign:'right'}}><span className="muted" style={{fontSize:9,display:'block'}}>SUBTOTAL · BEFORE DISCOUNT</span><strong style={{fontSize:22}}>{formatMoney(subtotal, cartItems[0]?.product.currency || 'USD')}</strong></div></div>{checkoutError && <p className="form-error">{checkoutError}</p>}<button className="button button-primary" style={{marginTop:16,width:'100%'}} disabled={checkoutLoading} onClick={checkout}>{checkoutLoading?'VALIDATING CART...':'CONTINUE TO SECURE CHECKOUT'} <ArrowUpRight size={15}/></button><p className="muted" style={{fontSize:9,margin:'10px 0 0'}}>No charge is made until a configured payment provider confirms the transaction.</p></section>}
    </div>
    {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><div className="product-modal panel" role="dialog" aria-modal="true" onClick={(e)=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelected(null)} aria-label="Close"><X size={18}/></button><div className="product-art" style={{height:230,borderRadius:12}}>{selected.imageUrl?<img src={selected.imageUrl} alt={selected.name}/>:<span className="product-art-symbol">K</span>}</div><span className="eyebrow" style={{marginTop:19}}><i/>{selected.rarity} / {selected.category}</span><h2 style={{fontSize:25,margin:'9px 0'}}>{selected.name}</h2><p className="muted" style={{fontSize:11,lineHeight:1.9}}>{selected.description}</p><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:18}}><strong style={{fontSize:21}}>{formatMoney(selected.priceMinor,selected.currency)}</strong><button className="button button-primary button-small" onClick={()=>{setQty(selected.id,(cart[selected.id]||0)+1);setSelected(null);}}>ADD TO CART <Plus size={14}/></button></div></div></div>}
  </div>;
}
