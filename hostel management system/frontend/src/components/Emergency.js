import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const Emergency = () => {
  const { user } = useAuth();
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [newEmergency, setNewEmergency] = useState({
    type: '',
    description: '',
    location: ''
  });

  // Fetch emergencies
  const fetchEmergencies = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5001/api/emergency', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setEmergencies(response.data.emergencies);
      }
    } catch (error) {
      console.error('Error fetching emergencies:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch emergencies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmergencies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5001/api/emergency', newEmergency, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Emergency reported successfully!');
        setNewEmergency({ type: '', description: '', location: '' });
        fetchEmergencies(); // Refresh the list
      }
    } catch (error) {
      console.error('Error reporting emergency:', error);
      toast.error(error.response?.data?.message || 'Failed to report emergency');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcknowledge = async (emergencyId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:5001/api/emergency/${emergencyId}/acknowledge`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Emergency acknowledged successfully!');
        fetchEmergencies();
      }
    } catch (error) {
      console.error('Error acknowledging emergency:', error);
      toast.error(error.response?.data?.message || 'Failed to acknowledge emergency');
    }
  };

  const handleResolve = async (emergencyId, notes = '') => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:5001/api/emergency/${emergencyId}/resolve`, 
        { notes }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success('Emergency resolved successfully!');
        fetchEmergencies();
      }
    } catch (error) {
      console.error('Error resolving emergency:', error);
      toast.error(error.response?.data?.message || 'Failed to resolve emergency');
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (status) {
      case 'active':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'acknowledged':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'resolved':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'false_alarm':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getPriorityBadge = (priority) => {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (priority) {
      case 'critical':
        return `${baseClasses} bg-red-200 text-red-900`;
      case 'high':
        return `${baseClasses} bg-orange-100 text-orange-800`;
      case 'medium':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'low':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const emergencyTypes = [
    { value: 'sos', label: 'SOS - Critical Emergency' },
    { value: 'medical', label: 'Medical Emergency' },
    { value: 'fire', label: 'Fire Emergency' },
    { value: 'security', label: 'Security Issue' },
    { value: 'other', label: 'Other Emergency' }
  ];

  return (
    <div className="space-y-6">
      {user?.role === 'student' && (
        <div className="card border-red-200 bg-red-50">
          <h2 className="text-xl font-semibold mb-4 text-red-800">Report Emergency</h2>
          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded mb-4">
            <strong>Emergency Hotline:</strong> Call 911 for immediate assistance
          </div>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Emergency Type
                </label>
                <select
                  value={newEmergency.type}
                  onChange={(e) => setNewEmergency({...newEmergency, type: e.target.value})}
                  className="input-field"
                  required
                >
                  <option value="">Select emergency type</option>
                  {emergencyTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={newEmergency.location}
                  onChange={(e) => setNewEmergency({...newEmergency, location: e.target.value})}
                  className="input-field"
                  placeholder="Room number or location"
                  required
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={newEmergency.description}
                onChange={(e) => setNewEmergency({...newEmergency, description: e.target.value})}
                className="input-field"
                rows="3"
                placeholder="Describe the emergency situation..."
                required
              />
            </div>
            <button 
              type="submit" 
              className="btn-danger mt-4" 
              disabled={submitting}
            >
              {submitting ? 'Reporting...' : 'Report Emergency'}
            </button>
          </form>
        </div>
      )}

      {(user?.role === 'admin' || user?.role === 'warden') && (
        <div className="card border-blue-200 bg-blue-50">
          <h2 className="text-xl font-semibold mb-4 text-blue-800">Emergency Management</h2>
          <div className="bg-blue-100 border border-blue-300 text-blue-700 px-4 py-3 rounded">
            <p>As a {user.role}, you can view, acknowledge, and resolve emergency reports from students.</p>
            <p className="mt-2"><strong>Note:</strong> Only students can report new emergencies.</p>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Emergency Log</h2>
          <button 
            onClick={fetchEmergencies}
            className="btn-secondary flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-hostel-600"></div>
            <span className="ml-3 text-gray-600">Loading emergencies...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type & Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location & Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reporter
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  {(user?.role === 'admin' || user?.role === 'warden') && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {emergencies.length === 0 ? (
                  <tr>
                    <td colSpan={user?.role === 'admin' || user?.role === 'warden' ? '6' : '5'} className="px-6 py-12 text-center text-gray-500">
                      No emergencies reported.
                    </td>
                  </tr>
                ) : (
                  emergencies.map((emergency) => (
                    <tr key={emergency._id} className={emergency.priority === 'critical' ? 'bg-red-50' : ''}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 capitalize">
                          {emergency.type}
                        </div>
                        <span className={getPriorityBadge(emergency.priority)}>
                          {emergency.priority.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {emergency.location}
                        </div>
                        <div className="text-sm text-gray-500">
                          {emergency.description || 'No description provided'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {emergency.student?.name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {emergency.student?.studentId || ''}
                        </div>
                        <div className="text-sm text-gray-500">
                          Room: {emergency.student?.roomNumber || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>{new Date(emergency.createdAt).toLocaleDateString()}</div>
                        <div>{new Date(emergency.createdAt).toLocaleTimeString()}</div>
                        {emergency.responseTime && (
                          <div className="text-xs text-blue-600">
                            Response: {emergency.responseTime}min
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getStatusBadge(emergency.status)}>
                          {emergency.status.replace('_', ' ').toUpperCase()}
                        </span>
                        {emergency.acknowledgedBy && (
                          <div className="text-xs text-gray-500 mt-1">
                            By: {emergency.acknowledgedBy.name}
                          </div>
                        )}
                      </td>
                      {(user?.role === 'admin' || user?.role === 'warden') && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex flex-col space-y-1">
                            {emergency.status === 'active' && (
                              <button
                                onClick={() => handleAcknowledge(emergency._id)}
                                className="text-yellow-600 hover:text-yellow-900"
                              >
                                Acknowledge
                              </button>
                            )}
                            {(emergency.status === 'active' || emergency.status === 'acknowledged') && (
                              <button
                                onClick={() => {
                                  const notes = prompt('Resolution notes (optional):');
                                  if (notes !== null) {
                                    handleResolve(emergency._id, notes);
                                  }
                                }}
                                className="text-green-600 hover:text-green-900"
                              >
                                Resolve
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Emergency;
