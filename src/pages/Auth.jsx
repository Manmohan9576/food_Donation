import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Building, Shield } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './Auth.css';

const Auth = () => {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'
  const [role, setRole] = useState('donor'); // 'donor' or 'ngo'
  const [errorMsg, setErrorMsg] = useState('');
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const email = e.target.email.value;
    const password = e.target.password.value;
    
    const res = await login(email, password);
    if (res.success) {
      navigate(res.role === 'donor' ? '/donor-dashboard' : (res.role === 'admin' ? '/admin' : '/ngo-dashboard'));
    } else {
      setErrorMsg(res.error);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const name = e.target.name.value;
    const email = e.target.email.value;
    const password = e.target.password.value;

    const res = await register({ name, email, password, role });
    if (res.success) {
      navigate(res.role === 'donor' ? '/donor-dashboard' : '/ngo-dashboard');
    } else {
      setErrorMsg(res.error);
    }
  };

  return (
    <div className="container auth-container animate-fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Welcome to FeedEco</h1>
          <p className="auth-subtitle">Join us in fighting food waste.</p>
        </div>

        <div className="auth-tabs">
          <div 
            className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => setActiveTab('login')}
          >
            Login
          </div>
          <div 
            className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => setActiveTab('register')}
          >
            Register
          </div>
        </div>

        <div className="auth-form animate-slide-up" key={activeTab}>
          {errorMsg && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{errorMsg}</div>}
          {activeTab === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="input-group">
                <label className="input-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="email" name="email" placeholder="you@example.com" className="input-field" style={{ width: '100%', paddingLeft: '2.75rem' }} required />
                </div>
              </div>
              
              <div className="input-group">
                <label className="input-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="password" name="password" placeholder="••••••••" className="input-field" style={{ width: '100%', paddingLeft: '2.75rem' }} required />
                </div>
              </div>

              <div style={{ textAlign: 'right', marginBottom: '1.5rem' }}>
                <a href="#" style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: '500' }}>Forgot password?</a>
              </div>

              <button type="submit" className="btn btn-primary auth-btn">
                Log In
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="input-group">
                <label className="input-label">I am a...</label>
                <div className="role-selector">
                  <div 
                    className={`role-option ${role === 'donor' ? 'active' : ''}`}
                    onClick={() => setRole('donor')}
                  >
                    <User size={24} style={{ margin: '0 auto 0.5rem' }} />
                    <div style={{ fontSize: '0.875rem' }}>Food Donor</div>
                  </div>
                  <div 
                    className={`role-option ${role === 'ngo' ? 'active' : ''}`}
                    onClick={() => setRole('ngo')}
                  >
                    <Building size={24} style={{ margin: '0 auto 0.5rem' }} />
                    <div style={{ fontSize: '0.875rem' }}>NGO / Shelter</div>
                  </div>
                  <div 
                    className={`role-option ${role === 'admin' ? 'active' : ''}`}
                    onClick={() => setRole('admin')}
                  >
                    <Shield size={24} style={{ margin: '0 auto 0.5rem' }} />
                    <div style={{ fontSize: '0.875rem' }}>Admin</div>
                  </div>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">
                  {role === 'donor' ? 'Full Name or Restaurant Name' : role === 'ngo' ? 'Organization Name' : 'Admin Name'}
                </label>
                <input type="text" name="name" placeholder={role === 'donor' ? "John Doe" : role === 'ngo' ? "City Food Bank" : "Admin"} className="input-field" style={{ width: '100%' }} required />
              </div>

              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input type="email" name="email" placeholder="you@example.com" className="input-field" style={{ width: '100%' }} required />
              </div>
              
              <div className="input-group">
                <label className="input-label">Password</label>
                <input type="password" name="password" placeholder="Create a strong password" className="input-field" style={{ width: '100%' }} required />
              </div>

              <button type="submit" className="btn btn-primary auth-btn">
                Create Account
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
