import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const OrganizerDashboard = ({ user }) => {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('create');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    seats: '100',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const testUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file first');
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append('image', selectedFile);

      const res = await axios.post('http://localhost:5000/api/events/test-upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 10000,
      });

      alert(`✅ Test upload successful!\nImage URL: ${res.data.imageUrl}`);
    } catch (error) {
      alert(`❌ Test upload failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const fetchEvents = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/events/organizer/${user.id}`);
      setEvents(res.data);
    } catch (error) {
    }
  }, [user.id]);

  useEffect(() => {
    if (activeTab === 'events') {
      fetchEvents();
    }
  }, [activeTab, fetchEvents]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = '';

      if (selectedFile) {
        try {
          imageUrl = await uploadImage(selectedFile);

          if (!imageUrl || imageUrl.trim() === '') {
            throw new Error('Image URL is empty or invalid');
          }
        } catch (uploadError) {
          alert(`❌ ${uploadError.message}`);
          return;
        }
      } else {
        imageUrl = '';
      }

      if (imageUrl && imageUrl.trim() === '') {
        imageUrl = '';
      }

      // Generate seat layout (10x10 grid)
      const seatLayout = [];
      for (let i = 0; i < 10; i++) {
        const row = [];
        for (let j = 0; j < 10; j++) {
          row.push(`${String.fromCharCode(65 + i)}${j + 1}`);
        }
        seatLayout.push(row);
      }

      const eventData = {
        ...formData,
        image: imageUrl || '', // Ensure image is never undefined
        seats: 100, // Fixed at 100 seats
        seatLayout,
      };

      if (selectedFile && (!eventData.image || eventData.image === '')) {
        alert('❌ Image upload failed. Please try again or create event without image.');
        return;
      }

      const response = await axios.post('http://localhost:5000/api/events', eventData, {
        timeout: 10000,
      });

      const message = `✅ Event created successfully!
${imageUrl ? '\n📸 Image uploaded and saved: ' + imageUrl : '\n📸 No image uploaded'}
${response.data.image ? '\n💾 Image saved in database: ' + response.data.image : '\n⚠️ Warning: Image not found in database'}`;

      alert(message);

      setFormData({ title: '', description: '', date: '', location: '', seats: '100' });
      setSelectedFile(null);
      setImagePreview('');

      setActiveTab('events');

      setTimeout(() => {
        fetchEvents();
      }, 1000);
    } catch (error) {
      alert('❌ Failed to create event. Please try again.');
    }
  };

  const viewBookings = async (eventId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/bookings/event/${eventId}`);
      setBookings(res.data);
    } catch (error) {
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);

      if (!file.type.startsWith('image/')) {
        alert('❌ Please select an image file only');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('❌ File size too large. Please select an image smaller than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.onerror = (e) => {
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    try {
      setUploading(true);

      try {
        await axios.get('http://localhost:5000/api/events/test-upload');
      } catch (testError) {
      }

      const res = await axios.post('http://localhost:5000/api/events/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 10000,
      });

      if (!res.data || !res.data.imageUrl) {
        throw new Error('No image URL returned from server');
      }

      return res.data.imageUrl;
    } catch (error) {
      throw new Error(`Failed to upload image: ${error.response?.data?.message || error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const totalEvents = events.length;
  const totalBookings = events.reduce((sum, event) => sum + event.bookedSeats.length, 0);
  const totalEarnings = totalBookings * 150; // ₹150 per seat

  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          🎪 Organizer Dashboard
        </h1>
        <p className="text-gray-600">Create and manage your events</p>
      </div>

      {/* Analytics Cards */}
      {activeTab === 'events' && events.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Events</p>
                <p className="text-3xl font-bold">{totalEvents}</p>
              </div>
              <div className="text-4xl">🎪</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Total Bookings</p>
                <p className="text-3xl font-bold">{totalBookings}</p>
              </div>
              <div className="text-4xl">🎫</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-medium">Total Earnings</p>
                <p className="text-3xl font-bold">₹{totalEarnings.toLocaleString()}</p>
              </div>
              <div className="text-4xl">💰</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="mb-8">
        <div className="flex space-x-4 bg-white rounded-2xl p-2 shadow-lg">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
              activeTab === 'create'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
            }`}
          >
            🎭 Create Event
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
              activeTab === 'events'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg transform scale-105'
                : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
            }`}
          >
            📊 My Events
          </button>
        </div>
      </div>

      {/* Create Event Tab */}
      {activeTab === 'create' && (
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">🎭 Create New Event</h2>
          <form onSubmit={handleCreateEvent} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">📝 Event Title</label>
                <input
                  type="text"
                  placeholder="Enter event title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-gray-50 focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">📍 Location</label>
                <input
                  type="text"
                  placeholder="Enter event location"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-gray-50 focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">🕒 Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-gray-50 focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">🎫 Total Seats</label>
                <div className="w-full border-2 border-gray-200 rounded-xl p-4 bg-gray-100 text-gray-600 text-center">
                  100 seats (Fixed)
                </div>
                <input
                  type="hidden"
                  value="100"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-gray-700 font-semibold mb-3">🖼️ Event Image</label>

                {/* File Upload Option */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-600 mb-2">📁 Upload from Device:</label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="imageFile"
                    />
                    <label
                      htmlFor="imageFile"
                      className={`cursor-pointer font-medium py-3 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 ${
                        selectedFile
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                      }`}
                    >
                      {uploading ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Uploading...
                        </div>
                      ) : selectedFile ? (
                        `✅ ${selectedFile.name}`
                      ) : (
                        '📸 Choose Image'
                      )}
                    </label>
                    {selectedFile && (
                      <div className="text-sm text-gray-600">
                        <div className="font-medium">✅ {selectedFile.name}</div>
                        <div className="text-xs text-gray-500">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                        <button
                          onClick={testUpload}
                          disabled={uploading}
                          className="mt-2 text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:bg-gray-400"
                        >
                          {uploading ? 'Testing...' : 'Test Upload'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* Image Preview */}
            {imagePreview && (
              <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-gray-700">🖼️ Image Preview:</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setImagePreview('');
                    }}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    🗑️ Remove
                  </button>
                </div>
                <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Event preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="w-full h-full flex items-center justify-center text-gray-500" style={{display: 'none'}}>
                    <div className="text-center">
                      <div className="text-4xl mb-2">⚠️</div>
                      <p>Image failed to load</p>
                      <p className="text-sm">Check the file</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">📖 Description</label>
              <textarea
                placeholder="Describe your event..."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-gray-50 focus:bg-white"
                rows="4"
                required
              />
            </div>
            <div className="text-center">
              <button
                type="submit"
                disabled={uploading}
                className={`font-bold py-4 px-8 rounded-2xl transform transition-all duration-200 shadow-2xl hover:shadow-3xl ${
                  uploading
                    ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 text-white hover:scale-105'
                }`}
              >
                {uploading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Event...
                  </div>
                ) : (
                  `✨ Create Event${selectedFile ? ' with Image' : ''}`
                )}
              </button>
              {selectedFile && (
                <p className="text-sm text-green-600 mt-2 font-medium">
                  📸 Image ready for upload
                </p>
              )}
            </div>
          </form>
        </div>
      )}

      {/* My Events Tab */}
      {activeTab === 'events' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Events List */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">🎪 My Events</h2>
              {events.map(event => {
                const bookingsCount = event.bookedSeats.length;
                const earnings = bookingsCount * 150;
                const occupancyRate = Math.round((bookingsCount / event.seats) * 100);

                return (
                  <div key={event._id} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{event.title}</h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{event.description}</p>
                      </div>
                      <div className="text-right">
                        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          event.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {event.status}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{bookingsCount}</div>
                        <div className="text-xs text-gray-500">Bookings</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">₹{earnings}</div>
                        <div className="text-xs text-gray-500">Earnings</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{occupancyRate}%</div>
                        <div className="text-xs text-gray-500">Occupancy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-600">{event.seats - bookingsCount}</div>
                        <div className="text-xs text-gray-500">Available</div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-500">
                        📍 {event.location} • 🕒 {new Date(event.date).toLocaleDateString()}
                      </div>
                      <button
                        onClick={() => viewBookings(event._id)}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                      >
                        👥 View Bookings ({bookingsCount})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bookings Detail */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">👥 Event Bookings</h2>
              {bookings.length === 0 ? (
                <div className="bg-gray-50 rounded-2xl p-8 text-center">
                  <div className="text-4xl mb-4">🎫</div>
                  <p className="text-gray-500">Select an event to view bookings</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
                    <h3 className="font-bold">📋 Booking Details</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">👤 Attendee</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">🎫 Seats</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">💰 Amount</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">🆔 Ticket ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">📅 Date</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {bookings.map(booking => (
                          <tr key={booking._id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                                  {booking.user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">{booking.user.name}</div>
                                  <div className="text-sm text-gray-500">{booking.user.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                {booking.seats.map((seat, index) => (
                                  <span key={index} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                    {seat}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-bold text-green-600">₹{booking.seats.length * 150}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{booking.ticketId}</span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {new Date(booking.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default OrganizerDashboard;
