import { useState, useEffect, useContext } from 'react';
import { Clock, CheckCircle2, MessageSquare, Phone, MapPin } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import './PickupRequests.css';

const PickupRequests = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [user]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get('/requests/me');
      // Format backend response for the UI Map
      const formatted = res.data.data.map(req => ({
        id: req._id,
        food: req.donation?.title || 'Unknown Food',
        partner: user?.role === 'donor' ? (req.ngo?.name || 'NGO') : (req.donor?.name || 'Donor'),
        time: new Date(req.createdAt).toLocaleString(),
        status: req.status,
      }));
      setRequests(formatted);
    } catch (err) {
      console.error('Failed to fetch requests', err);
      setErrorMsg('Could not load pickup requests.');
    } finally {
      setLoading(false);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const acceptedRequests = requests.filter(r => r.status === 'accepted');

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.patch(`/requests/${id}/respond`, { status: newStatus });
      fetchRequests(); // Refresh the grid
    } catch (err) {
      console.error('Update failed', err);
      alert(err.response?.data?.error || 'Failed to update request');
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading Requests...</div>;

  return (
    <div className="container animate-fade-in">
      <div className="donations-header">
        <h1 className="donations-title">Pickup Requests</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Manage food logistics. Review incoming requests and track active pickups.</p>
        {errorMsg && <div style={{ color: 'red', marginTop: '1rem' }}>{errorMsg}</div>}
      </div>

      <div className="pickup-container">
        {/* Pending Column */}
        <div className="pickup-column animate-slide-up">
          <div className="pickup-column-header">
            <h2 className="pickup-column-title">
              <Clock size={20} color="var(--secondary)" /> 
              Pending Approval
            </h2>
            <span className="pickup-count">{pendingRequests.length}</span>
          </div>

          {pendingRequests.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>No pending requests.</p>
          ) : (
            pendingRequests.map(req => (
              <div key={req.id} className="pickup-card pending">
                <div className="pickup-header">
                  <div>
                    <h3 className="pickup-food">{req.food}</h3>
                    <div className="pickup-ngo">{user?.role === 'donor' ? 'Requested by' : 'Assigned to'} <strong>{req.partner}</strong></div>
                  </div>
                  <span className="badge badge-warning">Pending</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={16} /> Location available upon acceptance
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={16} /> {req.time}
                  </span>
                </div>

                {user?.role === 'donor' && (
                  <div className="pickup-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => handleStatusUpdate(req.id, 'declined')}>
                      Decline
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => handleStatusUpdate(req.id, 'accepted')}>
                      Approve Pickup
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Accepted Column */}
        <div className="pickup-column animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="pickup-column-header">
            <h2 className="pickup-column-title">
              <CheckCircle2 size={20} color="var(--primary)" /> 
              Accepted Pickups
            </h2>
            <span className="pickup-count">{acceptedRequests.length}</span>
          </div>

          {acceptedRequests.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>No scheduled pickups.</p>
          ) : (
            acceptedRequests.map(req => (
              <div key={req.id} className="pickup-card accepted">
                <div className="pickup-header">
                  <div>
                    <h3 className="pickup-food">{req.food}</h3>
                    <div className="pickup-ngo">{user?.role === 'donor' ? 'Assigned to' : 'Pickup from'} <strong>{req.partner}</strong></div>
                  </div>
                  <span className="badge badge-success">Scheduled</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={16} color="var(--primary)" /> <strong style={{ color: 'var(--text-main)' }}>{req.time}</strong>
                  </span>
                </div>

                <div className="pickup-actions">
                  <button className="btn btn-outline btn-sm" style={{ flex: 'none', width: 'auto' }}>
                    <MessageSquare size={16} />
                  </button>
                  <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto', flex: 'none', width: 'auto' }}>
                    Mark Completed
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PickupRequests;
