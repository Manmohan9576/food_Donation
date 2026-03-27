import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import RootLayout from './components/RootLayout';
import Home from './pages/Home';
import Auth from './pages/Auth';
import DonorDashboard from './pages/DonorDashboard';
import NgoDashboard from './pages/NgoDashboard';
import AdminDashboard from './pages/AdminDashboard';
import DonationList from './pages/DonationList';
import AddDonation from './pages/AddDonation';
import PickupRequests from './pages/PickupRequests';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Home />} />
          <Route path="auth" element={<Auth />} />
          <Route path="donor-dashboard" element={<DonorDashboard />} />
          <Route path="ngo-dashboard" element={<NgoDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="donations" element={<DonationList />} />
          <Route path="add-donation" element={<AddDonation />} />
          <Route path="pickup-requests" element={<PickupRequests />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
