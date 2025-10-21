import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyBookings = ({ user }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get('/api/bookings');
        setBookings(res.data);
      } catch (error) {
        console.error('Error fetching bookings:', error);
        setError('Failed to load bookings. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchBookings();
    }
  }, [user]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center min-h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 max-w-6xl">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 p-8 text-white">
          <h1 className="text-4xl font-bold mb-2">🎫 My Bookings</h1>
          <p className="text-blue-100 text-lg">View all your ticket bookings</p>
        </div>

        <div className="p-8">
          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎭</div>
              <h2 className="text-2xl font-bold text-gray-700 mb-2">No Bookings Yet</h2>
              <p className="text-gray-500 mb-6">You haven't booked any tickets yet. Browse events to get started!</p>
              <a
                href="/"
                className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 px-8 rounded-2xl hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200"
              >
                Browse Events
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {bookings.map((booking) => (
                <div key={booking._id} className="bg-gradient-to-br from-gray-50 to-blue-50 p-6 rounded-2xl border border-gray-200">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-3">
                        {booking.event.image && (
                          <div className="w-16 h-16 rounded-lg overflow-hidden mr-4 bg-gradient-to-br from-blue-500 to-purple-600">
                            <img
                              src={`${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${booking.event.image}`}
                              alt={booking.event.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                console.log('MyBookings image failed:', booking.event.image);
                                console.log('Full URL attempted:', `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${booking.event.image}`);
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                        <h3 className="text-2xl font-bold text-gray-800 mr-3">{booking.event.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          booking.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {booking.status === 'confirmed' ? '✓ Confirmed' : '✗ Cancelled'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-gray-600 mb-1">📅 Event Date & Time</p>
                          <p className="font-semibold text-gray-800">
                            {formatDate(booking.event.date)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">📍 Location</p>
                          <p className="font-semibold text-gray-800">{booking.event.location}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-gray-600 mb-1">🎫 Seats Booked</p>
                          <div className="flex flex-wrap gap-2">
                            {booking.seats.map((seat, index) => (
                              <span
                                key={index}
                                className="inline-block bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold py-2 px-4 rounded-lg text-sm"
                              >
                                {seat}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">💰 Total Amount</p>
                          <p className="text-2xl font-bold text-green-600">
                            ₹{booking.seats.length * 150}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-gray-600 mb-1">🆔 Ticket ID</p>
                          <p className="font-mono text-sm bg-gray-100 p-2 rounded-lg">{booking.ticketId}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">📅 Booking Date</p>
                          <p className="font-semibold text-gray-800">
                            {formatDate(booking.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 lg:mt-0 lg:ml-8">
                      <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-4 rounded-xl border-2 border-green-200">
                        <div className="text-center">
                          <div className="text-sm text-gray-600 mb-1">Price per seat</div>
                          <div className="text-2xl font-bold text-green-600">₹150</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyBookings;