import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Booking = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    axios.get(`/api/events/${id}`)
      .then(res => {
        setEvent(res.data);
        console.log('Event loaded:', res.data.title);
        console.log('Event image:', res.data.image);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleSeat = (seat) => {
    if (event.bookedSeats.includes(seat)) return;

    setSelectedSeats(prev => {
      const isSelected = prev.includes(seat);
      if (isSelected) {
        return prev.filter(s => s !== seat);
      } else {
        return [...prev, seat];
      }
    });
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) return;

    setBooking(true);
    try {
      const res = await axios.post('/api/bookings', {
        eventId: id,
        seats: selectedSeats,
      });

    
      setEvent(prev => ({
        ...prev,
        bookedSeats: [...prev.bookedSeats, ...selectedSeats]
      }));

    
      setSelectedSeats([]);

      alert(`🎉 Booking confirmed! Ticket ID: ${res.data.ticketId}\nEvent: ${res.data.event.title}\nSeats: ${res.data.seats.join(', ')}\nTotal: ₹${res.data.seats.length * 150}\n\nYou can view your booking details in the "My Bookings" section.`);
      navigate('/my-bookings');
    } catch (error) {
      console.error('Booking error:', error);
      alert('❌ Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return <div className="container mx-auto p-4">Loading event...</div>;
  }

  if (!event) {
    return <div className="container mx-auto p-4">Event not found.</div>;
  }

  return (
    <div className="container mx-auto p-8 max-w-6xl">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="relative">
          {/* Event Image Section */}
          <div className="aspect-video bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 relative overflow-hidden">
            {event.image ? (
              <>
                <img
                  src={`${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`}
                  alt={event.title}
                  className="w-full h-full object-cover transition-all duration-500"
                  onError={(e) => {
                    console.log('Booking page image failed:', event.image);
                    console.log('Full URL attempted:', `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`);
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                  onLoad={(e) => {
                    console.log('Booking page image loaded successfully:', event.image);
                    e.target.style.opacity = '1';
                  }}
                  style={{ opacity: 0 }}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20" style={{display: 'none'}}>
                  <div className="text-center text-white">
                    <div className="text-4xl mb-2">⚠️</div>
                    <p className="text-sm">Image unavailable</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">🎭</div>
                  <p className="text-xl font-bold">{event.title}</p>
                  <p className="text-green-100">Select your seats below</p>
                </div>
              </div>
            )}

          
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
              <div className="text-white">
                <h2 className="text-2xl font-bold mb-1">{event.title}</h2>
                <p className="text-green-100">🎫 Book your tickets for this amazing event</p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2 text-gray-800">🎫 Book Tickets</h1>
            <p className="text-lg text-gray-600">{event.title}</p>
            <div className="mt-4 flex items-center justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                {event.location}
              </div>
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                {new Date(event.date).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">🎭 Select Your Seats</h2>
            <div className="bg-gradient-to-br from-gray-50 to-green-50 p-6 rounded-2xl">
              <div className="grid grid-cols-10 gap-3 max-w-lg mx-auto">
                {event.seatLayout.flat().map((seat, index) => (
                  <button
                    key={index}
                    onClick={() => toggleSeat(seat)}
                    disabled={event.bookedSeats.includes(seat)}
                    className={`w-12 h-12 border-2 rounded-xl text-sm font-bold transition-all duration-200 transform ${
                      event.bookedSeats.includes(seat)
                        ? 'bg-red-500 border-red-600 text-white cursor-not-allowed opacity-50'
                        : selectedSeats.includes(seat)
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 border-blue-600 text-white scale-110 shadow-lg'
                        : 'bg-gradient-to-br from-green-400 to-emerald-500 border-green-500 text-white hover:from-green-500 hover:to-emerald-600 hover:scale-105 shadow-md hover:shadow-lg'
                    }`}
                  >
                    {seat}
                  </button>
                ))}
              </div>

              <div className="flex justify-center mt-6 space-x-8 text-sm">
                <div className="flex items-center">
                  <div className="w-5 h-5 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg mr-2 border-2 border-green-500"></div>
                  <span className="font-medium">Available</span>
                </div>
                <div className="flex items-center">
                  <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg mr-2 border-2 border-blue-600"></div>
                  <span className="font-medium">Selected</span>
                </div>
                <div className="flex items-center">
                  <div className="w-5 h-5 bg-red-500 rounded-lg mr-2 border-2 border-red-600 opacity-50"></div>
                  <span className="font-medium">Booked</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl mb-8 border border-gray-200 shadow-lg">
            <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
              {event.image && (
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex-shrink-0">
                  <img
                    src={`${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`}
                    alt={event.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      console.log('Booking summary image failed:', event.image);
                      console.log('Full URL attempted:', `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'}${event.image}`);
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="w-full h-full flex items-center justify-center text-white text-sm" style={{display: 'none'}}>
                    Image
                  </div>
                </div>
              )}
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-xl font-bold mb-4 text-gray-800">🛒 Booking Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-lg font-semibold text-gray-700 mb-2">
                      Selected Seats: <span className="text-blue-600">{selectedSeats.join(', ') || 'None'}</span>
                    </p>
                    <p className="text-lg font-semibold text-gray-700">
                      Total Seats: <span className="text-green-600">{selectedSeats.length}</span>
                    </p>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600 mb-2">₹{selectedSeats.length * 150}</div>
                      <div className="text-sm text-gray-500">Total Amount</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={handleBooking}
              disabled={selectedSeats.length === 0 || booking}
              className={`font-bold text-lg py-4 px-12 rounded-2xl transform transition-all duration-200 shadow-2xl ${
                selectedSeats.length === 0 || booking
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 text-white hover:scale-105 hover:shadow-3xl'
              }`}
            >
              {booking ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                `🎉 Confirm Booking (${selectedSeats.length} seats)`
              )}
            </button>

            {selectedSeats.length === 0 && (
              <p className="text-gray-500 mt-4">Please select at least one seat to continue</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
