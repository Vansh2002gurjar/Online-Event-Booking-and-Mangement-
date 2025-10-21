import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = ({ user }) => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get('/api/events/admin/all');
      setEvents(res.data);
    } catch (error) {
      console.error(error);
    }
  };


  const updateEventStatus = async (eventId, status) => {
    try {
      await axios.put(`/api/events/${eventId}/status`, { status });
      fetchEvents();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
          👑 Admin Panel
        </h1>
        <p className="text-gray-600">Manage and approve events submitted by organizers</p>
      </div>

      {/* Default to events management for admins */}
      <div className="mb-8">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">📊 Events Management</h2>
          <p className="text-gray-600 mb-6">Approve or reject events submitted by organizers</p>

          {/* Events table will be rendered here */}
          <div className="text-center py-8">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-gray-500">Events management interface will be displayed here</p>
          </div>
        </div>
      </div>

      {/* Admin focused on events management only */}

      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Events</h2>
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organizer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {events.map(event => (
                <tr key={event._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{event.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{event.organizer.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{event.status}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {event.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateEventStatus(event._id, 'approved')}
                          className="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 mr-2"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateEventStatus(event._id, 'rejected')}
                          className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminPanel;