import { Link } from 'react-router-dom';
import { Utensils, HeartHandshake, Truck, ArrowRight } from 'lucide-react';
import './Home.css';

const Home = () => {
  return (
    <div className="container home-page animate-fade-in">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title animate-slide-up">Zero Food Waste.<br />Maximum Impact.</h1>
          <p className="hero-subtitle animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Connect your surplus food with local NGOs instantly. 
            Join the movement to feed communities and heal the planet.
          </p>
          <div className="hero-actions animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/add-donation" className="btn hero-btn-primary">
              Donate Food <Utensils size={20} />
            </Link>
            <Link to="/donations" className="btn hero-btn-secondary">
              Find Food
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section>
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">A seamless process from excess to access</p>
        </div>
        <div className="features-grid">
          <div className="card feature-card">
            <div className="feature-icon-wrapper">
              <Utensils size={32} />
            </div>
            <h3 className="feature-title">1. List Surplus Food</h3>
            <p className="feature-desc">Restaurants and individuals list their excess, perfectly good food in seconds.</p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon-wrapper">
              <HeartHandshake size={32} />
            </div>
            <h3 className="feature-title">2. Get Matched</h3>
            <p className="feature-desc">Local NGOs and shelters receive instant notifications and claim the donation.</p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon-wrapper">
              <Truck size={32} />
            </div>
            <h3 className="feature-title">3. Fast Pickup</h3>
            <p className="feature-desc">Volunteers coordinate and pick up the food while it's still fresh and nutritious.</p>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="impact-section">
        <div className="section-header">
          <h2 className="section-title">Our Combined Impact</h2>
          <p className="section-subtitle">Real numbers, real people helped</p>
        </div>
        <div className="impact-grid">
          <div className="impact-stat">
            <span className="impact-number">12.5k</span>
            <span className="impact-label">Meals Rescued</span>
          </div>
          <div className="impact-stat">
            <span className="impact-number">450+</span>
            <span className="impact-label">Active Donors</span>
          </div>
          <div className="impact-stat">
            <span className="impact-number">85</span>
            <span className="impact-label">Partner NGOs</span>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <h2 className="cta-title">Ready to make a difference?</h2>
        <p style={{ fontSize: '1.25rem', opacity: 0.9 }}>Whether you have food to give or mouths to feed, there's a place for you here.</p>
        <Link to="/auth" className="btn cta-btn">
          Join FeedEco Today <ArrowRight size={20} />
        </Link>
      </section>
    </div>
  );
};

export default Home;
