import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Users, AlertTriangle, CheckCircle, Trash2, Database, ShieldAlert } from 'lucide-react';
import api from '../api';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (userId, currentStatus) => {
    try {
      await api.patch(`/admin/users/${userId}/verify`, { isVerified: !currentStatus });
      fetchAdminData(); // Refresh list
    } catch (err) {
      console.error('Verification failed', err);
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
      await api.patch(`/admin/users/${userId}/status`, { accountStatus: newStatus });
      fetchAdminData();
    } catch (err) {
      console.error('Status toggle failed', err);
    }
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you absolutely sure you want to delete this user? This cannot be undone.')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        fetchAdminData();
      } catch (err) {
        console.error('Delete failed', err);
      }
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading admin portal...</div>;

  return (
    <div className="container animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Platform Administration 👑</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome, {user?.name}. Manage users, moderate accounts, and view platform metrics.</p>
        </div>
      </div>

      {stats && (
        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          <div className="card stat-card">
            <div className="stat-icon primary">
              <Users size={28} />
            </div>
            <div className="stat-details">
              <span className="stat-value">{stats.users.totalUsers}</span>
              <span className="stat-label">Total Users ({stats.users.totalDonors} Donors, {stats.users.totalNgos} NGOs)</span>
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-icon info">
              <Database size={28} />
            </div>
            <div className="stat-details">
              <span className="stat-value">{stats.donations.totalDonations}</span>
              <span className="stat-label">All-Time Donations</span>
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-icon secondary">
              <CheckCircle size={28} />
            </div>
            <div className="stat-details">
              <span className="stat-value">{stats.donations.completedDonations}</span>
              <span className="stat-label">Completed Drops</span>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-section card">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert size={20} className="text-primary" /> Active User Directory
        </h3>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '1rem' }}>Name</th>
                <th style={{ padding: '1rem' }}>Email</th>
                <th style={{ padding: '1rem' }}>Role</th>
                <th style={{ padding: '1rem' }}>Verification</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>{u.name}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{u.role}</td>
                  <td style={{ padding: '1rem' }}>
                    <span 
                      style={{ cursor: 'pointer', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: u.isVerified ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: u.isVerified ? 'var(--primary)' : 'var(--secondary)' }}
                      onClick={() => handleVerify(u._id, u.isVerified)}
                    >
                      {u.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span 
                      style={{ cursor: 'pointer', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: u.accountStatus === 'active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: u.accountStatus === 'active' ? 'var(--primary)' : 'var(--danger)' }}
                      onClick={() => handleStatusToggle(u._id, u.accountStatus)}
                    >
                      {u.accountStatus.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                     <button 
                       onClick={() => handleDelete(u._id)}
                       style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.5rem' }} 
                       title="Delete User"
                     >
                       <Trash2 size={18} />
                     </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
