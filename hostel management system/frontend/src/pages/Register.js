import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    course: '',
    year: '',
    guardianName: '',
    guardianPhone: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      const result = await register(registerData);
      
      if (result.success) {
        toast.success('Registration successful!');
        window.location.href = '/dashboard';
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-hostel-500 to-hostel-700 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 bg-white rounded-full flex items-center justify-center">
            <svg className="h-8 w-8 text-hostel-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
            Create Account
          </h2>
          <p className="mt-2 text-center text-sm text-hostel-100">
            Student Registration
          </p>
        </div>
        
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <input
              name="name"
              type="text"
              required
              className="input-field"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
            />
            
            <input
              name="email"
              type="email"
              required
              className="input-field"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
            />
            
            <input
              name="phone"
              type="tel"
              required
              className="input-field"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
            />
            
            <input
              type="hidden"
              name="role"
              value="student"
            />

            <input
              name="course"
              type="text"
              required
              className="input-field"
              placeholder="Course (e.g., Computer Science)"
              value={formData.course}
              onChange={handleChange}
            />
            
            <select
              name="year"
              required
              className="input-field"
              value={formData.year}
              onChange={handleChange}
            >
              <option value="">Select Year</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>
            
            <input
              name="guardianName"
              type="text"
              required
              className="input-field"
              placeholder="Guardian Name"
              value={formData.guardianName}
              onChange={handleChange}
            />
            
            <input
              name="guardianPhone"
              type="tel"
              required
              className="input-field"
              placeholder="Guardian Phone Number"
              value={formData.guardianPhone}
              onChange={handleChange}
            />
            
            <input
              name="password"
              type="password"
              required
              minLength="6"
              className="input-field"
              placeholder="Password (minimum 6 characters)"
              value={formData.password}
              onChange={handleChange}
            />
            
            <input
              name="confirmPassword"
              type="password"
              required
              minLength="6"
              className="input-field"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? (
              <div className="spinner mr-2"></div>
            ) : null}
            Create Account
          </button>

          <div className="text-center">
            <Link
              to="/login"
              className="font-medium text-hostel-100 hover:text-white"
            >
              Already have an account? Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
