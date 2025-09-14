import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const Complaints = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newComplaint, setNewComplaint] = useState({
    title: '',
    description: '',
    category: '',
    subcategory: '',
    location: '',
    roomNumber: '',
    priority: 'medium'
  });

  // Fetch complaints from API
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5001/api/complaints', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setComplaints(response.data.complaints);
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
      toast.error('Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh every 30 seconds
  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5001/api/complaints', newComplaint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Complaint filed successfully!');
        setNewComplaint({ 
          title: '', 
          description: '', 
          category: '', 
          subcategory: '',
          location: '',
          roomNumber: '',
          priority: 'medium' 
        });
        fetchComplaints(); // Refresh the list
      }
    } catch (error) {
      console.error('Error filing complaint:', error);
      toast.error(error.response?.data?.message || 'Failed to file complaint');
    }
  };

  const updateComplaintStatus = async (complaintId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:5001/api/complaints/${complaintId}/status`, 
        { status }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success('Complaint status updated successfully!');
        fetchComplaints(); // Refresh the list
      }
    } catch (error) {
      console.error('Error updating complaint status:', error);
      toast.error(error.response?.data?.message || 'Failed to update complaint status');
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (status) {
      case 'pending':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'acknowledged':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'in_progress':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'resolved':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'closed':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      case 'rejected':
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getPriorityBadge = (priority) => {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (priority) {
      case 'urgent':
        return `${baseClasses} bg-red-200 text-red-900`;
      case 'high':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'medium':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'low':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-hostel-600"></div>
          <span className="ml-3 text-gray-600">Loading complaints...</span>
        </div>
      </div>
    );
  }

  const categories = ['maintenance', 'cleanliness', 'food', 'security', 'noise', 'electricity', 'water', 'internet', 'other'];
  
  const getSubcategories = (category) => {
    const subcategories = {
      maintenance: ['Furniture', 'Doors/Windows', 'Walls/Ceiling', 'Flooring', 'General Repair'],
      cleanliness: ['Room Cleaning', 'Bathroom', 'Common Areas', 'Waste Management', 'Pest Control'],
      food: ['Quality', 'Hygiene', 'Timing', 'Menu', 'Service'],
      security: ['Access Control', 'Safety Concerns', 'Lost Items', 'Unauthorized Entry'],
      noise: ['Loud Music', 'Construction', 'Neighbors', 'Equipment'],
      electricity: ['Power Outage', 'Faulty Wiring', 'Appliances', 'Lighting'],
      water: ['No Water Supply', 'Low Pressure', 'Leakage', 'Quality Issues'],
      internet: ['No Connection', 'Slow Speed', 'WiFi Issues', 'Equipment Problems'],
      other: ['General', 'Multiple Issues', 'Miscellaneous']
    };
    return subcategories[category] || [];
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">File New Complaint</h2>
          <button 
            onClick={fetchComplaints}
            className="btn-secondary flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={newComplaint.title}
                onChange={(e) => setNewComplaint({...newComplaint, title: e.target.value})}
                className="input-field"
                placeholder="Brief title of the complaint"
                minLength="5"
                maxLength="100"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={newComplaint.category}
                onChange={(e) => setNewComplaint({...newComplaint, category: e.target.value, subcategory: ''})}
                className="input-field"
                required
              >
                <option value="">Select category</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category.charAt(0).toUpperCase() + category.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subcategory *
              </label>
              <select
                value={newComplaint.subcategory}
                onChange={(e) => setNewComplaint({...newComplaint, subcategory: e.target.value})}
                className="input-field"
                required
                disabled={!newComplaint.category}
              >
                <option value="">Select subcategory</option>
                {newComplaint.category && getSubcategories(newComplaint.category).map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                value={newComplaint.location}
                onChange={(e) => setNewComplaint({...newComplaint, location: e.target.value})}
                className="input-field"
                placeholder="e.g., Room 201, Common Hall, Mess"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Number
              </label>
              <input
                type="text"
                value={newComplaint.roomNumber}
                onChange={(e) => setNewComplaint({...newComplaint, roomNumber: e.target.value})}
                className="input-field"
                placeholder="Your room number (if applicable)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                value={newComplaint.priority}
                onChange={(e) => setNewComplaint({...newComplaint, priority: e.target.value})}
                className="input-field"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={newComplaint.description}
              onChange={(e) => setNewComplaint({...newComplaint, description: e.target.value})}
              className="input-field"
              rows="4"
              placeholder="Detailed description of the complaint (10-500 characters)..."
              minLength="10"
              maxLength="500"
              required
            />
            <div className="text-xs text-gray-500 mt-1">
              {newComplaint.description.length}/500 characters
            </div>
          </div>
          <button type="submit" className="btn-primary mt-4">
            File Complaint
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-6 text-gray-900">
          {user?.role === 'student' ? 'My Complaints' : 'All Complaints'}
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Complaint Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category & Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority & Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {user?.role === 'student' ? 'Assigned To' : 'Student Info'}
                </th>
                {user?.role !== 'student' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No complaints found. File your first complaint above.
                  </td>
                </tr>
              ) : (
                complaints.map((complaint) => (
                  <tr key={complaint._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{complaint.title}</div>
                        <div className="text-sm text-gray-500 mt-1 line-clamp-2">{complaint.description}</div>
                        {complaint.subcategory && (
                          <div className="text-xs text-blue-600 mt-1">
                            {complaint.subcategory}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 capitalize">
                        {complaint.category}
                      </div>
                      <div className="text-sm text-gray-500">
                        📍 {complaint.location}
                      </div>
                      {complaint.roomNumber && (
                        <div className="text-xs text-gray-400">
                          Room: {complaint.roomNumber}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <span className={getPriorityBadge(complaint.priority)}>
                          {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}
                        </span>
                        <div>
                          <span className={getStatusBadge(complaint.status)}>
                            {complaint.status.replace('_', ' ').charAt(0).toUpperCase() + complaint.status.replace('_', ' ').slice(1)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {formatDate(complaint.createdAt)}
                      </div>
                      {complaint.complaintId && (
                        <div className="text-xs text-gray-400 mt-1">
                          ID: {complaint.complaintId}
                        </div>
                      )}
                      {complaint.resolvedAt && (
                        <div className="text-xs text-green-600 mt-1">
                          Resolved: {formatDate(complaint.resolvedAt)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {user?.role === 'student' ? (
                        <div className="text-sm text-gray-500">
                          {complaint.assignedTo ? complaint.assignedTo.name : 'Unassigned'}
                        </div>
                      ) : (
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {complaint.student ? complaint.student.name : 'Unknown'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {complaint.student?.studentId}
                          </div>
                          <div className="text-xs text-gray-400">
                            Room: {complaint.student?.roomNumber || 'N/A'}
                          </div>
                        </div>
                      )}
                    </td>
                    {user?.role !== 'student' && (
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex flex-col space-y-1">
                          {complaint.status === 'pending' && (
                            <button
                              onClick={() => updateComplaintStatus(complaint._id, 'acknowledged')}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Acknowledge
                            </button>
                          )}
                          {complaint.status === 'acknowledged' && (
                            <button
                              onClick={() => updateComplaintStatus(complaint._id, 'in_progress')}
                              className="text-yellow-600 hover:text-yellow-900"
                            >
                              Start Work
                            </button>
                          )}
                          {complaint.status === 'in_progress' && (
                            <button
                              onClick={() => updateComplaintStatus(complaint._id, 'resolved')}
                              className="text-green-600 hover:text-green-900"
                            >
                              Mark Resolved
                            </button>
                          )}
                          {complaint.status === 'resolved' && (
                            <button
                              onClick={() => updateComplaintStatus(complaint._id, 'closed')}
                              className="text-gray-600 hover:text-gray-900"
                            >
                              Close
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
      </div>
    </div>
  );
};

export default Complaints;
