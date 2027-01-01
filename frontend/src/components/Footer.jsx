import { ArrowUpRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand footer-brand" to="/"><span className="brand-mark">q</span><span>quick<span className="brand-accent">bite</span><small>FRESH FLAVOURS, DELIVERED</small></span></Link>
          <p>Good food brings us together.<br />Freshly made, with a little extra love.</p>
        </div>
        <div><h4>Explore</h4><Link to="/menu">Our menu</Link><a href="/#about">Our story</a><Link to="/orders">Your orders</Link><Link to="/cart">Your cart</Link></div>
        <div><h4>Good to know</h4><Link to="/register">Create an account <ArrowUpRight size={14} /></Link><Link to="/menu">Find your next favourite <ArrowUpRight size={14} /></Link><span><Heart size={15} /> Made fresh. Served with love.</span></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} QuickBite. Made with care.</span><span>Freshly prepared, always.</span></div>
    </footer>
  );
}
