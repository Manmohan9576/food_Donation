import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-logo">
              <Leaf size={24} />
              FeedEco
            </div>
            <p className="footer-desc">
              Connecting surplus food from donors to NGOs in real-time, working towards a world with zero food waste.
            </p>
          </div>

          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/donations">Available Donations</Link></li>
              <li><Link to="/add-donation">Donate Food</Link></li>
              <li><Link to="/pickup-requests">Pickup Requests</Link></li>
            </ul>
          </div>

          <div className="footer-links">
            <h4>Contact Us</h4>
            <ul>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                <Mail size={16} /> support@feedeco.org
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                <Phone size={16} /> +1 (555) 123-4567
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                <MapPin size={16} /> 123 Green Ave, Eco City
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} FeedEco Platform. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
