import { useState, useContext } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Donations', path: '/donations' }
  ];

  if (user) {
    if (user.role === 'donor') {
      navItems.push({ name: 'Donor Dashboard', path: '/donor-dashboard' });
    } else if (user.role === 'ngo') {
      navItems.push({ name: 'NGO Dashboard', path: '/ngo-dashboard' });
      navItems.push({ name: 'Pickup Requests', path: '/pickup-requests' });
    } else if (user.role === 'admin') {
      navItems.push({ name: 'Admin Dashboard', path: '/admin' });
    }
  }

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-brand">
          <Leaf className="navbar-icon" size={28} />
          FeedEco
        </Link>

        {/* Desktop Links */}
        <div className="navbar-links">
          {navItems.map((item) => (
            <NavLink 
              key={item.name} 
              to={item.path} 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.name}
            </NavLink>
          ))}
        </div>

        {/* Actions Desktop */}
        <div className="navbar-actions">
          {user ? (
            <>
              <span style={{ marginRight: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Hi, {user.name}
              </span>
              <button onClick={handleLogout} className="btn btn-outline" style={{ display: 'none', padding: '0.5rem' }} id="desktop-login" title="Logout">
                <LogOut size={20} />
              </button>
              {user.role === 'donor' && (
                <Link to="/add-donation" className="btn btn-primary" style={{ display: 'none' }} id="desktop-donate">
                  Donate Food
                </Link>
              )}
            </>
          ) : (
            <Link to="/auth" className="btn btn-outline" style={{ display: 'none' }} id="desktop-login">
              Login / Register
            </Link>
          )}
          <style>{`
            @media (min-width: 768px) {
              #desktop-login, #desktop-donate { display: inline-flex !important; }
            }
          `}</style>
          
          <button className="mobile-menu-btn" onClick={toggleMobileMenu}>
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
        {navItems.map((item) => (
          <NavLink 
            key={item.name} 
            to={item.path} 
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {item.name}
          </NavLink>
        ))}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          {user ? (
            <>
              <button onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
              {user.role === 'donor' && (
                <Link to="/add-donation" className="btn btn-primary" onClick={() => setIsMobileMenuOpen(false)}>
                  Donate Food
                </Link>
              )}
            </>
          ) : (
            <Link to="/auth" className="btn btn-outline" onClick={() => setIsMobileMenuOpen(false)}>
              Login / Register
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
