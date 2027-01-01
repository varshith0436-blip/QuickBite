import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import FoodCard from '../components/FoodCard.jsx';
import api, { getErrorMessage } from '../services/api.js';

const categories = ['All', 'Soups', 'Starters', 'Tandoori', 'Curries', 'Noodles', 'Fried Rice', 'Biryanis', 'Rotis'];

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState(params.get('search') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const category = params.get('category') || 'All';

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = {};
    if (category !== 'All') query.category = category;
    if (search.trim()) query.search = search.trim();
    api.get('/foods', { params: query })
      .then(({ data }) => { if (active) { setFoods(data.foods); setError(''); } })
      .catch((reason) => { if (active) setError(getErrorMessage(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [category, search, retryCount]);

  function selectCategory(next) {
    const nextParams = new URLSearchParams(params);
    if (next === 'All') nextParams.delete('category');
    else nextParams.set('category', next);
    setParams(nextParams);
  }

  return (
    <section className="kb-menu-page">
      <div className="kb-menu-intro">
        <div className="container">
          <p className="eyebrow">MADE TO BE SAVOURED</p>
          <h1>The <em>menu.</em></h1>
          <p>Find your favourite, discover something new, and let the good food begin.</p>
        </div>
      </div>
      <div className="container kb-menu-content">
        <div className="kb-menu-toolbar">
          <label className="kb-search-field">
            <Search size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes…" aria-label="Search dishes" />
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={15} /></button>}
          </label>
          <div className="kb-filters" aria-label="Filter menu by category">
            <span className="kb-filter-label"><SlidersHorizontal size={15} /> Filter</span>
            {categories.map((item) => (
              <button key={item} className={`kb-filter ${item === category ? 'active' : ''}`} onClick={() => selectCategory(item)}>
                {item === 'All' ? 'All dishes' : item}
              </button>
            ))}
          </div>
        </div>
        <div className="kb-menu-meta">
          <span>{loading ? 'Finding fresh dishes…' : error ? 'Menu unavailable' : `${foods.length} ${foods.length === 1 ? 'dish' : 'dishes'} to discover`}</span>
          <span><i className="kb-veg-dot" /> Veg <i className="kb-nonveg-dot" /> Non-veg</span>
        </div>
        {error && <div className="notice notice-error kb-menu-error"><span>{error}</span><button className="button button-outline button-small" onClick={() => setRetryCount((count) => count + 1)}>Try again</button></div>}
        <div className="kb-menu-grid" aria-live="polite">
          {loading ? <div className="kb-empty-menu">Finding the good stuff…</div>
            : error ? null
              : foods.length ? foods.map((food) => <FoodCard key={food.id} food={food} />)
                : <div className="kb-empty-menu"><h2>No dishes found</h2><p>Try another search or category.</p><button className="button button-primary" onClick={() => { setSearch(''); selectCategory('All'); }}>Clear filters</button></div>}
        </div>
      </div>
    </section>
  );
}
