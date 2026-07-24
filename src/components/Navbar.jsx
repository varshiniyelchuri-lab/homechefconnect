import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Menu, LogOut, ChefHat } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { cartCount } = useCart();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container nav-container">
        <Link to="/" className="brand-logo">
          <ChefHat size={32} className="text-primary logo-icon-svg" />
          <div className="logo-text-block">
            <span className="logo-text-top">HomeChef</span>
            <span className="logo-text-bottom text-primary">Connect</span>
          </div>
        </Link>

        <ul className="nav-links">
          <li><Link to="/" className="nav-link active-pill">Home</Link></li>
          {user && (
            <>
              <li><Link to={user.role === 'cook' ? '/cook-dashboard' : '/dashboard'} className="nav-link">Dashboard</Link></li>
              <li><Link to="/chat" className="nav-link">Messages</Link></li>
            </>
          )}
        </ul>

        <div className="nav-actions">
          <Link to="/cart" className="icon-btn cart-icon" title="Cart">
            <ShoppingCart size={22} />
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </Link>
          
          <div className="auth-buttons">
            {user ? (
              <button onClick={logout} className="btn btn-outline nav-btn" style={{ cursor: 'pointer' }}>
                <LogOut size={16} /> Logout
              </button>
            ) : (
              <>
                <Link to="/auth?mode=login" className="btn btn-outline nav-btn">
                  Login
                </Link>
                <Link to="/auth?mode=register" className="btn btn-primary nav-btn">
                  Register
                </Link>
              </>
            )}
          </div>

          <button className="mobile-menu-btn icon-btn">
            <Menu size={24} />
          </button>
        </div>
      </div>
    </nav>
  );
}
