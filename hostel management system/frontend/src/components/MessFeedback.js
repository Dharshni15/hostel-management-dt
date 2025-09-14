import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const MessFeedback = () => {
  const { user } = useAuth();
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newFeedback, setNewFeedback] = useState({
    meal: '',
    rating: 5,
    comment: ''
  });

  // Fetch mess feedback from API
  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5001/api/mess/feedback', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setFeedbackList(response.data.feedback);
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
      toast.error('Failed to fetch mess feedback');
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh every 30 seconds
  useEffect(() => {
    fetchFeedback();
    const interval = setInterval(fetchFeedback, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5001/api/mess/feedback', newFeedback, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        toast.success('Feedback submitted successfully!');
        setNewFeedback({ meal: '', rating: 5, comment: '' });
        fetchFeedback(); // Refresh the list
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error(error.response?.data?.message || 'Failed to submit feedback');
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className={`text-lg ${
          index < rating ? 'text-yellow-400' : 'text-gray-300'
        }`}
      >
        ★
      </span>
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-hostel-600"></div>
          <span className="ml-3 text-gray-600">Loading mess feedback...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Submit New Feedback - Only for Students */}
      {user?.role === 'student' && (
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Submit Mess Feedback</h2>
            <button 
            onClick={fetchFeedback}
            className="btn-secondary flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meal
              </label>
              <select
                value={newFeedback.meal}
                onChange={(e) => setNewFeedback({ ...newFeedback, meal: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select meal</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating
              </label>
              <select
                value={newFeedback.rating}
                onChange={(e) => setNewFeedback({ ...newFeedback, rating: Number(e.target.value) })}
                className="input-field"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Poor</option>
                <option value={1}>1 - Very Poor</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comment
            </label>
            <textarea
              value={newFeedback.comment}
              onChange={(e) => setNewFeedback({ ...newFeedback, comment: e.target.value })}
              className="input-field"
              rows="4"
              placeholder="Share your feedback about the mess..."
              required
            />
          </div>
          <button type="submit" className="btn-primary mt-4">
            Submit Feedback
          </button>
        </form>
      </div>
      )}

      <div className="card">
        <h2 className="text-xl font-semibold mb-6 text-gray-900">
          {user?.role === 'student' ? 'My Mess Feedback' : 'All Mess Feedback'}
        </h2>
        <div className="space-y-4">
          {feedbackList.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No feedback found. Be the first to submit feedback above.
            </div>
          ) : (
            feedbackList.map((item) => (
              <div key={item._id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-medium text-gray-900 capitalize">{item.meal}</span>
                    {user?.role !== 'student' && item.student && (
                      <div className="text-sm text-gray-500 mt-1">
                        By: {item.student.name} (Room {item.student.roomNumber || 'N/A'})
                      </div>
                    )}
                    <span className="text-gray-500 ml-2">{formatDate(item.createdAt)}</span>
                  </div>
                  <div className="flex items-center">
                    {renderStars(item.rating)}
                    <span className="ml-2 text-sm text-gray-600">({item.rating}/5)</span>
                  </div>
                </div>
                <p className="text-gray-600 text-sm">{item.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MessFeedback;
