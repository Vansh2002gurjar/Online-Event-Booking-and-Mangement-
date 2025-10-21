import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Register = ({ login }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setFormData({
      ...formData,
      role: role === 'organizer' ? 'organizer' : 'user',
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Send registration data with selected role
      const registrationData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      };

      const res = await axios.post('/api/auth/register', registrationData);
      login(res.data.user, res.data.token);
    } catch (error) {
      setError(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Role selection step
  if (!showForm) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-2xl border border-gray-100">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              🎪 Join EventHub
            </h1>
            <p className="text-gray-600">Choose your account type to get started</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Attendee Option */}
            <div
              onClick={() => handleRoleSelect('user')}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-6 cursor-pointer hover:border-blue-400 hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <div className="text-center">
                <div className="text-6xl mb-4">🎫</div>
                <h3 className="text-2xl font-bold text-blue-900 mb-2">Event Attendee</h3>
                <p className="text-blue-700 mb-4">Discover and book amazing events, manage your bookings, and enjoy seamless event experiences.</p>
                <div className="bg-blue-500 text-white px-6 py-2 rounded-full font-semibold">
                  Join as Attendee
                </div>
              </div>
            </div>

            {/* Organizer Option */}
            <div
              onClick={() => handleRoleSelect('organizer')}
              className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6 cursor-pointer hover:border-purple-400 hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <div className="flex flex-col justify-between text-center">
                <div className="text-6xl mb-4">🎪</div>
                <h3 className="text-2xl font-bold text-purple-900 mb-2">Event Organizer</h3>
                <p className="text-purple-700 mb-4">Create and manage events, track registrations, earn money and build your event community.</p>
                <div className="bg-purple-500 text-white px-100 py-2 rounded-full font-semibold">
                  Join as Organizer
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-green-600 font-bold hover:text-emerald-600 hover:underline transition-colors duration-200">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Registration form step
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md border border-gray-100">
        <div className="text-center mb-6">
          <button
            onClick={() => setShowForm(false)}
            className="mb-4 text-gray-500 hover:text-gray-700 flex items-center"
          >
            ← Back to role selection
          </button>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            🎪 Complete Registration
          </h1>
          <p className="text-gray-600">
            Registering as: <span className="font-semibold text-green-600">
              {selectedRole === 'organizer' ? 'Event Organizer' : 'Event Attendee'}
            </span>
          </p>
        </div>

        {error && (
          <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-4 rounded-2xl mb-6 shadow-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-3" htmlFor="name">
              👤 Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="shadow-lg border-2 border-gray-200 rounded-xl w-full py-4 px-4 text-gray-700 leading-tight focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 bg-gray-50 focus:bg-white"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-bold mb-3" htmlFor="email">
              📧 Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="shadow-lg border-2 border-gray-200 rounded-xl w-full py-4 px-4 text-gray-700 leading-tight focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 bg-gray-50 focus:bg-white"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-bold mb-3" htmlFor="password">
              🔒 Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="shadow-lg border-2 border-gray-200 rounded-xl w-full py-4 px-4 text-gray-700 leading-tight focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 bg-gray-50 focus:bg-white"
              placeholder="Create a strong password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-bold py-4 px-4 rounded-2xl focus:outline-none focus:shadow-outline transform transition-all duration-200 shadow-2xl ${
              loading
                ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 text-white hover:scale-105 hover:shadow-3xl'
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Creating account...
              </div>
            ) : (
              `🎉 Create ${selectedRole === 'organizer' ? 'Organizer' : 'Attendee'} Account`
            )}
          </button>
        </form>

        <div className="text-center mt-8">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-green-600 font-bold hover:text-emerald-600 hover:underline transition-colors duration-200">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;