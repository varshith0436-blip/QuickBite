import { useCallback, useEffect, useState } from 'react';
import { BarChart3, ClipboardList, Edit3, Package, Plus, Save, Trash2, Users, X } from 'lucide-react';
import { formatPrice } from '../components/FoodCard.jsx';
import api, { getErrorMessage } from '../services/api.js';

const statuses = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
const categories = ['Soups', 'Starters', 'Tandoori', 'Curries', 'Noodles', 'Fried Rice', 'Biryanis', 'Rotis'];
const emptyFood = { name: '', description: '', price: '', image_url: '', category: 'Biryanis', is_vegetarian: true, is_available: true };

export default function Admin() {
  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [foodForm, setFoodForm] = useState(emptyFood);
  const [saving, setSaving] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [statsResponse, ordersResponse, foodsResponse] = await Promise.all([
        api.get('/orders/admin/stats'), api.get('/orders'), api.get('/foods', { params: { includeUnavailable: true } })
      ]);
      setStats(statsResponse.data.stats);
      setOrders(ordersResponse.data.orders);
      setFoods(foodsResponse.data.foods);
      setError('');
    } catch (reason) { setError(getErrorMessage(reason)); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function changeStatus(orderId, status) {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      setNotice(`Order QB-${String(orderId).padStart(4, '0')} updated to ${status}.`);
      await loadData();
    } catch (reason) { setError(getErrorMessage(reason)); }
  }

  function startEdit(food = null) {
    setEditing(food?.id || 'new');
    setFoodForm(food ? { ...food, price: String(food.price) } : emptyFood);
    setError('');
    setNotice('');
  }

  async function saveFood(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...foodForm, price: Number(foodForm.price) };
      if (editing === 'new') await api.post('/foods', payload);
      else await api.put(`/foods/${editing}`, payload);
      setEditing(null);
      setNotice(editing === 'new' ? 'Food item added to the menu.' : 'Food item updated.');
      await loadData();
    } catch (reason) { setError(getErrorMessage(reason)); }
    finally { setSaving(false); }
  }

  async function removeFood(food) {
    if (!window.confirm(`Remove "${food.name}" from the menu?`)) return;
    try {
      await api.delete(`/foods/${food.id}`);
      setNotice(`${food.name} was removed from the menu.`);
      await loadData();
    } catch (reason) { setError(getErrorMessage(reason)); }
  }

  async function showOrder(orderId) {
    try {
      const { data } = await api.get(`/orders/${orderId}`);
      setSelectedOrder(data.order);
    } catch (reason) { setError(getErrorMessage(reason)); }
  }

  return <section className="container admin-page"><div className="page-title admin-heading"><div><span className="eyebrow">Your restaurant, at a glance</span><h1>Admin <em>dashboard.</em></h1><p>Keep the good food and good orders flowing.</p></div><span className="admin-pill"><BarChart3 size={17} /> Live overview</span></div>{error && <div className="notice notice-error">{error}</div>}{notice && <div className="notice notice-success">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={16} /></button></div>}<div className="stats-grid">{[{ label: 'Total orders', value: stats?.total_orders ?? '—', icon: ClipboardList, color: 'orange' }, { label: 'Customers', value: stats?.customers ?? '—', icon: Users, color: 'blue' }, { label: 'Menu items', value: stats?.active_foods ?? '—', icon: Package, color: 'green' }, { label: 'Revenue', value: stats ? formatPrice(stats.revenue) : '—', icon: BarChart3, color: 'purple' }].map((stat) => <article className="stat-card" key={stat.label}><span className={`stat-icon ${stat.color}`}><stat.icon size={20} /></span><span>{stat.label}</span><strong>{stat.value}</strong></article>)}</div><div className="admin-tabs"><button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Orders <span>{orders.length}</span></button><button className={tab === 'menu' ? 'active' : ''} onClick={() => setTab('menu')}>Menu management <span>{foods.length}</span></button></div>
    {tab === 'orders' ? <div className="admin-panel"><div className="admin-panel-heading"><div><h2>All orders</h2><p>See what’s cooking and keep customers in the loop.</p></div></div>{orders.length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Total</th><th>Status</th><th>Details</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td className="order-number">QB-{String(order.id).padStart(4, '0')}</td><td><b>{order.customer_name}</b><small>{order.account_email}</small></td><td>{new Date(order.created_at).toLocaleDateString('en-IN')}</td><td>{formatPrice(order.total_amount)}</td><td><select className="status-select" value={order.status} onChange={(event) => changeStatus(order.id, event.target.value)} aria-label={`Status for order ${order.id}`}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td><td><button className="icon-button" onClick={() => showOrder(order.id)} aria-label={`View order ${order.id}`}><Edit3 size={17} /></button></td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty">No orders have been placed yet.</div>}</div> : <div className="admin-panel"><div className="admin-panel-heading"><div><h2>Menu items</h2><p>Add or update the delicious things on your menu.</p></div><button className="button button-primary" onClick={() => startEdit()}><Plus size={17} /> Add food</button></div>{foods.length ? <div className="table-scroll"><table className="admin-table"><thead><tr><th>Food</th><th>Category</th><th>Type</th><th>Price</th><th>Actions</th></tr></thead><tbody>{foods.map((food) => <tr key={food.id}><td><div className="admin-food-cell">{food.image_url && <img src={food.image_url} alt="" />}<b>{food.name}</b></div></td><td>{food.category}</td><td>{food.is_vegetarian ? 'Vegetarian' : 'Non-veg'}</td><td>{formatPrice(food.price)}</td><td><div className="table-actions"><button className="icon-button" onClick={() => startEdit(food)} aria-label={`Edit ${food.name}`}><Edit3 size={17} /></button><button className="icon-button danger" onClick={() => removeFood(food)} aria-label={`Remove ${food.name}`}><Trash2 size={17} /></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty">Your menu is empty. Add your first food item.</div>}</div>}
    {editing && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}><form className="admin-modal" onSubmit={saveFood}><div className="modal-heading"><div><span className="eyebrow">{editing === 'new' ? 'A new favourite' : 'Menu update'}</span><h2>{editing === 'new' ? 'Add food item' : 'Edit food item'}</h2></div><button type="button" className="icon-button" onClick={() => setEditing(null)} aria-label="Close form"><X size={20} /></button></div><label>Food name<input required maxLength="120" value={foodForm.name} onChange={(event) => setFoodForm({ ...foodForm, name: event.target.value })} /></label><label>Description<textarea maxLength="1000" rows="3" value={foodForm.description} onChange={(event) => setFoodForm({ ...foodForm, description: event.target.value })} /></label><div className="form-row"><label>Price (₹)<input type="number" min="1" max="100000" step="0.01" required value={foodForm.price} onChange={(event) => setFoodForm({ ...foodForm, price: event.target.value })} /></label><label>Category<select value={foodForm.category} onChange={(event) => setFoodForm({ ...foodForm, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label></div><label>Image URL<input type="url" maxLength="500" value={foodForm.image_url || ''} onChange={(event) => setFoodForm({ ...foodForm, image_url: event.target.value })} placeholder="https://…" /></label><label className="checkbox-label"><input type="checkbox" checked={Boolean(foodForm.is_vegetarian)} onChange={(event) => setFoodForm({ ...foodForm, is_vegetarian: event.target.checked })} /> Vegetarian</label>{editing !== 'new' && <label className="checkbox-label"><input type="checkbox" checked={Boolean(foodForm.is_available)} onChange={(event) => setFoodForm({ ...foodForm, is_available: event.target.checked })} /> Available on menu</label>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setEditing(null)}>Cancel</button><button className="button button-primary" disabled={saving}><Save size={16} /> {saving ? 'Saving…' : 'Save item'}</button></div></form></div>}
    {selectedOrder && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedOrder(null); }}><div className="admin-modal order-modal"><div className="modal-heading"><div><span className="eyebrow">QB-{String(selectedOrder.id).padStart(4, '0')}</span><h2>Order details</h2></div><button className="icon-button" onClick={() => setSelectedOrder(null)} aria-label="Close order details"><X size={20} /></button></div><p><b>Customer:</b> {selectedOrder.customer_name} · {selectedOrder.phone}</p><p><b>Address:</b> {selectedOrder.delivery_address}</p><div className="order-detail-items">{selectedOrder.items.map((item, index) => <div className="summary-row" key={`${item.food_item_id}-${index}`}><span>{item.quantity} × {item.food_name}</span><span>{formatPrice(item.unit_price * item.quantity)}</span></div>)}</div><div className="summary-row summary-total"><b>Total</b><b>{formatPrice(selectedOrder.total_amount)}</b></div></div></div>}
  </section>;
}
