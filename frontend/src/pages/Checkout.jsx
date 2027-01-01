import { useState } from 'react';
import { ArrowLeft, ArrowRight, MapPin, Phone, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../components/FoodCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import api, { getErrorMessage } from '../services/api.js';

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ customer_name: user?.name || '', phone: '', delivery_address: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!items.length) return;
    setBusy(true);
    setError('');
    try {
      await api.post('/orders', { ...form, items: items.map((item) => ({ food_id: item.id, quantity: item.quantity })) });
      clearCart();
      navigate('/orders', { state: { placed: true } });
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setBusy(false); }
  }

  if (!items.length) return <div className="container empty-state checkout-empty"><h1>Your cart is empty.</h1><Link className="button button-primary" to="/menu">Find a bite</Link></div>;
  return <section className="container checkout-page"><Link to="/cart" className="text-link"><ArrowLeft size={16} /> Back to cart</Link><div className="page-title"><span className="eyebrow">Almost there</span><h1>Delivery <em>details.</em></h1><p>Where should we bring the good stuff?</p></div><div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><h2>Your details</h2><p className="muted">We’ll use these to make sure your order finds you.</p>{error && <div className="notice notice-error">{error}</div>}<label>Full name<div className="input-icon"><UserRound size={18} /><input value={form.customer_name} onChange={(event) => setForm({ ...form, customer_name: event.target.value })} minLength="2" maxLength="100" required /></div></label><label>Phone number<div className="input-icon"><Phone size={18} /><input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} pattern="[+()0-9 -]{7,20}" title="Enter a phone number with 7 to 20 digits or phone characters." placeholder="+91 98765 43210" required /></div></label><label>Delivery address<div className="input-icon textarea-icon"><MapPin size={18} /><textarea rows="4" minLength="8" maxLength="500" value={form.delivery_address} onChange={(event) => setForm({ ...form, delivery_address: event.target.value })} placeholder="House number, street, area, city and postcode" required /></div></label><button className="button button-primary button-large checkout-button" disabled={busy}>{busy ? 'Placing your order…' : <>Place order <ArrowRight size={18} /></>}</button></form><aside className="order-summary"><h2>Your order</h2><div className="checkout-lines">{items.map((item) => <div className="summary-row" key={item.id}><span>{item.quantity} × {item.name}</span><b>{formatPrice(item.quantity * item.price)}</b></div>)}</div><div className="summary-row"><span>Delivery</span><span className="free-label">FREE</span></div><div className="summary-divider" /><div className="summary-row summary-total"><b>Total</b><b>{formatPrice(subtotal)}</b></div><p className="summary-note">Pay your delivery partner when your meal arrives.</p></aside></div></section>;
}
