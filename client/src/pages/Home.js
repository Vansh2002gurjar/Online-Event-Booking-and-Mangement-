import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/events')
      .then(res => setEvents(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="container mx-auto p-4">Loading events...</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="text-center mb-12">
       
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
           🎪 Upcoming Events
        </h1>
      
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Discover amazing events and book your seats with our seamless booking experience
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {events.map(event => (
          <div key={event._id} className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden transform hover:-translate-y-2 transition-all duration-300 border border-gray-100">
            <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 relative">
              {event.image ? (
                <img
                  src={`${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`}
                  alt={event.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    console.log('Home page image failed:', event.image);
                    console.log('Full URL attempted:', `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`);
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}

              {/* Fallback or overlay */}
              <div className={`w-full h-full flex items-center justify-center ${event.image ? 'absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300' : ''}`}>
                {!event.image && (
                  <div className="text-center text-white">
                    <div className="text-4xl mb-2">🎭</div>
                    <p className="text-sm font-medium">{event.title}</p>
                  </div>
                )}
                {event.image && (
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="text-white text-center">
                      <div className="text-2xl mb-1">🖼️</div>
                      <p className="text-sm">Click to view details</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className={`${event.image ? 'p-6' : 'bg-gradient-to-br from-blue-500 to-purple-600 p-6 text-white'}`}>
              <div className="flex items-center justify-between mb-4">
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
                  {new Date(event.date).toLocaleDateString()}
                </span>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-sm">Available</span>
                </div>
              </div>
              <h2 className={`text-2xl font-bold mb-2 group-hover:scale-105 transition-transform duration-200 ${event.image ? 'text-gray-800' : 'text-white'}`}>
                {event.title}
              </h2>
              <p className={`text-sm ${event.image ? 'text-gray-600' : 'text-blue-100'}`}>
                by {event.organizer.name}
              </p>
            </div>

            <div className={`${event.image ? 'p-6' : 'p-6'}`}>
              <p className="text-gray-600 mb-4 line-clamp-3">{event.description}</p>

              <div className="space-y-2 mb-6">
                <div className="flex items-center text-sm text-gray-500">
                  <svg className="w-4 h-4 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  {event.location}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {event.seats - event.bookedSeats.length === 0 ? (
                    <span className="text-red-600 font-bold">🏠 HOUSE FULL</span>
                  ) : (
                    `${event.seats - event.bookedSeats.length} seats available`
                  )}
                </div>
              </div>

              {event.seats - event.bookedSeats.length === 0 ? (
                <div className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold py-3 px-6 rounded-xl block text-center shadow-lg">
                  🏠 HOUSE FULL
                </div>
              ) : (
                <Link
                  to={`/event/${event._id}`}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl block text-center transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  View Details & Book
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {events.length === 0 && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🎭</div>
          <p className="text-2xl text-gray-500 mb-2">No events available</p>
          <p className="text-gray-400">Check back later for exciting new events!</p>
        </div>
      )}
    </div>
  );
};

export default Home;