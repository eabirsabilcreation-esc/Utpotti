'use client';
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
const money=n=>'৳'+Number(n||0).toLocaleString('bn-BD');
export default function CheckoutPage(){
 const router=useRouter(),[cart,setCart]=useState([]),[district,setDistrict]=useState('Rajshahi'),[otherDistrict,setOtherDistrict]=useState(''),[form,setForm]=useState({customerName:'',phone:'',email:'',address:'',notes:''}),[busy,setBusy]=useState(false),[error,setError]=useState(''),[deliveryRates,setDeliveryRates]=useState({insideRajshahi:100,outsideRajshahi:150});
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('utpotti_cart')||'[]'))}catch{setCart([])}},[]);
 useEffect(()=>{let active=true;fetch('/api/settings/delivery',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(active&&d&&Number.isSafeInteger(d.insideRajshahi)&&Number.isSafeInteger(d.outsideRajshahi))setDeliveryRates(d)}).catch(()=>{});return()=>{active=false}},[]);
 const subtotal=useMemo(()=>cart.reduce((s,x)=>s+Number(x.priceBdt||0)*Number(x.quantity||0),0),[cart]);
 const discount=new Set(cart.filter(x=>Number(x.quantity)>0).map(x=>x.productId)).size>=4?200:0;
 const area=district==='Rajshahi'?'Rajshahi':otherDistrict.trim();
 const normalizedArea=area.toLocaleLowerCase('bn-BD').replace(/[\\s-]+/g,'');const isRajshahi=district==='Rajshahi'||['rajshahi','rajshahidistrict','রাজশাহী','রাজশাহিজেলা'].includes(normalizedArea);const delivery=isRajshahi?deliveryRates.insideRajshahi:deliveryRates.outsideRajshahi;
 function change(e){setForm({...form,[e.target.name]:e.target.value})}
 async function submit(e){
  e.preventDefault();setError('');
  if(!cart.length)return setError('আপনার শপিং ব্যাগ খালি।');
  if(district!=='Rajshahi'&&!area)return setError('আপনার জেলা লিখুন।');
  setBusy(true);
  try{
   const affiliateCode=localStorage.getItem('utpotti_affiliate_code')||'';const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,area,affiliateCode,items:cart.map(x=>({productId:x.productId,quantity:Number(x.quantity)})),paymentMethod:'COD'})});
   const d=await r.json();if(!r.ok)throw Error(d.error||'অর্ডার সম্পন্ন করা যায়নি।');
   localStorage.removeItem('utpotti_cart');router.push('/order/'+encodeURIComponent(d.order.orderNo));
  }catch(e){setError(e.message||'অর্ডার সম্পন্ন করা যায়নি।')}finally{setBusy(false)}
 }
 return <main className="wrap"><p><Link href="/cart">← শপিং ব্যাগে ফিরে যান</Link></p><h1>অর্ডার সম্পন্ন করুন</h1><div className="checkout-grid"><form className="checkout-form" onSubmit={submit}>
 <label>আপনার নাম<input name="customerName" value={form.customerName} onChange={change} required minLength={2}/></label>
 <label>মোবাইল নম্বর<input name="phone" value={form.phone} onChange={change} required minLength={10}/></label>
 <label>ইমেইল (ঐচ্ছিক)<input type="email" name="email" value={form.email} onChange={change}/></label>
 <label>সম্পূর্ণ ঠিকানা<textarea name="address" value={form.address} onChange={change} required rows={3}/></label>
 <label>জেলা<select value={district} onChange={e=>setDistrict(e.target.value)}><option value="Rajshahi">রাজশাহী জেলা</option><option value="Other">বাংলাদেশের অন্য জেলা</option></select></label>
 {district==='Other'&&<label>আপনার জেলার নাম<input value={otherDistrict} onChange={e=>setOtherDistrict(e.target.value)} required placeholder="জেলার নাম লিখুন"/></label>}
 <label>অতিরিক্ত নির্দেশনা (ঐচ্ছিক)<textarea name="notes" value={form.notes} onChange={change} rows={2}/></label>
 <label>পেমেন্ট পদ্ধতি<select value="COD" disabled><option value="COD">ক্যাশ অন ডেলিভারি (COD)</option></select></label>
 {error&&<p className="notice" role="alert">{error}</p>}
 <button type="submit" disabled={busy||!cart.length}>{busy?'অর্ডার করা হচ্ছে…':'অর্ডার নিশ্চিত করুন'}</button>
 </form><aside className="summary"><h3>অর্ডারের সারাংশ</h3>{cart.map(x=><p key={x.productId}><span>{x.name} × {x.quantity}</span><b>{money(x.priceBdt*x.quantity)}</b></p>)}<hr/><p>পণ্যের মূল্য <b>{money(subtotal)}</b></p><p>ছাড় <b>−{money(discount)}</b></p><p>ডেলিভারি <b>{money(delivery)}</b></p><h3>সর্বমোট {money(subtotal-discount+delivery)}</h3><small>রাজশাহী জেলার সব উপজেলা ও সিটি কর্পোরেশনে {money(deliveryRates.insideRajshahi)}। অন্য জেলায় {money(deliveryRates.outsideRajshahi)}। সার্ভার অর্ডারের সময় মূল্য, ছাড় ও স্টক পুনরায় যাচাই করবে।</small></aside></div></main>;
}
