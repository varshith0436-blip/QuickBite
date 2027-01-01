import { useEffect, useState } from 'react';
import { ArrowRight, Clock3, PackageCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../components/FoodCard.jsx';
import api, { getErrorMessage } from '../services/api.js';

const statusClass = (status) => `status-badge status-${status.toLowerCase().replaceAll(' ', '-')}`;

export default function Orders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders))
      .catch((reason) => setError(getErrorMessage(reason)))
      .finally(() => setLoading(false));
  }, []);

  async function toggleDetails(id) {
    if (selected?.id === id) { setSelected(null); return; }
    try {
      const { data } = await api.get(`/orders/${id}`);
      setSelected(data.order);
    } catch (reason) { setError(getErrorMessage(reason)); }
  }

  return <section className="container orders-page"><div className="page-title"><span className="eyebrow">Your QuickBite story</span><h1>My <em>orders.</em></h1><p>Every good meal, all in one place.</p></div>{location.state?.placed && <div className="notice notice-success"><PackageCheck size={19} /> Your order is in! We’re getting it ready.</div>}{error && <div className="notice notice-error">{error}</div>}{loading ? <div className="loading-card">Gathering your orders…</div> : orders.length ? <div className="orders-list">{orders.map((order) => <article className="order-card" key={order.id}><div className="order-card-top"><div><span className="food-category">ORDER QB-{String(order.id).padStart(4, '0')}</span><h2>Order placed</h2><small>{new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div><span className={statusClass(order.status)}><Clock3 size={14} />{order.status}</span></div><div className="order-card-bottom"><span>{order.item_count} {order.item_count === 1 ? 'item' : 'items'} <b>·</b> {formatPrice(order.total_amount)}</span><button className="text-link" onClick={() => toggleDetails(order.id)}>{selected?.id === order.id ? 'Hide details' : 'Order details'} <ArrowRight size={15} /></button></div>{selected?.id === order.id && <div className="order-detail"><div className="order-detail-items">{selected.items.map((item, index) => <div className="summary-row" key={`${item.food_item_id}-${index}`}><span>{item.quantity} × {item.food_name}</span><span>{formatPrice(item.unit_price * item.quantity)}</span></div>)}</div><p><b>Delivering to:</b> {selected.delivery_address}</p><p><b>Contact:</b> {selected.phone}</p></div>}</article>)}</div> : <div className="empty-state"><span>🍽️</span><h2>No orders yet</h2><p>That’s okay. Your first favourite is just around the corner.</p><Link to="/menu" className="button button-primary">Explore the menu <ArrowRight size={17} /></Link></div>}</section>;
}
