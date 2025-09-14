import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth();
  
  const getMenuItems = () => {
    const baseItems = [
      { id: 'home', name: 'Dashboard', icon: '🏠' },
      { id: 'rooms', name: 'Rooms', icon: '🏠' },
      { id: 'complaints', name: 'Complaints', icon: '📝' },
      { id: 'gatepasses', name: 'Gate Passes', icon: '🚪' },
      { id: 'parcels', name: 'Parcels', icon: '📦' },
      { id: 'mess', name: 'Mess Feedback', icon: '🍽️' },
      { id: 'emergency', name: 'Emergency', icon: '🚨' },
    ];

    // Add role-specific items
    if (user?.role === 'warden' || user?.role === 'admin') {
      baseItems.push({ id: 'visitors', name: 'Visitors', icon: '👥' });
    }

    if (user?.role === 'admin' || user?.role === 'warden') {
      baseItems.push({ id: 'users', name: 'User Management', icon: '👥' });
    }

    baseItems.push({ id: 'profile', name: 'Profile', icon: '👤' });
    
    return baseItems;
  };

  const menuItems = getMenuItems();

  return (
    <div className="bg-white shadow-lg h-screen w-64 fixed left-0 top-0 overflow-y-auto z-30">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800">Hostel Management</h1>
      </div>
      <nav className="py-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`sidebar-item w-full text-left ${
              activeTab === item.id ? 'active' : ''
            }`}
          >
            <span className="mr-3 text-lg">{item.icon}</span>
            {item.name}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
