import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const VisitorEntry = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    idProof: 'aadhar',
    idNumber: '',
    studentVisiting: '',
    purpose: '',
    relationship: 'friend',
  });
  const [otp, setOtp] = useState('');
  const [visitorId, setVisitorId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/visitors/register', formData);
      
      if (response.data.success) {
        setVisitorId(response.data.visitorId);
        setStep(2);
        toast.success('Registration successful! OTP sent to your phone.');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerification = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/visitors/verify-otp', {
        visitorId,
        otp,
      });
      
      if (response.data.success) {
        setStep(3);
        toast.success('OTP verified successfully!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 bg-white rounded-full flex items-center justify-center">
            <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.239" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
            Visitor Entry
          </h2>
          <p className="mt-2 text-center text-sm text-green-100">
            {step === 1 && 'Register your visit'}
            {step === 2 && 'Verify OTP'}
            {step === 3 && 'Registration Complete'}
          </p>
        </div>

        {step === 1 && (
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
                name="phone"
                type="tel"
                required
                className="input-field"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
              />
              
              <input
                name="email"
                type="email"
                className="input-field"
                placeholder="Email (Optional)"
                value={formData.email}
                onChange={handleChange}
              />
              
              <select
                name="idProof"
                required
                className="input-field"
                value={formData.idProof}
                onChange={handleChange}
              >
                <option value="aadhar">Aadhar Card</option>
                <option value="pan">PAN Card</option>
                <option value="driving_license">Driving License</option>
                <option value="passport">Passport</option>
              </select>
              
              <input
                name="idNumber"
                type="text"
                required
                className="input-field"
                placeholder="ID Number"
                value={formData.idNumber}
                onChange={handleChange}
              />
              
              <input
                name="studentVisiting"
                type="text"
                required
                className="input-field"
                placeholder="Student ID or Name"
                value={formData.studentVisiting}
                onChange={handleChange}
              />
              
              <textarea
                name="purpose"
                required
                className="input-field"
                placeholder="Purpose of Visit"
                rows="3"
                value={formData.purpose}
                onChange={handleChange}
              />
              
              <select
                name="relationship"
                required
                className="input-field"
                value={formData.relationship}
                onChange={handleChange}
              >
                <option value="parent">Parent</option>
                <option value="sibling">Sibling</option>
                <option value="friend">Friend</option>
                <option value="relative">Relative</option>
                <option value="other">Other</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full bg-green-600 hover:bg-green-700"
            >
              {loading ? <div className="spinner mr-2"></div> : null}
              Register Visit
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="mt-8 space-y-6" onSubmit={handleOtpVerification}>
            <div>
              <label className="block text-sm font-medium text-green-100 mb-2">
                Enter OTP sent to your phone
              </label>
              <input
                type="text"
                required
                className="input-field text-center text-2xl tracking-widest"
                placeholder="000000"
                maxLength="6"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full bg-green-600 hover:bg-green-700"
            >
              {loading ? <div className="spinner mr-2"></div> : null}
              Verify OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="mt-8 text-center">
            <div className="mb-6">
              <svg className="mx-auto h-16 w-16 text-green-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Registration Complete!</h3>
            <p className="text-green-100 mb-6">
              Please wait for the warden to approve your entry. You will be notified once approved.
            </p>
            <Link
              to="/login"
              className="btn-primary bg-green-600 hover:bg-green-700"
            >
              Back to Login
            </Link>
          </div>
        )}

        <div className="text-center">
          <Link
            to="/login"
            className="font-medium text-green-100 hover:text-white"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VisitorEntry;
