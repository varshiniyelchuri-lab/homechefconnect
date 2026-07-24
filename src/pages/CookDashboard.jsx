import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as db from '../db';
import './CookDashboard.css';

export default function CookDashboard() {
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', price: '', category: 'Tiffin', image: '' });
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let unsubOrders = () => {};
    if (user) {
      loadMenu();
      unsubOrders = db.subscribeToCollection(
        'orders',
        (fetchedOrders) => {
          // Sort orders by date descending (newest first)
          fetchedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          setOrders(fetchedOrders);
        },
        (order) => order.chefId === user.uid
      );
    }
    return () => unsubOrders();
  }, [user]);

  const loadMenu = async () => {
    setLoading(true);
    try {
      if (user) {
        const items = await db.getFoods(user.uid);
        setMenuItems(items);
      }
    } catch (err) {
      console.error('Error loading menu', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category) return;

    try {
      setSubmitting(true);
      const foodData = {
        name: formData.name,
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
        chefId: user.uid,
      };

      if (editingItem) {
        // Edit flow
        const updated = await db.updateFood(editingItem.id, foodData);
        setMenuItems(menuItems.map(item => item.id === editingItem.id ? updated : item));
        setEditingItem(null);
      } else {
        // Add flow
        const added = await db.addFood(foodData);
        setMenuItems([...menuItems, added]);
      }

      setFormData({ name: '', price: '', category: 'Tiffin', image: '' });
      setIsAdding(false);
    } catch (err) {
      console.error('Error saving item', err);
      alert(err.message || 'Error saving item. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      // convert to base64 data URL and store locally
      const uploadedUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      setFormData(prev => ({ ...prev, image: uploadedUrl }));
    } catch (err) {
      console.error('File upload failed', err);
    } finally {
      setUploading(false);
    }
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      image: item.image
    });
    setIsAdding(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await db.deleteFood(id);
        setMenuItems(menuItems.filter(item => item.id !== id));
      } catch (err) {
        console.error('Error deleting item', err);
      }
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await db.updateOrder(orderId, { status: newStatus });
    } catch (err) {
      console.error('Error updating order status', err);
      alert('Failed to update status.');
    }
  };

  return (
    <div className="cook-dashboard container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
      <div className="dashboard-header animate-fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome, {user?.chefName || user?.name}</h2>
          <p className="text-muted">Manage your menu and incoming orders.</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setEditingItem(null);
            setFormData({ name: '', price: '', category: 'Tiffin', image: '' });
            setIsAdding(!isAdding);
          }}
        >
          <Plus size={20} style={{ marginRight: '0.5rem' }} /> Add New Item
        </button>
      </div>

      {isAdding && (
        <form className="add-item-form card animate-fade-in" onSubmit={handleAddSubmit} style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>{editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Food Name</label>
              <input type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g., Masala Dosa" required />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Price ($)</label>
              <input type="number" step="0.01" className="input-field" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} placeholder="e.g., 5.99" required />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Category</label>
              <select className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                <option value="Tiffin">Tiffin</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
              </select>
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Image URL (Optional)</label>
              <input type="text" className="input-field" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="https://..." />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Or Upload Image</label>
              <input type="file" accept="image/*" className="input-field" onChange={handleFileChange} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={() => {
                setIsAdding(false);
                setEditingItem(null);
                setFormData({ name: '', price: '', category: 'Tiffin', image: '' });
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={uploading || submitting}>
              {uploading ? 'Uploading...' : submitting ? 'Saving...' : (editingItem ? 'Update Item' : 'Save Item')}
            </button>
          </div>
        </form>
      )}

      <div className="menu-management animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Your Current Menu</h3>
        {loading ? (
          <p>Loading your menu...</p>
        ) : menuItems.length === 0 ? (
          <div className="card text-center" style={{ padding: '3rem 2rem' }}>
            <p className="text-muted">You haven't added any food items yet.</p>
            <button className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={() => setIsAdding(true)}>Add your first item</button>
          </div>
        ) : (
          <div className="menu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {menuItems.map(item => (
              <div key={item.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <img src={item.image} alt={item.name} style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }} />
                  <span style={{ background: '#fff0e6', color: 'var(--primary)', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>{item.category}</span>
                </div>
                <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{item.name}</h4>
                <p style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1.2rem', marginBottom: '1rem' }}>${item.price.toFixed(2)}</p>
                
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                  <button className="btn btn-outline" onClick={() => handleEditClick(item)} style={{ flex: 1, padding: '0.5rem', display: 'flex', justifyContent: 'center', gap: '0.25rem' }}>
                    <Edit size={16} /> Edit
                  </button>
                  <button className="btn btn-outline" onClick={() => handleDelete(item.id)} style={{ flex: 1, padding: '0.5rem', display: 'flex', justifyContent: 'center', gap: '0.25rem', borderColor: '#fee2e2', color: '#ef4444' }}>
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="orders-section animate-fade-in" style={{ marginTop: '4rem', animationDelay: '0.4s' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Recent Orders</h3>
        {orders.length === 0 ? (
          <div className="card text-center" style={{ padding: '3rem 2rem' }}>
            <p className="text-muted">No orders received yet. Once users start ordering your food, they will appear here!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {orders.map(order => (
              <div key={order.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
                  <div>
                    <h4 style={{ margin: 0 }}>Order from {order.userName}</h4>
                    <span style={{ fontSize: '0.85rem', color: '#888' }}>{new Date(order.createdAt).toLocaleString()}</span>
                  </div>
                  <span style={{
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '20px', 
                    fontSize: '0.85rem', 
                    fontWeight: 'bold',
                    backgroundColor: order.status === 'Completed' ? '#dcfce7' : order.status === 'Accepted' ? '#dbeafe' : '#fef9c3',
                    color: order.status === 'Completed' ? '#166534' : order.status === 'Accepted' ? '#1e40af' : '#854d0e'
                  }}>
                    {order.status}
                  </span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{item.qty}x {item.name}</span>
                      <span>${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <span style={{ fontWeight: 'bold' }}>Total: ${order.total.toFixed(2)}</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {order.status === 'Pending' && (
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => handleUpdateStatus(order.id, 'Accepted')}
                      >
                        Accept
                      </button>
                    )}
                    {order.status === 'Accepted' && (
                      <button 
                        className="btn btn-primary btn-sm"
                        style={{ backgroundColor: '#10b981', borderColor: '#10b981' }}
                        onClick={() => handleUpdateStatus(order.id, 'Completed')}
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
