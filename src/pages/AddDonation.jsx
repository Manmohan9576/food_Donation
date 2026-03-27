import { useState, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle2, Clock, MapPin, Scale, Utensils, X } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import './AddDonation.css';

const AddDonation = () => {
  const { user } = useContext(AuthContext);
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const mapRef = useRef(null);
  const [mapCenter] = useState([37.7749, -122.4194]); // Default to SF or could use user location
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [manualAddress, setManualAddress] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const navigate = useNavigate();

  // Helper component to handle map clicks
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setSelectedLocation(e.latlng);
      },
    });

    // Fix for broken default leaflet marker icons in Vite
    const defaultIcon = new L.Icon({
      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });

    return selectedLocation === null ? null : (
      <Marker position={selectedLocation} icon={defaultIcon}></Marker>
    );
  };

  const handleAddressSearch = async () => {
    if (!manualAddress) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(manualAddress)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newLoc = { lat: parseFloat(lat), lng: parseFloat(lon) };
        setSelectedLocation(newLoc);
        if (mapRef.current) {
          mapRef.current.flyTo([newLoc.lat, newLoc.lng], 15);
        }
      } else {
        alert("Address not found on map. Please try a more specific address or click directly on the map.");
      }
    } catch (err) {
      console.error(err);
      alert("Error searching for address.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const dietaryTags = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Nut-Free', 'No Dairy'];

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const title = e.target.title?.value;
    const quantity = e.target.quantity?.value;
    const expiresIn = e.target.expiresIn?.value;

    if (!title || !quantity || !expiresIn) {
      setErrorMsg('Please fill out all required fields (Donation name, quantity, expiry).');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        title,
        quantity,
        expiresIn,
        dietaryTags: selectedTags,
        image: imagePreview
      };

      if (selectedLocation) {
        payload.location = {
          type: 'Point',
          coordinates: [selectedLocation.lng, selectedLocation.lat],
          formattedAddress: manualAddress || 'Selected from Map'
        };
      }

      await api.post('/donations', payload);
      navigate('/donor-dashboard');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.error || 'Failed to post donation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container add-donation-container animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="donations-title" style={{ marginBottom: '0.5rem' }}>Post a Donation</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Help reduce waste by listing your surplus food. It only takes a minute!</p>
      </div>

      <div className="form-card animate-slide-up">
        {errorMsg && <div style={{ color: 'white', background: 'var(--danger)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem', textAlign: 'center' }}>{errorMsg}</div>}
        <form onSubmit={handleSubmit} noValidate>
          {/* Photo Upload */}
          <div 
            className={`upload-area ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{ position: 'relative', overflow: 'hidden' }}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              style={{ display: 'none' }} 
            />
            {imagePreview ? (
              <div style={{ position: 'relative', width: '100%', height: '200px' }}>
                <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                <button 
                  type="button" 
                  onClick={(e) => { e.stopPropagation(); setImagePreview(null); }}
                  style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <UploadCloud size={48} className="upload-icon" />
                <h3 className="upload-text">Click to upload or drag and drop</h3>
                <p className="upload-hint">SVG, PNG, JPG or GIF (max. 5MB)</p>
              </>
            )}
          </div>

          <div className="form-grid">
            {/* Title */}
            <div className="input-group form-grid.full-width" style={{ gridColumn: '1 / -1' }}>
              <label className="input-label">What are you donating? *</label>
              <div style={{ position: 'relative' }}>
                <Utensils size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" name="title" className="input-field" placeholder="e.g. 50 Servings of Baked Ziti" style={{ width: '100%', paddingLeft: '2.75rem' }} />
              </div>
            </div>

            {/* Quantity */}
            <div className="input-group">
              <label className="input-label">Estimated Quantity *</label>
              <div style={{ position: 'relative' }}>
                <Scale size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" name="quantity" className="input-field" placeholder="e.g. 20 lbs or 50 meals" style={{ width: '100%', paddingLeft: '2.75rem' }} />
              </div>
            </div>

            {/* Expiry */}
            <div className="input-group">
              <label className="input-label">Consume By / Expires In *</label>
              <div style={{ position: 'relative' }}>
                <Clock size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" name="expiresIn" className="input-field" placeholder="e.g. Today at 5:00 PM" style={{ width: '100%', paddingLeft: '2.75rem' }} />
              </div>
            </div>

            {/* Location Map */}
            <div className="input-group form-grid.full-width" style={{ gridColumn: '1 / -1' }}>
              <label className="input-label">Pickup Location</label>
              
              {/* Manual Entry */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <MapPin size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Type an address to search, or click on the map" 
                    value={manualAddress}
                    onChange={(e) => setManualAddress(e.target.value)}
                    style={{ width: '100%', paddingLeft: '2.75rem' }} 
                  />
                </div>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={handleAddressSearch}
                  disabled={isSearching || !manualAddress}
                  style={{ whiteSpace: 'nowrap', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                >
                  {isSearching ? 'Searching...' : 'Search Map'}
                </button>
              </div>

              <div style={{ height: '300px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', zIndex: 0 }}>
                <MapContainer center={mapCenter} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%', zIndex: 1 }} ref={mapRef}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker />
                </MapContainer>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                {selectedLocation 
                  ? `Selected coordinates: ${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}` 
                  : 'Click on the map to drop a pin. If not selected, your profile default will be used.'}
              </p>
            </div>

            {/* Dietary Tags */}
            <div className="input-group form-grid.full-width" style={{ gridColumn: '1 / -1' }}>
              <label className="input-label">Dietary Notes (Select all that apply)</label>
              <div className="tag-selector">
                {dietaryTags.map(tag => (
                  <div 
                    key={tag}
                    className={`diet-tag ${selectedTags.includes(tag) ? 'selected' : ''}`}
                    onClick={() => toggleTag(tag)}
                  >
                    {selectedTags.includes(tag) && <CheckCircle2 size={16} />}
                    {tag}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Posting...' : 'Post Donation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDonation;
