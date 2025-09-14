import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import DashboardHome from '../components/DashboardHome';
import Parcels from '../components/Parcels';
import Complaints from '../components/Complaints';
import MessFeedback from '../components/MessFeedback';
import Rooms from '../components/Rooms';
import GatePasses from '../components/GatePasses';
import Visitors from '../components/Visitors';
import Emergency from '../components/Emergency';
import Profile from '../components/Profile';
import UserManagement from '../components/UserManagement';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('home');

  const renderContent = () => {
    const { role } = user || {};
    
    switch (activeTab) {
      case 'home':
        return <DashboardHome />;
      case 'rooms':
        // Students can view rooms, Wardens/Admins can manage rooms
        return <Rooms />;
      case 'complaints':
        // Students can file complaints, Wardens/Admins can view all complaints
        return <Complaints />;
      case 'gatepasses':
        // Students can request gate passes, Wardens/Admins can approve/reject
        return <GatePasses />;
      case 'parcels':
        // Students can view their parcels, Wardens can send notifications
        return <Parcels />;
      case 'mess':
        // Students can give feedback, Wardens/Admins can view all feedback
        return <MessFeedback />;
      case 'visitors':
        // Only Wardens and Admins can access visitor management
        return role === 'student' ? 
          <div className="card text-center py-12">
            <div className="text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
              <p>Visitor management is only available to wardens and administrators.</p>
            </div>
          </div> : <Visitors />;
      case 'emergency':
        // Students can report emergencies, Wardens/Admins can view all emergencies
        return <Emergency />;
      case 'users':
        // Admins and Wardens can manage users
        return (role === 'admin' || role === 'warden') ? <UserManagement /> : 
          <div className="card text-center py-12">
            <div className="text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
              <p>User management is only available to administrators and wardens.</p>
            </div>
          </div>;
      case 'profile':
        return <Profile />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col overflow-hidden ml-64">
        <Header user={user} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
