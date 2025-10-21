import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Header from './components/Header';
import Home from './pages/Home';
import EventDetail from './pages/EventDetail';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import OrganizerDashboard from './pages/OrganizerDashboard';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import Register from './pages/Register';

// Role-based route components
const OrganizerRoutes = ({ user }) => {
  return (
    <OrganizerDashboard user={user} />
  );
};

const AdminRoutes = ({ user }) => {
  return (
    <AdminPanel user={user} />
  );
};

axios.defaults.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
console.log('🚀 App initialized with baseURL:', axios.defaults.baseURL);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      const verifyToken = async () => {
        try {
          const res = await axios.get('/api/auth/me');
          setUser(res.data);
        } catch (error) {
          // Only remove token if it's actually invalid (401)
          if (error.response?.status === 401) {
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
            setUser(null);
          }
          // For network errors or other issues, keep the token and user logged in
        } finally {
          setLoading(false);
        }
      };

      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const login = (userData, token) => {
    console.log('🔐 User logging in:', userData.name);
    console.log('🎫 Token received:', token ? 'Present' : 'Missing');
    setUser(userData);
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    console.log('💾 Token stored in localStorage');
    console.log('🔑 Authorization header set');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header user={user} logout={logout} />
      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/event/:id" element={<EventDetail user={user} />} />
          <Route path="/booking/:id" element={user ? <Booking user={user} /> : <Navigate to="/login" />} />
          <Route path="/my-bookings" element={user ? <MyBookings user={user} /> : <Navigate to="/login" />} />
          <Route path="/organizer" element={user?.role === 'organizer' ? <OrganizerRoutes user={user} /> : <Navigate to={user?.role === 'admin' ? '/admin' : '/'} />} />
          <Route path="/organizer/*" element={user?.role === 'organizer' ? <OrganizerRoutes user={user} /> : <Navigate to={user?.role === 'admin' ? '/admin' : '/'} />} />
          <Route path="/admin" element={user?.role === 'admin' ? <AdminRoutes user={user} /> : <Navigate to={user?.role === 'organizer' ? '/organizer' : '/'} />} />
          <Route path="/admin/*" element={user?.role === 'admin' ? <AdminRoutes user={user} /> : <Navigate to={user?.role === 'organizer' ? '/organizer' : '/'} />} />
          <Route path="/login" element={!user ? <Login login={login} /> : <Navigate to={user.role === 'organizer' ? '/organizer' : user.role === 'admin' ? '/admin' : '/'} />} />
          <Route path="/register" element={!user ? <Register login={login} /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

