import { useState, useEffect, useContext } from 'react';
import { Search, MapPin, Clock, Scale, Heart } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import './DonationList.css';

const DonationList = () => {
  const { user } = useContext(AuthContext);
  const [activeFilter, setActiveFilter] = useState('All');
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const filters = ['All', 'Produce', 'Prepared Means', 'Bakery', 'Dairy', 'Urgent'];

  useEffect(() => {
    fetchDonations();
  }, [user]);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      let lng = user?.location?.coordinates?.[0] !== undefined ? user.location.coordinates[0] : 0;
      let lat = user?.location?.coordinates?.[1] !== undefined ? user.location.coordinates[1] : 0;

      const res = await api.get(`/donations/nearby?lng=${lng}&lat=${lat}&distance=10000`);
      setDonations(res.data.data);
    } catch (err) {
      console.error('Failed to fetch donations', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (donationId) => {
    if (!user) {
      setErrorMsg('You must be logged in to claim food. Please Login/Register.');
      return;
    }
    if (user.role !== 'ngo') {
      setErrorMsg('Only NGOs can claim food donations.');
      return;
    }

    try {
      setClaiming(donationId);
      setErrorMsg('');
      await api.post('/requests', { donation: donationId });
      alert('Donation successfully claimed! The donor has been notified.');
      fetchDonations(); // Refresh the list
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.error || 'Failed to claim donation');
    } finally {
      setClaiming(null);
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Finding local food rescues...</div>;

  return (
    <div className="container animate-fade-in">
      <div className="donations-header">
        <h1 className="donations-title">Available Donations</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Find fresh surplus food nearby to help feed your community.</p>
      </div>

      <div className="donations-controls">
        <div className="search-bar">
          <Search className="search-icon" size={20} />
          <input type="text" className="search-input" placeholder="Search by food type, donor, or location..." />
        </div>

        <div className="filter-pills">
          {filters.map((filter) => (
            <button
              key={filter}
              className={`filter-pill ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && <div style={{ color: 'white', background: 'var(--danger)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem', textAlign: 'center' }}>{errorMsg}</div>}

      <div className="donations-grid">
        {donations.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', gridColumn: '1 / -1', color: 'var(--text-muted)' }}>
             No available donations matching your search area.
          </div>
        ) : donations.map((donation, index) => (
          <div key={donation._id} className="card donation-card animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="donation-image-wrapper">
              {donation.image ? (
                <img src={donation.image} alt={donation.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
              ) : (
                <img src="https://images.unsplash.com/photo-1593113592332-6019b88950d8?auto=format&fit=crop&w=800&q=80" alt="Surplus Food Selection" style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
              )}
            </div>
            
            <div className="donation-content">
              <div className="donation-header">
                <h3 className="donation-title">{donation.title}</h3>
                <div className="donation-distance">
                  <MapPin size={16} color="var(--primary)" />
                  {donation.location?.formattedAddress || 'Local Area'}
                </div>
              </div>
              <p className="donation-donor">by {donation.donor?.name || 'Local Donor'}</p>

              <div className="donation-meta">
                <div className="meta-item">
                  <Scale size={16} color="var(--primary)" />
                  {donation.quantity}
                </div>
                <div className="meta-item">
                  <Clock size={16} color="var(--primary)" />
                  {donation.expiresIn}
                </div>
              </div>

              <div className="donation-actions">
                <button 
                  className="btn btn-primary claim-btn" 
                  onClick={() => handleClaim(donation._id)}
                  disabled={claiming === donation._id}
                >
                  <Heart size={18} /> {claiming === donation._id ? 'Claiming...' : 'Claim Donation'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DonationList;
