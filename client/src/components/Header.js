import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Header = ({ user, logout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white shadow-2xl backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-6 flex justify-between items-center">
        <Link
          to={user ? (user.role === 'organizer' ? '/organizer' : user.role === 'admin' ? '/admin' : '/') : '/'}
          className="text-3xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent hover:from-blue-100 hover:to-white transition-all duration-300"
        >
          🎫 EventHub
        </Link>
        <nav className="flex items-center space-x-6">
          {(!user || (user && user.role === 'user')) && (
            <Link to="/" className="hover:text-blue-200 hover:scale-105 transition-all duration-200 font-medium">Home</Link>
          )}
          {user ? (
            <>
              {user.role === 'user' && (
                <Link to="/my-bookings" className="hover:text-blue-200 hover:scale-105 transition-all duration-200 font-medium">My Bookings</Link>
              )}
              {user.role === 'organizer' && (
                <Link to="/organizer" className="hover:text-blue-200 hover:scale-105 transition-all duration-200 font-medium">Dashboard</Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:text-blue-200 hover:scale-105 transition-all duration-200 font-medium">Admin Panel</Link>
              )}
              <div className="flex items-center space-x-3 bg-white/10 rounded-full px-4 py-2 backdrop-blur-sm">
                <span className="text-sm font-medium">Welcome, {user.name}</span>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <button
                onClick={handleLogout}
                className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 px-6 py-2 rounded-full font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-blue-200 hover:scale-105 transition-all duration-200 font-medium">Login</Link>
              <Link to="/register" className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 px-6 py-2 rounded-full font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;