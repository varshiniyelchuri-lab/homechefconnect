import { Link } from 'react-router-dom';
import { LogIn, UserPlus, Heart, Utensils, ChefHat, Truck, ShieldCheck } from 'lucide-react';
import './Home.css';

export default function Home() {
  return (
    <div className="home-page">
      <div className="hero-shape-bg"></div>
      
      <section className="hero-section container">
        <div className="hero-content animate-fade-in">
          <h1 className="hero-title">
            <span className="text-black">HomeChef</span><br/>
            <span className="text-primary">Connect</span>
          </h1>
          
          <div className="hero-divider">
            <div className="line"></div>
            <Heart size={14} className="heart-icon" fill="var(--primary)" color="var(--primary)" />
            <div className="line-short"></div>
          </div>
          
          <h2 className="hero-subtitle">
            Homemade Food From<br/>Real Home Kitchens
          </h2>
          
          <p className="hero-description text-muted">
            Connect with amazing home chefs<br/>
            near you and enjoy delicious,<br/>
            hygienic & homemade food.
          </p>
          
          <div className="hero-buttons">
            <Link to="/auth" className="btn btn-primary hero-btn login-btn-large">
              <LogIn size={20} /> Login
            </Link>
            <Link to="/auth" className="btn btn-outline hero-btn register-btn-large">
              <UserPlus size={20} />
              <div className="btn-text">
                <span className="btn-title">Register</span>
                <span className="btn-sub">(User / Chef)</span>
              </div>
            </Link>
          </div>
        </div>
        
        <div className="hero-image-wrapper animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <img src="/assets/hero-illustration.png" alt="Mother Chef Cooking" className="hero-image" />
        </div>
      </section>

      <section className="features-container container animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="features-card">
          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <Utensils size={28} />
            </div>
            <div className="feature-text">
              <h4>Homemade Food</h4>
              <p>Fresh & hygienic home cooked meals</p>
            </div>
          </div>
          <div className="feature-divider"></div>
          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <ChefHat size={28} />
            </div>
            <div className="feature-text">
              <h4>Verified Home Chefs</h4>
              <p>Trusted & verified home chefs</p>
            </div>
          </div>
          <div className="feature-divider"></div>
          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <Truck size={28} />
            </div>
            <div className="feature-text">
              <h4>Quick Delivery</h4>
              <p>Fast delivery to your doorstep</p>
            </div>
          </div>
          <div className="feature-divider"></div>
          <div className="feature-item">
            <div className="feature-icon-wrapper">
              <ShieldCheck size={28} />
            </div>
            <div className="feature-text">
              <h4>Safe & Secure</h4>
              <p>100% safe and secure payment</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
