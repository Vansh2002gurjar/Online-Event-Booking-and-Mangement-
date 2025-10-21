import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const EventDetail = ({ user }) => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/events/${id}`)
      .then(res => setEvent(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="container mx-auto p-4">Loading event details...</div>;
  }

  if (!event) {
    return <div className="container mx-auto p-4">Event not found.</div>;
  }

  return (
    <div className="container mx-auto p-8 max-w-6xl">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        {event.image && (
          <div className="aspect-video bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600">
            <img
              src={`${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`}
              alt={event.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                console.log('EventDetail image failed:', event.image);
                console.log('Full URL attempted:', `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`);
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        <div className={`${event.image ? 'p-8' : 'bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 p-8 text-white'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className={`text-4xl font-bold mb-2 ${event.image ? 'text-gray-800' : 'text-white'}`}>{event.title}</h1>
              <p className={`text-lg ${event.image ? 'text-gray-600' : 'text-blue-100'}`}>by {event.organizer.name}</p>
            </div>
            <div className="text-right">
              <div className={`px-4 py-2 rounded-full ${event.image ? 'bg-gray-100' : 'bg-white/20'}`}>
                <span className={`text-2xl font-bold ${event.image ? 'text-gray-800' : 'text-white'}`}>{new Date(event.date).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={`${event.image ? 'p-8' : 'p-8'}`}>
          <p className="text-gray-700 text-lg mb-8 leading-relaxed">{event.description}</p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <div className="lg:col-span-1">
              <div className="bg-gradient-to-br from-gray-50 to-blue-50 p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-4 text-gray-800">📍 Event Details</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">{event.location}</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">{new Date(event.date).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-medium">
                      {event.seats - event.bookedSeats.length === 0 ? (
                        <span className="text-red-600 font-bold">🏠 HOUSE FULL</span>
                      ) : (
                        `${event.seats - event.bookedSeats.length} / ${event.seats} seats available`
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-gradient-to-br from-gray-50 to-purple-50 p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-4 text-gray-800">🎭 Seat Layout</h3>
                <div className="bg-white p-4 rounded-xl shadow-inner">
                  <div className="grid grid-cols-10 gap-2 max-w-md mx-auto">
                    {event.seatLayout.flat().map((seat, index) => (
                      <div
                        key={index}
                        className={`w-10 h-10 border-2 rounded-lg text-sm font-bold flex items-center justify-center transition-all duration-200 ${
                          event.bookedSeats.includes(seat)
                            ? 'bg-red-500 border-red-600 text-white cursor-not-allowed'
                            : 'bg-green-400 border-green-500 text-white hover:bg-green-500 hover:scale-110 cursor-pointer'
                        }`}
                      >
                        {seat}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center mt-4 space-x-6 text-sm">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-green-400 rounded mr-2"></div>
                      <span>Available</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                      <span>Booked</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            {user && (
              <>
                {event.seats - event.bookedSeats.length === 0 ? (
                  <div className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold text-lg py-4 px-12 rounded-2xl inline-block shadow-2xl">
                    🏠 HOUSE FULL - No Seats Available
                  </div>
                ) : (
                  <Link
                    to={`/booking/${event._id}`}
                    className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 text-white font-bold text-lg py-4 px-12 rounded-2xl inline-block transform hover:scale-105 transition-all duration-200 shadow-2xl hover:shadow-3xl"
                  >
                    🚀 Book Your Seats Now
                  </Link>
                )}
              </>
            )}
            {!user && (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-2xl border border-yellow-200">
                <p className="text-yellow-800 mb-4">
                  Please <Link to="/login" className="text-blue-600 font-bold hover:underline">login</Link> to book tickets for this amazing event!
                </p>
                <Link
                  to="/login"
                  className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold py-3 px-8 rounded-xl inline-block transform hover:scale-105 transition-all duration-200 shadow-lg"
                >
                  Login to Book
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;