import { Star, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './FoodCard.css';

export default function FoodCard({ id, image, name, cookName, rating, time, price }) {
  const { addToCart } = useCart();

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart({ id, image, name, price });
    alert(`Added ${name} to cart!`);
  };
  return (
    <div className="card food-card animate-fade-in">
      <div className="food-image-container">
        <img src={image} alt={name} className="food-image" />
        <span className="price-tag">${price}</span>
      </div>
      
      <div className="food-info">
        <div className="food-header">
          <h3 className="food-name">{name}</h3>
          <div className="rating">
            <Star size={16} className="star-icon" fill="currentColor" />
            <span>{rating}</span>
          </div>
        </div>
        
        <p className="cook-name">by {cookName}</p>
        
        <div className="food-footer">
          <div className="delivery-time">
            <Clock size={16} />
            <span>{time}</span>
          </div>
          <div className="food-actions">
            <Link to={`/chat?cook=${encodeURIComponent(cookName)}`} className="btn btn-outline chat-btn">
              Chat
            </Link>
            <button className="btn btn-primary add-btn" onClick={handleAdd}>Add to Cart</button>
          </div>
        </div>
      </div>
    </div>
  );
}
