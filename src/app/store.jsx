'use client';

import { useState } from 'react';
import Link from 'next/link';

const money = (n) => '৳' + Number(n || 0).toLocaleString('bn-BD');

export default function Store({ products = [] }) {
  const [notice, setNotice] = useState('');
  function add(product) {
    try {
      const cart = JSON.parse(localStorage.getItem('utpotti_cart') || '[]');
      const found = cart.find((x) => x.productId === product.id);
      const next = found
        ? cart.map((x) => x.productId === product.id ? { ...x, quantity: x.quantity + 1 } : x)
        : [...cart, { productId: product.id, name: product.name, priceBdt: product.priceBdt, quantity: 1, weightGrams: 1000 }];
      localStorage.setItem('utpotti_cart', JSON.stringify(next));
      setNotice(product.name + ' ব্যাগে যোগ হয়েছে।');
    } catch {
      setNotice('পণ্য যোগ করা যায়নি। আবার চেষ্টা করুন।');
    }
  }

  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/">উৎপত্তি<span>বাংলার মাটির মিষ্টি স্বাদ</span></Link>
        <nav><Link href="/track-order">অর্ডার ট্র্যাক</Link><Link className="nav-cart" href="/cart">ব্যাগ দেখুন</Link></nav>
      </header>
      <section className="hero">
        <p className="eyebrow">বাংলার ঐতিহ্য · খাঁটি স্বাদের আয়োজন</p>
        <h1>মাটির ঘ্রাণে,<br/><em>গুড়ের মিষ্টি গল্প।</em></h1>
        <p>পরিচিত স্বাদ, যত্নে বাছাই করা গুড়। আপনার পছন্দের গুড় পৌঁছে যাবে ঘরে।</p>
        <a className="primary-btn" href="#products">পণ্য বেছে নিন</a>
      </section>
      <section className="offer-strip"><strong>বিশেষ অফার</strong><span>যেকোনো ৪ ধরনের গুড় ১ কেজি করে নিলেই সরাসরি ৳২০০ ছাড়।</span></section>
      <section id="products" className="products-section">
        <div className="section-heading"><div><p className="eyebrow">আমাদের সংগ্রহ</p><h2>পছন্দের গুড় বেছে নিন</h2></div><span>প্রতি কেজি ৳৪৫০</span></div>
        {notice && <p className="notice" role="status">{notice}</p>}
        <div className="product-grid">
          {products.map((p, i) => (
            <article className="product-card" key={p.id}>
              <div className="product-art"><img src={p.imageUrl || ("/products/" + p.slug + ".svg")} alt={p.name} loading="lazy" /></div>
              <div className="product-info"><h3>{p.name}</h3><p>{p.description}</p><div className="product-bottom"><strong>{money(p.priceBdt)} <small>/ কেজি</small></strong><button onClick={() => add(p)} disabled={!p.active || p.stock <= 0}>{p.stock > 0 ? 'ব্যাগে যোগ করুন' : 'স্টক আসছে'}</button></div></div>
            </article>
          ))}
        </div>
        {!products.length && <p>এই মুহূর্তে কোনো পণ্য পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>}
      </section>
      <footer className="site-footer"><b>উৎপত্তি</b><span>বাংলার মাটির মিষ্টি স্বাদ</span><Link href="/track-order">অর্ডার ট্র্যাক করুন</Link><Link href="/affiliate">অ্যাফিলিয়েট প্রোগ্রাম</Link></footer>
    </main>
  );
}
