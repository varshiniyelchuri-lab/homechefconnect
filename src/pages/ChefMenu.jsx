import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Plus, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import * as db from '../db';
import './ChefMenu.css';

export default function ChefMenu() {
  const { id } = useParams();
  const [chef, setChef] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const { addToCart } = useCart();

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const chefData = await db.getChef(id);
      if (chefData) {
        setChef(chefData);
      }

      const items = await db.getFoods(id);
      setMenu(items);
    } catch (err) {
      console.error('Failed to load chef data', err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', 'Tiffin', 'Lunch', 'Dinner'];
  const filteredMenu = activeCategory === 'All' ? menu : menu.filter(item => item.category === activeCategory);

  if (loading) return <div className="container" style={{ paddingTop: '100px' }}>Loading chef details...</div>;
  if (!chef) return <div className="container" style={{ paddingTop: '100px' }}>Chef not found</div>;

  const handleAdd = (item) => {
    addToCart({ 
      id: item.id, 
      name: item.name, 
      price: item.price, 
      image: item.image,
      chefId: chef.uid,
      chefName: chef.chefName
    });
    // eslint-disable-next-line no-alert
    alert(`Added ${item.name} to cart!`);
  };

  return (
    <div className="chef-menu-page container">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={20} /> Back to Chefs
      </Link>

      <div className="chef-header animate-fade-in card">
        <img src={chef.image || '/assets/female_chef_avatar.png'} alt={chef.chefName} className="chef-header-img avatar-illustration" />
        <div className="chef-header-info" style={{width: '100%'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem'}}>
            <h1 style={{margin: 0}}>{chef.chefName}</h1>
            <Link to={`/chat?cookId=${chef.uid}&cookName=${encodeURIComponent(chef.chefName)}`} className="btn btn-outline" style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <MessageCircle size={18} /> Chat with Cook
            </Link>
          </div>
          <p className="chef-desc-large">{chef.description || 'Delicious home-cooked meals.'}</p>
          <div className="chef-rating-large">
            <Star fill="#fbbf24" color="#fbbf24" size={20} />
            <span>{chef.rating || 'New'} Rating</span>
          </div>
        </div>
      </div>

      <div className="menu-categories animate-fade-in">
        {categories.map(cat => (
          <button
            key={cat}
            className={`cat-pill ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="menu-grid animate-fade-in">
        {filteredMenu.map(item => (
          <div key={item.id} className="menu-item-card card">
            <img src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'} alt={item.name} className="menu-item-img" />
            <div className="menu-item-content">
              <h4>{item.name}</h4>
              <p className="item-price">${item.price.toFixed(2)}</p>
              <button className="btn btn-outline add-btn-small" onClick={() => handleAdd(item)}>
                <Plus size={16} /> Add
              </button>
            </div>
          </div>
        ))}
        {filteredMenu.length === 0 && <p className="text-muted">No items found for this category.</p>}
      </div>
    </div>
  );
}
