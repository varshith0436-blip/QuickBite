import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function signOut() {
    logout();
    setOpen(false);
    navigate('/');
  }

  const closeMenu = () => setOpen(false);
  return (
    <>
      <div className="kb-announcement"><span>✦</span> Made fresh. Served with love.<span>GOOD FOOD, GOOD MOOD</span></div>
      <header className="site-header">
        <nav className="nav-wrap container" aria-label="Main navigation">
          <Link className="brand" to="/" onClick={closeMenu}>
            <span className="brand-mark">q</span>
            <span>quick<span className="brand-accent">bite</span><small>FRESH FLAVOURS, DELIVERED</small></span>
          </Link>
          <button className="mobile-nav-toggle" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <X size={23} /> : <Menu size={23} />}
          </button>
          <div className={`nav-links ${open ? 'nav-open' : ''}`}>
            <NavLink to="/" onClick={closeMenu}>Home</NavLink>
            <NavLink to="/menu" onClick={closeMenu}>Menu</NavLink>
            <a href="/#about" onClick={closeMenu}>Our story</a>
            {user && <NavLink to="/orders" onClick={closeMenu}>My orders</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin" onClick={closeMenu}>Dashboard</NavLink>}
            <Link className="nav-cart" to="/cart" onClick={closeMenu} aria-label={`Cart, ${count} items`}>
              <ShoppingBag size={19} /><span>Your order</span>{count > 0 && <b>{count}</b>}
            </Link>
            {user ? (
              <div className="nav-user">
                <span className="nav-greeting">Hi, {user.name.split(' ')[0]}</span>
                <button className="button button-outline button-small" onClick={signOut}>Log out</button>
              </div>
            ) : <Link className="button button-primary button-small" to="/login" onClick={closeMenu}>Sign in</Link>}
          </div>
        </nav>
      </header>
    </>
  );
}
