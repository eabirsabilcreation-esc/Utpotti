'use client';
import { useEffect, useState } from 'react';
const money = (n) => '৳' + Number(n || 0).toLocaleString('bn-BD');

export default function AdminPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [delivery, setDelivery] = useState({ insideRajshahi: 100, outsideRajshahi: 150 });
  const [saved, setSaved] = useState('');

  async function load() {
    const response = await fetch('/api/admin/overview', { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      setData(result);
      if (result.deliverySettings) setDelivery(result.deliverySettings);
    } else if (response.status !== 401) {
      setError('ড্যাশবোর্ডের তথ্য লোড করা যায়নি।');
    }
  }

  useEffect(() => { load(); }, []);

  async function login(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'লগইন করা যায়নি।');
      setPassword('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function update(path, body) {
    setError('');
    const response = await fetch(path, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) setError(result.error || 'আপডেট করা যায়নি।');
    else await load();
  }

  async function saveDelivery(event) {
    event.preventDefault();
    setError('');
    setSaved('');
    const response = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        insideRajshahi: Number(delivery.insideRajshahi),
        outsideRajshahi: Number(delivery.outsideRajshahi),
      }),
    });
    const result = await response.json();
    if (!response.ok) setError(result.error || 'ডেলিভারি চার্জ সংরক্ষণ করা যায়নি।');
    else {
      setSaved('ডেলিভারি চার্জ সংরক্ষণ হয়েছে।');
      await load();
    }
  }

  if (!data) return (
    <main className="wrap">
      <h1>অ্যাডমিন ড্যাশবোর্ড</h1>
      <form className="admin-card" onSubmit={login}>
        <h2>অ্যাডমিন লগইন</h2>
        <label>ইমেইল<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>পাসওয়ার্ড<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'যাচাই হচ্ছে…' : 'লগইন'}</button>
      </form>
    </main>
  );

  return (
    <main className="wrap">
      <h1>উৎপত্তি · অ্যাডমিন ড্যাশবোর্ড</h1>\n      <p><a href="/admin/team">Admin Team</a> · <a href="/admin/affiliates">Affiliate Management</a></p>
      <p>পণ্য, অর্ডার ও ডেলিভারি ব্যবস্থাপনা</p>
      {error && <p role="alert">{error}</p>}
      <section className="admin-card" style={{ maxWidth: 'none' }}>
        <h2>ডেলিভারি চার্জ</h2>
        <form onSubmit={saveDelivery} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
          <label>রাজশাহী জেলার মধ্যে (৳)<input type="number" min="0" max="5000" value={delivery.insideRajshahi} onChange={(e) => setDelivery({ ...delivery, insideRajshahi: e.target.value })} required /></label>
          <label>রাজশাহীর বাইরে (৳)<input type="number" min="0" max="5000" value={delivery.outsideRajshahi} onChange={(e) => setDelivery({ ...delivery, outsideRajshahi: e.target.value })} required /></label>
          <button type="submit">চার্জ সংরক্ষণ</button>
        </form>
        {saved && <p role="status">{saved}</p>}
      </section>

      <h2>পণ্য</h2>
      <div className="product-grid">
        {data.products.map((product) => (
          <article className="admin-card" key={product.id}>
            <h3>{product.name}</h3>
            <p>{money(product.priceBdt)} / কেজি</p>
            <label>স্টক<input type="number" min="0" defaultValue={product.stock} id={'s-' + product.id} /></label>
            <label>মূল্য<input type="number" min="1" defaultValue={product.priceBdt} id={'p-' + product.id} /></label>
            <button onClick={() => update('/api/admin/products/' + product.id, {
              stock: Number(document.getElementById('s-' + product.id).value),
              priceBdt: Number(document.getElementById('p-' + product.id).value),
            })}>সংরক্ষণ</button>
          </article>
        ))}
      </div>

      <h2>সাম্প্রতিক অর্ডার</h2>
      <div style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead><tr><th>অর্ডার</th><th>গ্রাহক</th><th>মোট</th><th>অবস্থা</th><th>পেমেন্ট</th><th>আপডেট</th></tr></thead>
          <tbody>
            {data.orders.map((order) => (
              <tr key={order.id}>
                <td>{order.orderNo}</td><td>{order.customerName}<br />{order.phone}</td><td>{money(order.totalBdt)}</td><td>{order.status}</td>
                <td><select defaultValue={order.status} onChange={(e) => update('/api/admin/orders/' + order.id, { status: e.target.value })}>
                  <option value="PENDING">PENDING</option><option value="CONFIRMED">CONFIRMED</option><option value="PROCESSING">PROCESSING</option><option value="SHIPPED">SHIPPED</option><option value="DELIVERED">DELIVERED</option><option value="CANCELLED">CANCELLED</option>
                </select><select defaultValue={order.paymentStatus} onChange={(e) => update('/api/admin/orders/' + order.id, { paymentStatus: e.target.value })}><option value="UNPAID">UNPAID</option><option value="PENDING">PENDING</option><option value="PAID">PAID</option><option value="FAILED">FAILED</option><option value="REFUNDED">REFUNDED</option></select></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
