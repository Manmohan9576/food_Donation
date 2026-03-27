import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Users, CheckCircle, ChevronRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import './Dashboard.css';

const NgoDashboard = () => {
  const { user } = useContext(AuthContext);
  const [nearbyDonations, setNearbyDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Find food near the NGO's registered coordinates. If default [0,0], pass some dummy coords for demo
        let lng = user?.location?.coordinates?.[0] || 0;
        let lat = user?.location?.coordinates?.[1] || 0;
        
        // Demo fallback coords if 0,0
        if (lng === 0 && lat === 0) {
           lng = -122.4194;
           lat = 37.7749;
        }

        const res = await api.get(`/donations/nearby?lng=${lng}&lat=${lat}&distance=50`);
        setNearbyDonations(res.data.data.slice(0, 5));
      } catch (err) {
        console.error('Failed to fetch nearby donations', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading dashboard...</div>;

  return (
    <div className="container animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Welcome, {user?.name || 'NGO Partner'}! 🏢</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here are the latest food rescues available nearby.</p>
        </div>
        <Link to="/donations" className="btn btn-primary">
          <Search size={20} /> Find Food
        </Link>
      </div>

      <div className="stats-grid">
        <div className="card stat-card animate-slide-up">
          <div className="stat-icon primary">
            <Users size={28} />
          </div>
          <div className="stat-details">
            <span className="stat-value">5,200</span>
            <span className="stat-label">People Fed</span>
          </div>
        </div>
        <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-icon info">
            <CheckCircle size={28} />
          </div>
          <div className="stat-details">
            <span className="stat-value">340</span>
            <span className="stat-label">Successful Pickups</span>
          </div>
        </div>
        <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="stat-icon secondary">
            <MapPin size={28} />
          </div>
          <div className="stat-details">
            <span className="stat-value">3</span>
            <span className="stat-label">Active Missions</span>
          </div>
        </div>
      </div>

      <div className="dashboard-section animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <div className="section-header-sm">
          <h3>Urgent Available Nearby</h3>
          <Link to="/donations" style={{ color: 'var(--primary)', fontWeight: '500', display: 'flex', alignItems: 'center' }}>
            View Map <ChevronRight size={16} />
          </Link>
        </div>
        <div className="activity-list">
          {nearbyDonations.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--card-bg)', borderRadius: '1rem', border: '1px solid var(--border-color)' }}>
                No active food donations found nearby right now. Check back later!
              </div>
          ) : nearbyDonations.map((donation) => (
            <div key={donation._id} className="activity-item">
              <div className="activity-info">
                <div className="activity-details">
                  <h4>{donation.title}</h4>
                  <div className="activity-meta">
                    <span>{donation.donor?.name || 'Local Donor'}</span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={12} /> {donation.location?.formattedAddress || 'Nearby Area'}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.25rem' }}>{donation.quantity}</div>
                <span className="status-badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
                  Expires in {donation.expiresIn}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NgoDashboard;
