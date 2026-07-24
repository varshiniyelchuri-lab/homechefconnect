import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, MessageCircle, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as db from '../db';
import './UserDashboard.css';

export default function UserDashboard() {
  const { user } = useAuth();
  const [chefs, setChefs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadChefs();
  }, []);

  useEffect(() => {
    let unsubOrders = () => {};
    if (user) {
      unsubOrders = db.subscribeToCollection('orders', (fetchedOrders) => {
        // Sort orders by date descending (newest first)
        fetchedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(fetchedOrders);
      }, (order) => order.userId === user.uid);
    }
    return () => unsubOrders();
  }, [user]);

  const loadChefs = async () => {
    setLoading(true);
    try {
      const allChefs = await db.getChefs();
      setChefs(allChefs);
    } catch (err) {
      console.error('Failed to load chefs', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredChefs = chefs.filter(chef => {
    const queryStr = searchQuery.toLowerCase();
    const nameMatch = chef.chefName.toLowerCase().includes(queryStr);
    const descMatch = (chef.description || '').toLowerCase().includes(queryStr);
    const specMatch = (chef.specialties || []).some(spec => spec.toLowerCase().includes(queryStr));
    return nameMatch || descMatch || specMatch;
  });

  return (
    <div className="dashboard-page container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
      <div className="dashboard-header animate-fade-in">
        <h2>Find Home Chefs Near You</h2>
        <div className="search-bar">
          <Search size={20} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search for chefs or cuisines..." 
            className="search-input" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <p style={{ marginTop: '2rem' }}>Loading chefs...</p>
      ) : filteredChefs.length === 0 ? (
        <div className="card text-center" style={{ marginTop: '2rem', padding: '3rem' }}>
          <p className="text-muted">No home chefs found matching your search.</p>
        </div>
      ) : (
        <div className="chef-grid animate-fade-in">
          {filteredChefs.map(chef => (
            <div key={chef.uid} className="chef-card card">
              <div className="chef-image-wrapper">
                <img src={chef.image || '/assets/female_chef_avatar.png'} alt={chef.chefName} className="chef-image avatar-illustration" />
                <div className="chef-rating">
                  <Star size={14} fill="#fbbf24" color="#fbbf24" />
                  <span>{chef.rating || 'New'}</span>
                </div>
              </div>
              <div className="chef-info">
                <h3>{chef.chefName}</h3>
                <p className="chef-desc">{chef.description || 'Delicious home-cooked meals.'}</p>
                <div className="chef-tags">
                  {(chef.specialties || ['Home Cooking']).map(tag => (
                    <span key={tag} className="chef-tag">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="chef-actions">
                <Link to={`/chat?cookId=${chef.uid}&cookName=${encodeURIComponent(chef.chefName)}`} className="btn-icon-soft chat-btn">
                  <MessageCircle size={18} />
                </Link>
                <Link to={`/chef/${chef.uid}`} className="btn btn-primary btn-sm view-menu-btn">
                  View Menu <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order History Section */}
      {user && (
        <div className="order-history-section animate-fade-in" style={{ marginTop: '4rem' }}>
          <div style={{ borderTop: '1px solid #eee', paddingTop: '3rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 'bold' }}>Your Order History</h3>
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>Track all your delicious home-cooked meals.</p>
          </div>
          {orders.length === 0 ? (
            <div className="card text-center" style={{ padding: '2rem' }}>
              <p className="text-muted">You haven't placed any orders yet. Visit a chef's menu to place your first order!</p>
            </div>
          ) : (
            <div className="order-history-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {orders.map((order) => (
                <div key={order.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #eee', paddingBottom: '0.75rem' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{order.chefName}</h4>
                      <span style={{ fontSize: '0.75rem', color: '#888' }}>
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      backgroundColor: order.status === 'Completed' ? '#dcfce7' : order.status === 'Accepted' ? '#dbeafe' : '#fef9c3',
                      color: order.status === 'Completed' ? '#166534' : order.status === 'Accepted' ? '#1e40af' : '#854d0e'
                    }}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', flexGrow: 1 }}>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', color: '#555' }}>
                        <span>{item.qty}x {item.name}</span>
                        <span>${(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '0.75rem', marginTop: '0.25rem', fontWeight: 'bold' }}>
                    <span>Total Paid</span>
                    <span style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>${order.total.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
