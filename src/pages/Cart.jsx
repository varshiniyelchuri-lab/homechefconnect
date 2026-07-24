import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import * as db from '../db';
import './Cart.css';

export default function Cart() {
  const { cart: cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const deliveryFee = 3.99;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!user) {
      alert("Please login to place an order.");
      return;
    }
    if (cartItems.length === 0) return;

    setLoading(true);
    try {
      // Group items by chef (simplistic logic: take the first chefId as the main one if mixed)
      const chefId = cartItems[0].chefId;
      const chefName = cartItems[0].chefName || 'Unknown Chef';

      const orderData = {
        userId: user.uid,
        userName: user.name || user.email,
        chefId,
        chefName,
        items: cartItems,
        total,
        status: 'Pending',
      };

      await db.addOrder(orderData);

      clearCart();
      alert("Order placed successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to place order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cart-page container" style={{ paddingTop: '100px', paddingBottom: '4rem' }}>
      <h1 className="page-title animate-fade-in">Your Cart</h1>
      
      {cartItems.length === 0 ? (
        <div className="card text-center" style={{marginTop: '2rem', padding: '3rem'}}>
          <p className="text-muted">Your cart is empty.</p>
        </div>
      ) : (
        <div className="cart-layout animate-fade-in">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item-card">
                <img src={item.image} alt={item.name} className="cart-item-image" />
                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p className="cart-item-price">${item.price.toFixed(2)}</p>
                  {item.chefName && <p className="text-muted" style={{fontSize: '0.8rem'}}>by {item.chefName}</p>}
                </div>
                <div className="cart-item-actions">
                  <div className="qty-control">
                    <button className="qty-btn-sm" onClick={() => updateQuantity(item.id, -1)}><Minus size={14} /></button>
                    <span>{item.qty}</span>
                    <button className="qty-btn-sm" onClick={() => updateQuantity(item.id, 1)}><Plus size={14} /></button>
                  </div>
                  <button className="remove-btn" onClick={() => removeFromCart(item.id)}><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row total-row">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            
            <button 
              className="btn btn-primary checkout-btn" 
              onClick={handleCheckout} 
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
