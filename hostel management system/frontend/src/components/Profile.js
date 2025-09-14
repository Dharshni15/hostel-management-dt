import React, { useState } from 'react';

const Profile = () => {
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    room: '101',
    course: 'Computer Science',
    year: '3rd Year',
    emergencyContact: '+0987654321',
    address: '123 Main St, City, State'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({ ...profile });

  const handleEdit = () => {
    setIsEditing(true);
    setEditedProfile({ ...profile });
  };

  const handleSave = () => {
    setProfile({ ...editedProfile });
    setIsEditing(false);
    console.log('Profile updated:', editedProfile);
  };

  const handleCancel = () => {
    setEditedProfile({ ...profile });
    setIsEditing(false);
  };

  const handleChange = (field, value) => {
    setEditedProfile({ ...editedProfile, [field]: value });
  };

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Profile Information</h2>
        {!isEditing ? (
          <button onClick={handleEdit} className="btn-primary">
            Edit Profile
          </button>
        ) : (
          <div className="space-x-2">
            <button onClick={handleSave} className="btn-primary">
              Save
            </button>
            <button onClick={handleCancel} className="btn-secondary">
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name
          </label>
          {isEditing ? (
            <input
              type="text"
              value={editedProfile.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="input-field"
            />
          ) : (
            <p className="text-gray-900">{profile.name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          {isEditing ? (
            <input
              type="email"
              value={editedProfile.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="input-field"
            />
          ) : (
            <p className="text-gray-900">{profile.email}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number
          </label>
          {isEditing ? (
            <input
              type="tel"
              value={editedProfile.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="input-field"
            />
          ) : (
            <p className="text-gray-900">{profile.phone}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Room Number
          </label>
          <p className="text-gray-900">{profile.room}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Course
          </label>
          {isEditing ? (
            <input
              type="text"
              value={editedProfile.course}
              onChange={(e) => handleChange('course', e.target.value)}
              className="input-field"
            />
          ) : (
            <p className="text-gray-900">{profile.course}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Year of Study
          </label>
          {isEditing ? (
            <select
              value={editedProfile.year}
              onChange={(e) => handleChange('year', e.target.value)}
              className="input-field"
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
          ) : (
            <p className="text-gray-900">{profile.year}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Emergency Contact
          </label>
          {isEditing ? (
            <input
              type="tel"
              value={editedProfile.emergencyContact}
              onChange={(e) => handleChange('emergencyContact', e.target.value)}
              className="input-field"
            />
          ) : (
            <p className="text-gray-900">{profile.emergencyContact}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Home Address
          </label>
          {isEditing ? (
            <textarea
              value={editedProfile.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className="input-field"
              rows="3"
            />
          ) : (
            <p className="text-gray-900">{profile.address}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
