import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const Parcels = () => {
  const { user } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [newParcel, setNewParcel] = useState({
    trackingNumber: '',
    recipient: '',
    senderName: '',
    senderAddress: '',
    courierService: 'other',
    parcelType: 'package',
    weight: '',
    description: '',
    storageLocation: '',
    specialInstructions: '',
    isFragile: false
  });

  // Fetch parcels and users
  const fetchParcels = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5001/api/parcels', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setParcels(response.data.parcels);
      }
    } catch (error) {
      console.error('Error fetching parcels:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch parcels');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5001/api/users?role=student', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    fetchParcels();
    if (user?.role === 'admin' || user?.role === 'warden') {
      fetchUsers();
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5001/api/parcels', newParcel, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Parcel registered successfully!');
        setNewParcel({
          trackingNumber: '',
          recipient: '',
          senderName: '',
          senderAddress: '',
          courierService: 'other',
          parcelType: 'package',
          weight: '',
          description: '',
          storageLocation: '',
          specialInstructions: '',
          isFragile: false
        });
        fetchParcels();
      }
    } catch (error) {
      console.error('Error registering parcel:', error);
      toast.error(error.response?.data?.message || 'Failed to register parcel');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCollect = async (parcelId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:5001/api/parcels/${parcelId}/collect`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Parcel marked as collected!');
        fetchParcels();
      }
    } catch (error) {
      console.error('Error collecting parcel:', error);
      toast.error(error.response?.data?.message || 'Failed to collect parcel');
    }
  };

  const handleNotify = async (parcelId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`http://localhost:5001/api/parcels/${parcelId}/notify`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Notification sent successfully!');
        fetchParcels();
      }
    } catch (error) {
      console.error('Error sending notification:', error);
      toast.error(error.response?.data?.message || 'Failed to send notification');
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (status) {
      case 'arrived':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'notified':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'collected':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'returned':
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const courierServices = [
    { value: 'bluedart', label: 'BlueDart' },
    { value: 'fedex', label: 'FedEx' },
    { value: 'dhl', label: 'DHL' },
    { value: 'amazon', label: 'Amazon' },
    { value: 'flipkart', label: 'Flipkart' },
    { value: 'dtdc', label: 'DTDC' },
    { value: 'other', label: 'Other' }
  ];

  const parcelTypes = [
    { value: 'document', label: 'Document' },
    { value: 'package', label: 'Package' },
    { value: 'food', label: 'Food' },
    { value: 'medicine', label: 'Medicine' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'clothing', label: 'Clothing' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <div className="space-y-6">
      {(user?.role === 'admin' || user?.role === 'warden') && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Register New Parcel</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tracking Number
                </label>
                <input
                  type="text"
                  value={newParcel.trackingNumber}
                  onChange={(e) => setNewParcel({...newParcel, trackingNumber: e.target.value})}
                  className="input-field"
                  placeholder="Enter tracking number"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Student
                </label>
                <select
                  value={newParcel.recipient}
                  onChange={(e) => setNewParcel({...newParcel, recipient: e.target.value})}
                  className="input-field"
                  required
                >
                  <option value="">Select student</option>
                  {users.map(student => (
                    <option key={student._id} value={student._id}>
                      {student.name} - {student.studentId} (Room: {student.roomNumber || 'N/A'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sender Name
                </label>
                <input
                  type="text"
                  value={newParcel.senderName}
                  onChange={(e) => setNewParcel({...newParcel, senderName: e.target.value})}
                  className="input-field"
                  placeholder="Sender name/company"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sender Address
                </label>
                <input
                  type="text"
                  value={newParcel.senderAddress}
                  onChange={(e) => setNewParcel({...newParcel, senderAddress: e.target.value})}
                  className="input-field"
                  placeholder="Complete sender address"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Courier Service
                </label>
                <select
                  value={newParcel.courierService}
                  onChange={(e) => setNewParcel({...newParcel, courierService: e.target.value})}
                  className="input-field"
                  required
                >
                  {courierServices.map(service => (
                    <option key={service.value} value={service.value}>{service.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Parcel Type
                </label>
                <select
                  value={newParcel.parcelType}
                  onChange={(e) => setNewParcel({...newParcel, parcelType: e.target.value})}
                  className="input-field"
                  required
                >
                  {parcelTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Storage Location
                </label>
                <input
                  type="text"
                  value={newParcel.storageLocation}
                  onChange={(e) => setNewParcel({...newParcel, storageLocation: e.target.value})}
                  className="input-field"
                  placeholder="e.g., Shelf A-1, Room 101"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newParcel.weight}
                  onChange={(e) => setNewParcel({...newParcel, weight: e.target.value})}
                  className="input-field"
                  placeholder="0.0"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={newParcel.description}
                  onChange={(e) => setNewParcel({...newParcel, description: e.target.value})}
                  className="input-field"
                  placeholder="Brief description of contents"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Instructions
                </label>
                <textarea
                  value={newParcel.specialInstructions}
                  onChange={(e) => setNewParcel({...newParcel, specialInstructions: e.target.value})}
                  className="input-field"
                  rows="2"
                  placeholder="Any special handling instructions"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isFragile"
                  checked={newParcel.isFragile}
                  onChange={(e) => setNewParcel({...newParcel, isFragile: e.target.checked})}
                  className="mr-2"
                />
                <label htmlFor="isFragile" className="text-sm font-medium text-gray-700">
                  Fragile Item
                </label>
              </div>
            </div>
            <button 
              type="submit" 
              className="btn-primary mt-4"
              disabled={submitting}
            >
              {submitting ? 'Registering...' : 'Register Parcel'}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {user?.role === 'student' ? 'My Parcels' : 'Parcel Management'}
          </h2>
          <button 
            onClick={fetchParcels}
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
            <span className="ml-3 text-gray-600">Loading parcels...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tracking & Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Recipient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sender & Courier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Arrival & Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Storage
                  </th>
                  {(user?.role === 'admin' || user?.role === 'warden' || user?.role === 'student') && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {parcels.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No parcels found.
                    </td>
                  </tr>
                ) : (
                  parcels.map((parcel) => (
                    <tr key={parcel._id} className={parcel.isOverdue ? 'bg-red-50' : ''}>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {parcel.trackingNumber}
                        </div>
                        <div className="text-sm text-gray-500 capitalize">
                          {parcel.parcelType} {parcel.isFragile && '⚠️'}
                        </div>
                        {parcel.weight && (
                          <div className="text-xs text-gray-400">
                            Weight: {parcel.weight}kg
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {parcel.recipient?.name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {parcel.recipient?.studentId}
                        </div>
                        <div className="text-sm text-gray-500">
                          Room: {parcel.recipient?.roomNumber || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {parcel.senderName}
                        </div>
                        <div className="text-sm text-gray-500 capitalize">
                          {parcel.courierService}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500">
                          {new Date(parcel.arrivalDate).toLocaleDateString()}
                        </div>
                        <span className={getStatusBadge(parcel.status)}>
                          {parcel.status.toUpperCase()}
                        </span>
                        {parcel.daysSinceArrival > 7 && parcel.status !== 'collected' && (
                          <div className="text-xs text-red-600 mt-1">
                            Overdue ({parcel.daysSinceArrival} days)
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {parcel.storageLocation}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex flex-col space-y-1">
                          {user?.role === 'student' && parcel.status === 'notified' && (
                            <button
                              onClick={() => handleCollect(parcel._id)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Collect
                            </button>
                          )}
                          {(user?.role === 'admin' || user?.role === 'warden') && (
                            <>
                              {parcel.status === 'arrived' && (
                                <button
                                  onClick={() => handleNotify(parcel._id)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  Notify Student
                                </button>
                              )}
                              {(parcel.status === 'arrived' || parcel.status === 'notified') && (
                                <button
                                  onClick={() => handleCollect(parcel._id)}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  Mark Collected
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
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

export default Parcels;
