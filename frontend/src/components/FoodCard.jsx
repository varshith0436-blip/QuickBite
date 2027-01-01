import { Plus } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(value));
}

export default function FoodCard({ food }) {
  const { addItem } = useCart();
  return (
    <article className="kb-food-card">
      <div className="kb-food-image">
        {food.image_url
          ? <img src={food.image_url} alt={food.name} loading="lazy" />
          : <div className="kb-food-image-placeholder">🍽️</div>}
        <span className={`kb-food-type ${food.is_vegetarian ? 'veg' : 'nonveg'}`}>
          <i /> {food.is_vegetarian ? 'Veg' : 'Non-veg'}
        </span>
      </div>
      <div className="kb-food-body">
        <div className="kb-food-title"><div><h3>{food.name}</h3><span>{food.category}</span></div><b>{formatPrice(food.price)}</b></div>
        <p>{food.description}</p>
        <div className="kb-food-bottom">
          <span className={`kb-food-dot ${food.is_vegetarian ? 'veg' : 'nonveg'}`}>{food.is_vegetarian ? 'Vegetarian' : 'Non-vegetarian'}</span>
          <button className="kb-add-button" onClick={() => addItem(food)} aria-label={`Add ${food.name} to cart`}>
            <Plus size={16} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
