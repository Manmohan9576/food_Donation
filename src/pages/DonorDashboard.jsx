import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Package, Clock, TrendingUp, ChevronRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import './Dashboard.css';

const DonorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [recentDonations, setRecentDonations] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/donations/me');
        const donations = res.data.data;
        
        setRecentDonations(donations.slice(0, 5)); // First 5
        
        const total = donations.length;
        const pending = donations.filter(d => d.status === 'available' || d.status === 'accepted').length;
        const completed = donations.filter(d => d.status === 'completed').length;
        
        setStats({ total, pending, completed });
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading dashboard...</div>;

  return (
    <div className="container animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Welcome back, {user?.name || 'Donor'}! 👋</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here's your impact overview and recent activities.</p>
        </div>
        <Link to="/add-donation" className="btn btn-primary">
          <Plus size={20} /> New Donation
        </Link>
      </div>

      <div className="stats-grid">
        <div className="card stat-card animate-slide-up">
          <div className="stat-icon primary">
            <Package size={28} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Donations</span>
          </div>
        </div>
        <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-icon info">
            <TrendingUp size={28} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">Completed Drops</span>
          </div>
        </div>
        <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="stat-icon secondary">
            <Clock size={28} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">Active/Pending</span>
          </div>
        </div>
      </div>

      <div className="dashboard-section animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <div className="section-header-sm">
          <h3>Recent Donations</h3>
          <Link to="/donations" style={{ color: 'var(--primary)', fontWeight: '500', display: 'flex', alignItems: 'center' }}>
            View All <ChevronRight size={16} />
          </Link>
        </div>
        <div className="activity-list">
          {recentDonations.length === 0 ? (
             <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--card-bg)', borderRadius: '1rem', border: '1px solid var(--border-color)' }}>
               No donations found.
             </div>
          ) : recentDonations.map((donation) => (
            <div key={donation._id} className="activity-item">
              <div className="activity-info">
                <div className="activity-details">
                  <h4>{donation.title}</h4>
                  <div className="activity-meta">
                    <span>{donation.quantity}</span>
                    <span>•</span>
                    <span>{new Date(donation.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div>
                <span className={`status-badge status-${donation.status}`}>
                  {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;
