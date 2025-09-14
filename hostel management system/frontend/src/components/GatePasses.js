import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const GatePasses = () => {
  const { user } = useAuth();
  const [gatePasses, setGatePasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newPass, setNewPass] = useState({
    purpose: '',
    outDate: '',
    outTime: '',
    expectedReturnDate: '',
    expectedReturnTime: '',
    destination: '',
    emergencyContact: {
      name: '',
      phone: '',
      relation: ''
    }
  });

  // Fetch gate passes from API
  const fetchGatePasses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5001/api/gate-passes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setGatePasses(response.data.gatePasses);
      }
    } catch (error) {
      console.error('Error fetching gate passes:', error);
      toast.error('Failed to fetch gate passes');
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh every 30 seconds
  useEffect(() => {
    fetchGatePasses();
    const interval = setInterval(fetchGatePasses, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5001/api/gate-passes', newPass, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Gate pass request submitted successfully!');
        setNewPass({
          purpose: '',
          outDate: '',
          outTime: '',
          expectedReturnDate: '',
          expectedReturnTime: '',
          destination: '',
          emergencyContact: {
            name: '',
            phone: '',
            relation: ''
          }
        });
        fetchGatePasses(); // Refresh the list
      }
    } catch (error) {
      console.error('Error submitting gate pass:', error);
      toast.error(error.response?.data?.message || 'Failed to submit gate pass request');
    }
  };

  const approveGatePass = async (gatePassId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:5001/api/gate-passes/${gatePassId}/status`, 
        { status: 'approved' }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success('Gate pass approved successfully!');
        fetchGatePasses(); // Refresh the list
      }
    } catch (error) {
      console.error('Error approving gate pass:', error);
      toast.error(error.response?.data?.message || 'Failed to approve gate pass');
    }
  };

  const rejectGatePass = async (gatePassId) => {
    const rejectionReason = prompt('Please provide a reason for rejection:');
    if (!rejectionReason) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:5001/api/gate-passes/${gatePassId}/reject`, 
        { rejectionReason }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success('Gate pass rejected successfully!');
        fetchGatePasses(); // Refresh the list
      }
    } catch (error) {
      console.error('Error rejecting gate pass:', error);
      toast.error(error.response?.data?.message || 'Failed to reject gate pass');
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (status) {
      case 'approved':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'rejected':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'returned':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-hostel-600"></div>
          <span className="ml-3 text-gray-600">Loading gate passes...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Request New Gate Pass - Only for Students */}
      {user?.role === 'student' && (
        <div className="card">
          <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Request Gate Pass</h3>
          <button 
            onClick={fetchGatePasses}
            className="btn-secondary flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Purpose for going out"
              className="input-field"
              value={newPass.purpose}
              onChange={(e) => setNewPass({ ...newPass, purpose: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Destination"
              className="input-field"
              value={newPass.destination}
              onChange={(e) => setNewPass({ ...newPass, destination: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Out Date</label>
              <input
                type="date"
                className="input-field"
                value={newPass.outDate}
                onChange={(e) => setNewPass({ ...newPass, outDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Out Time</label>
              <input
                type="time"
                className="input-field"
                value={newPass.outTime}
                onChange={(e) => setNewPass({ ...newPass, outTime: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Return Date</label>
              <input
                type="date"
                className="input-field"
                value={newPass.expectedReturnDate}
                onChange={(e) => setNewPass({ ...newPass, expectedReturnDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Return Time</label>
              <input
                type="time"
                className="input-field"
                value={newPass.expectedReturnTime}
                onChange={(e) => setNewPass({ ...newPass, expectedReturnTime: e.target.value })}
                required
              />
            </div>
          </div>
          
          {/* Emergency Contact Section */}
          <div className="border-t pt-4">
            <h4 className="text-lg font-medium text-gray-900 mb-3">Emergency Contact</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                <input
                  type="text"
                  placeholder="Emergency contact name"
                  className="input-field"
                  value={newPass.emergencyContact.name}
                  onChange={(e) => setNewPass({ 
                    ...newPass, 
                    emergencyContact: { ...newPass.emergencyContact, name: e.target.value }
                  })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="10-digit phone number"
                  className="input-field"
                  value={newPass.emergencyContact.phone}
                  onChange={(e) => setNewPass({ 
                    ...newPass, 
                    emergencyContact: { ...newPass.emergencyContact, phone: e.target.value }
                  })}
                  pattern="[0-9]{10}"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Relation</label>
                <select
                  className="input-field"
                  value={newPass.emergencyContact.relation}
                  onChange={(e) => setNewPass({ 
                    ...newPass, 
                    emergencyContact: { ...newPass.emergencyContact, relation: e.target.value }
                  })}
                  required
                >
                  <option value="">Select relation</option>
                  <option value="Parent">Parent</option>
                  <option value="Guardian">Guardian</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Relative">Relative</option>
                  <option value="Friend">Friend</option>
                </select>
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary">
            Request Gate Pass
          </button>
        </form>
      </div>
      )}

      {/* Gate Pass History */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-6 text-gray-900">
          {user?.role === 'student' ? 'My Gate Passes' : 'All Gate Pass Requests'}
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Out Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Return Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Purpose
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Destination
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                {user?.role === 'student' ? (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Approved By
                  </th>
                ) : (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                )}
                {user?.role !== 'student' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {gatePasses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No gate passes found. Request your first gate pass above.
                  </td>
                </tr>
              ) : (
                gatePasses.map((pass) => (
                  <tr key={pass._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{formatDate(pass.outDate)}</div>
                        <div className="text-gray-500">{formatTime(pass.outTime)}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        <div className="font-medium">{formatDate(pass.expectedReturnDate)}</div>
                        <div className="text-gray-500">{formatTime(pass.expectedReturnTime)}</div>
                        {pass.actualReturnTime && (
                          <div className="text-xs text-blue-600 mt-1">
                            Actual: {new Date(pass.actualReturnTime).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {pass.purpose}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {pass.destination}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={getStatusBadge(pass.status)}>
                        {pass.status.charAt(0).toUpperCase() + pass.status.slice(1)}
                      </span>
                    </td>
                    {user?.role === 'student' ? (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {pass.approvedBy ? pass.approvedBy.name : 'Pending approval'}
                      </td>
                    ) : (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {pass.student ? pass.student.name : 'Unknown'}
                        <div className="text-xs text-gray-400">
                          Room: {pass.student?.roomNumber || 'N/A'}
                        </div>
                      </td>
                    )}
                    {user?.role !== 'student' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {pass.status === 'pending' && (
                          <>
                            <button
                              onClick={() => approveGatePass(pass._id)}
                              className="text-green-600 hover:text-green-900 mr-3"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => rejectGatePass(pass._id)}
                              className="text-red-600 hover:text-red-900"
                            >  
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GatePasses;
