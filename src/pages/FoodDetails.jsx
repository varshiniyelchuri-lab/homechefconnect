import { Star, Clock, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import './FoodDetails.css';

export default function FoodDetails() {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  const increase = () => setQuantity(q => q + 1);
  const decrease = () => setQuantity(q => q > 1 ? q - 1 : 1);

  const handleAdd = () => {
    addToCart({ id: 1, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&q=80', name: 'Healthy Salad Bowl', price: 12.99 }, quantity);
    alert(`Added ${quantity} to cart!`);
  };

  return (
    <div className="food-details-page container">
      <div className="details-layout animate-fade-in">
        <div className="details-image-container">
          <img 
            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&q=80" 
            alt="Healthy Salad Bowl" 
            className="details-image"
          />
        </div>
        
        <div className="details-content">
          <div className="details-header">
            <span className="badge">Healthy</span>
            <div className="rating">
              <Star size={16} className="star-icon" fill="currentColor" />
              <span>4.8 (120 reviews)</span>
            </div>
          </div>
          
          <h1 className="details-title">Healthy Salad Bowl</h1>
          <p className="cook-info">Prepared by <span className="text-primary font-semibold">Chef Maria</span></p>
          
          <div className="price-time-box">
            <div className="details-price">$12.99</div>
            <div className="details-time">
              <Clock size={18} />
              <span>20-30 min delivery</span>
            </div>
          </div>

          <div className="details-description">
            <h3>About this meal</h3>
            <p>
              A fresh and vibrant salad bowl packed with nutrient-rich ingredients. 
              Features mixed greens, cherry tomatoes, cucumbers, avocado, and grilled chicken breast, 
              tossed in a light lemon vinaigrette. Perfect for a healthy lunch or dinner!
            </p>
          </div>

          <div className="ingredients">
            <h3>Ingredients</h3>
            <div className="ingredients-list">
              <span className="ingredient-tag">Mixed Greens</span>
              <span className="ingredient-tag">Cherry Tomatoes</span>
              <span className="ingredient-tag">Cucumber</span>
              <span className="ingredient-tag">Avocado</span>
              <span className="ingredient-tag">Chicken Breast</span>
              <span className="ingredient-tag">Lemon Vinaigrette</span>
            </div>
          </div>

          <div className="action-area">
            <div className="quantity-selector">
              <button className="qty-btn" onClick={decrease}><Minus size={18} /></button>
              <span className="qty-value">{quantity}</span>
              <button className="qty-btn" onClick={increase}><Plus size={18} /></button>
            </div>
            
            <button className="btn btn-primary add-to-cart-btn" onClick={handleAdd}>
              <ShoppingBag size={20} />
              Add {quantity} to Cart • ${(12.99 * quantity).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
