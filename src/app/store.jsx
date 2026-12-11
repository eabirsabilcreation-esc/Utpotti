'use client';

import { useState } from 'react';
import Link from 'next/link';

const money = (n) => '৳' + Number(n || 0).toLocaleString('bn-BD');
const photos = [
  'https://stx-v3-static-assets.storex.dev/trustybazar/images/products/0cbbb3923aef48daad3b/1747063618036_WhatsApp-Image-2025-01-12-at-22.webp',
  'https://www.abirfoodsbd.com/uploaded_files/product/b-71202616234373_wUy8X5sQiQHKk0iGaTxpY339EA1mg6M2OmPFBCGW.png',
  'https://cdn.othoba.com/images/thumbs/1521321_pure-khejur-er-patali-gur-25-kg.jpeg',
  'https://img.drz.lazcdn.com/static/bd/p/89b877ddc44177a486d136f3f3cc07c0.jpg_720x720q80.jpg',
  'https://i.chaldn.com/_mpimage/khejurer-gur-patali-premium-1-kg?q=best&src=https%3A%2F%2Feggyolk.chaldal.com%2Fapi%2FPicture%2FRaw%3FpictureId%3D126178&v=1',
  'https://bijoye.com/storage/patali-gur-800x800.jpeg'
];

export default function Store({ products = [] }) {
  const [notice, setNotice] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  function add(product) {
    try {
      const cart = JSON.parse(localStorage.getItem('utpotti_cart') || '[]');
      const found = cart.find((x) => x.productId === product.id);
      const next = found
        ? cart.map((x) => x.productId === product.id ? { ...x, quantity: x.quantity + 1 } : x)
        : [...cart, { productId: product.id, name: product.name, priceBdt: product.priceBdt, quantity: 1, weightGrams: 1000 }];
      localStorage.setItem('utpotti_cart', JSON.stringify(next));
      setCartCount(next.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
      setNotice(product.name + ' কার্টে যোগ হয়েছে।');
    } catch {
      setNotice('পণ্য যোগ করা যায়নি। আবার চেষ্টা করুন।');
    }
  }

  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="উৎপত্তি হোম">
          <span className="brand-mark">উ</span><span className="brand-copy">উৎপত্তি<span>বাংলার মাটির মিষ্টি স্বাদ</span></span>
        </Link>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="মেনু খুলুন">☰</button>
        <nav className={menuOpen ? 'nav-open' : ''}>
          <a href="#story" onClick={() => setMenuOpen(false)}>আমাদের গল্প</a>
          <a href="#why-us" onClick={() => setMenuOpen(false)}>কেন সেরা</a>
          <a href="#products" onClick={() => setMenuOpen(false)}>গুড়ের সংগ্রহ</a>
          <a href="#promise" onClick={() => setMenuOpen(false)}>আমাদের প্রতিশ্রুতি</a>
        </nav>
        <div className="header-actions">
          <Link className="cart-link" href="/cart" aria-label="কার্ট">♧<span>{cartCount || '০'}</span></Link>
          <Link className="primary-btn header-order" href="/checkout">অর্ডার করুন <b>→</b></Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><i/> শীতের ঐতিহ্য, যত্নে বাছাই করা স্বাদ</span>
          <h1>প্রকৃতির মিষ্টি,<br/><em>বাংলার ঐতিহ্যে।</em></h1>
          <p>খেজুরের গুড়ের চেনা ঘ্রাণ আর শীতের সকালের মায়া—আপনার পরিবারের টেবিলে পৌঁছে দিতে আমাদের এই আয়োজন।</p>
          <div className="hero-actions"><a className="primary-btn" href="#products">গুড় বেছে নিন <b>→</b></a><a className="text-link" href="#story">আমাদের গল্প জানুন ↗</a></div>
          <div className="hero-note"><span className="note-icon">✦</span><span><b>বাংলার স্বাদের ঠিকানা</b><small>ঐতিহ্যকে সঙ্গে নিয়ে প্রতিটি আয়োজন</small></span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo"><img src="https://stx-v3-static-assets.storex.dev/trustybazar/images/products/0cbbb3923aef48daad3b/1747063618036_WhatsApp-Image-2025-01-12-at-22.webp" alt="খেজুরের পাটালি গুড়ের বাস্তব ছবি"/></div>
          <div className="hero-stamp"><span>শীতের</span><b>খাঁটি</b><span>স্বাদ</span></div>
          <div className="floating-leaf leaf-one">✦</div><div className="floating-leaf leaf-two">✧</div>
          <div className="photo-caption">খেজুরের গুড় · বাংলার চিরচেনা স্বাদ</div>
        </div>
        <div className="hero-bottomline"><span>প্রকৃতি থেকে আপনার ঘরে</span><span>ঐতিহ্য • যত্ন • স্বাদ</span></div>
      </section>

      <section className="trust-bar"><div><b>✦</b><span>ঐতিহ্যবাহী গুড়ের আয়োজন</span></div><div><b>◈</b><span>যত্নে বাছাই করা সংগ্রহ</span></div><div><b>⌂</b><span>সারা বাংলাদেশে ডেলিভারি</span></div><div><b>♡</b><span>ক্যাশ অন ডেলিভারি</span></div></section>

      <section id="products" className="products-section section-pad">
        <div className="section-heading"><div><p className="eyebrow">মৌসুমি বিশেষ সংগ্রহ</p><h2>আমাদের খাঁটি গুড়ের সম্ভার</h2></div><p>পিঠা-পুলি, পায়েস কিংবা সকালের নাস্তায়—আপনার পছন্দের খাঁটি গুড় বেছে নিন।</p></div>
        <div className="product-grid">
          {products.map((p, i) => (
            <article className="product-card" key={p.id}>
              <div className="product-photo"><img src={photos[i % photos.length]} alt={p.name + ' - খেজুরের গুড়'} loading="lazy"/><span className="product-tag">{i === 0 ? 'জনপ্রিয় সংগ্রহ' : i === 1 ? 'ঐতিহ্যের স্বাদ' : 'বিশেষ সংগ্রহ'}</span></div>
              <div className="product-info"><div className="product-title-row"><h3>{p.name}</h3><span>১ কেজি</span></div><p>{p.description}</p><div className="product-bottom"><div><small>মূল্য</small><strong>{money(p.priceBdt)}</strong></div><button onClick={() => add(p)} disabled={!p.active}>＋ কার্টে যোগ করুন</button></div></div>
            </article>
          ))}
        </div>
        {notice && <p className="notice" role="status">{notice}</p>}
        {!products.length && <p className="empty-products">এই মুহূর্তে কোনো পণ্য পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>}
        <p className="image-note">পণ্যের ছবিগুলো নমুনা/ধারণামূলক। অর্ডারের আগে প্রকৃত পণ্যের ছবি ও বিবরণ যাচাই করুন।</p>
      </section>

      <section id="why-us" className="why-section section-pad">
        <div className="center-heading"><p className="eyebrow">কেন আমাদের বেছে নেবেন</p><h2>স্বাদের সঙ্গে যত্নের প্রতিশ্রুতি</h2><span className="gold-rule"/></div>
        <div className="benefit-grid">
          <article><span className="benefit-icon">♧</span><h3>ঐতিহ্যের স্বাদ</h3><p>বাংলার শীত, খেজুরের রস আর গুড়ের চিরচেনা স্বাদের প্রতি ভালোবাসা থেকেই আমাদের আয়োজন।</p></article>
          <article><span className="benefit-icon">✧</span><h3>যত্নে বাছাই</h3><p>প্রতিটি পণ্যের পরিচয় ও বিবরণ পরিষ্কারভাবে জানিয়ে আপনার পছন্দ সহজ করতে চাই।</p></article>
          <article><span className="benefit-icon">♧</span><h3>সুবিধাজনক ডেলিভারি</h3><p>অর্ডার থেকে ঘরে পৌঁছানো পর্যন্ত সহজ ও স্বচ্ছ কেনাকাটার অভিজ্ঞতা।</p></article>
        </div>
      </section>

      <section id="story" className="story-section">
        <div className="story-image"><img src="https://cdn.othoba.com/images/thumbs/1521321_pure-khejur-er-patali-gur-25-kg.jpeg" alt="খেজুরের পাটালি গুড়ের ঐতিহ্যবাহী পরিবেশন" loading="lazy"/><span>শীতের সকাল, মাটির ঘ্রাণ</span></div>
        <div className="story-copy"><p className="eyebrow">আমাদের গল্প ও ঐতিহ্য</p><h2>প্রতিটি হাঁড়ির পেছনে আছে মাটি আর মানুষের গল্প</h2><p>খেজুরের রস সংগ্রহ থেকে গুড় তৈরি—এই স্বাদের সঙ্গে মিশে আছে বাংলার গ্রাম, শীতের ভোর আর প্রজন্মের পর প্রজন্মের অভিজ্ঞতা। সেই পরিচিত ঐতিহ্যের স্বাদকে সহজে আপনার ঘরে পৌঁছে দেওয়াই আমাদের ইচ্ছে।</p><a className="text-link" href="#promise">আমাদের প্রতিশ্রুতি জানুন ↗</a></div>
      </section>

      <section id="promise" className="promise-section section-pad">
        <div className="center-heading"><p className="eyebrow">কেনাকাটায় নিশ্চিন্ত থাকুন</p><h2>শুরু থেকে শেষ—সবকিছু সহজ ও স্বচ্ছ</h2><span className="gold-rule"/></div>
        <div className="promise-grid"><article><b>০১</b><div><h3>পছন্দের পণ্য বাছাই</h3><p>পণ্যের নাম, বিবরণ ও মূল্য দেখে সহজেই অর্ডার দিন।</p></div></article><article><b>০২</b><div><h3>অর্ডার নিশ্চিতকরণ</h3><p>আপনার দেওয়া যোগাযোগের তথ্য অনুযায়ী অর্ডারের বিস্তারিত নিশ্চিত করা হবে।</p></div></article><article><b>০৩</b><div><h3>ঘরে পৌঁছে দেওয়া</h3><p>ডেলিভারি চার্জ অর্ডারের ঠিকানা অনুযায়ী হিসাব হবে।</p></div></article></div>
      </section>

      <section className="offer-banner"><div><p className="eyebrow">বিশেষ আয়োজন</p><h2>একসঙ্গে নিন, সাশ্রয় করুন</h2><p>যেকোনো ৪ ধরনের ১ কেজির গুড় নিলে সরাসরি ৳২০০ ছাড়।</p></div><a className="light-btn" href="#products">সংগ্রহ দেখুন <b>→</b></a></section>

      <section className="final-cta"><p className="eyebrow">বাংলার মিষ্টি ঐতিহ্য</p><h2>চেনা স্বাদ ফিরুক আপনার ঘরে</h2><p>আজই বেছে নিন আপনার পছন্দের গুড়।</p><Link className="primary-btn" href="/checkout">অর্ডার করুন <b>→</b></Link></section>

      <footer className="site-footer"><div className="footer-brand"><b>উৎপত্তি</b><span>বাংলার মাটির মিষ্টি স্বাদ</span><p>ঐতিহ্যের স্বাদ পৌঁছে যাক প্রতিটি ঘরে।</p></div><div><h4>দ্রুত লিংক</h4><a href="#story">আমাদের গল্প</a><a href="#products">গুড়ের সংগ্রহ</a><a href="#why-us">কেন সেরা</a></div><div><h4>সরাসরি অর্ডার ও যোগাযোগ</h4><Link href="/checkout">অর্ডার করুন</Link><Link href="/track-order">অর্ডার ট্র্যাক করুন</Link><Link href="/cart">কার্ট দেখুন</Link></div><div className="footer-bottom"><span>© {new Date().getFullYear()} উৎপত্তি। সর্বস্বত্ব সংরক্ষিত।</span><span>বাংলার ঐতিহ্য, যত্নে আপনার ঘরে</span></div></footer>
    </main>
  );
}
