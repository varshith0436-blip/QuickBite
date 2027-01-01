import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import FoodCard from '../components/FoodCard.jsx';
import api, { getErrorMessage } from '../services/api.js';

const categories = [
  {
    name: 'Biryanis',
    detail: 'AROMATIC & RICH',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Starters',
    detail: 'CRISPY & SPICY',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Curries',
    detail: 'COMFORT IN A BOWL',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Noodles & Rice',
    category: 'Noodles',
    detail: 'WOK-TOSSED FAVOURITES',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80'
  }
];

export default function Home() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/foods')
      .then(({ data }) => { if (active) setFoods(data.foods); })
      .catch((reason) => { if (active) setError(getErrorMessage(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="kb-home">
      <section className="kb-hero" id="home">
        <div className="container kb-hero-layout">
          <div className="kb-hero-copy">
            <p className="eyebrow"><span /> FRESH FLAVOURS, DELIVERED</p>
            <h1>Big flavour.<br /><em>Good mood.</em></h1>
            <p className="kb-hero-description">
              A little spice, a lot of soul. Find fragrant biryanis, sizzling starters
              and Indian favourites made fresh for your table.
            </p>
            <div className="kb-hero-actions">
              <Link className="button button-primary" to="/menu">Explore the menu <ArrowUpRight size={16} /></Link>
              <a className="kb-story-link" href="#about">Our story <ArrowDown size={15} /></a>
            </div>
            <div className="kb-hero-proof">
              <span className="kb-proof-stars">★★★★★</span>
              <span><b>Made with care, every day</b><small>Fresh ingredients · Bold flavours</small></span>
            </div>
          </div>
          <div className="kb-hero-visual">
            <div className="kb-hero-photo">
              <img src="https://images.unsplash.com/photo-1563379091339-03246963d96a?auto=format&fit=crop&w=1100&q=85" alt="Aromatic biryani served with fresh herbs" />
            </div>
            <div className="kb-photo-sticker"><span>QUICKBITE</span><strong>Made fresh<br />with love</strong><Heart size={16} /></div>
            <p className="kb-hero-caption"><span /> FLAVOUR THAT BRINGS US TOGETHER</p>
          </div>
        </div>
        <div className="container kb-hero-bottom"><span>01 / GOOD FOOD, GOOD MOOD</span><a href="#categories">SCROLL TO EXPLORE <ArrowDown size={13} /></a></div>
      </section>

      <section className="kb-category-section" id="categories">
        <div className="container">
          <div className="kb-section-heading">
            <div><p className="eyebrow">A TASTE FOR EVERYONE</p><h2>What are you <em>craving?</em></h2></div>
            <p>From comforting classics to spicy favourites,<br />there’s something for every appetite.</p>
          </div>
          <div className="kb-category-grid">
            {categories.map((category) => (
              <Link
                key={category.name}
                className="kb-category-tile"
                to={`/menu?category=${encodeURIComponent(category.category || category.name)}`}
              >
                <img src={category.image} alt={`${category.name} dishes`} loading="lazy" />
                <span className="kb-tile-shade" />
                <span className="kb-tile-label"><small>{category.detail}</small><strong>{category.name}</strong><ArrowUpRight size={18} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="kb-featured-section" id="featured">
        <div className="container">
          <div className="kb-section-heading">
            <div><p className="eyebrow">MADE TO BE SAVOURED</p><h2>Our <em>favourites.</em></h2></div>
            <Link className="kb-inline-link" to="/menu">Browse the full menu <ArrowRight size={15} /></Link>
          </div>
          {loading
            ? <div className="loading-card">Loading fresh favourites…</div>
            : error
              ? <div className="notice notice-error">{error}</div>
              : foods.length
                ? <div className="kb-menu-grid">{foods.slice(0, 3).map((food) => <FoodCard key={food.id} food={food} />)}</div>
                : <div className="kb-empty-menu">The menu is being prepared. Please check back soon.</div>}
        </div>
      </section>

      <section className="kb-story-section" id="about">
        <div className="container kb-story-layout">
          <div className="kb-story-image">
            <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85" alt="A warm restaurant dining room" loading="lazy" />
            <div className="kb-story-stamp"><Heart size={19} /><span>GOOD FOOD<br />GOOD MOMENTS</span></div>
          </div>
          <div className="kb-story-copy">
            <p className="eyebrow">THE QUICKBITE WAY</p>
            <h2>More than a meal.<br /><em>It’s a feeling.</em></h2>
            <p>QuickBite brings the comfort of Indian favourites and the excitement of bold, flavour-packed cooking to your table.</p>
            <p>From fragrant biryanis and sizzling starters to hearty curries and fresh breads, find something worth sharing.</p>
            <Link to="/menu" className="button button-dark">Find your favourite <ArrowUpRight size={16} /></Link>
            <div className="kb-story-note"><Sparkles size={17} /> Good ingredients. Honest flavour. Happy moments.</div>
          </div>
        </div>
      </section>

      <section className="kb-quote-section">
        <div className="container kb-quote-inner">
          <span className="kb-quote-mark">“</span>
          <p>Great food doesn’t just fill the table.<br /><em>It brings people closer.</em></p>
          <span className="kb-quote-rule" />
          <small>THE QUICKBITE WAY</small>
        </div>
      </section>

      <section className="kb-contact-section" id="contact">
        <div className="container kb-contact-layout">
          <div><p className="eyebrow">READY WHEN YOU ARE</p><h2>Good food is<br /><em>calling.</em></h2><p>Pick a favourite, place your order, and let us take care of the rest.</p></div>
          <div className="kb-contact-card">
            <span className="kb-contact-icon"><Clock3 size={20} /></span>
            <div><b>Freshly prepared</b><p>Browse today’s menu and place an order online.</p></div>
            <Link to="/menu" aria-label="Browse menu"><ArrowUpRight size={19} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
