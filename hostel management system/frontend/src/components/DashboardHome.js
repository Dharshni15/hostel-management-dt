import React from 'react';

const DashboardHome = () => {
  const stats = [
    { title: 'Total Rooms', value: '150', color: 'bg-blue-500' },
    { title: 'Occupied Rooms', value: '142', color: 'bg-green-500' },
    { title: 'Pending Complaints', value: '8', color: 'bg-yellow-500' },
    { title: 'Active Gate Passes', value: '12', color: 'bg-purple-500' },
  ];

  const recentActivities = [
    { id: 1, type: 'Gate Pass', description: 'Gate pass approved for John Doe', time: '2 hours ago' },
    { id: 2, type: 'Complaint', description: 'New complaint filed for Room 205', time: '4 hours ago' },
    { id: 3, type: 'Visitor', description: 'Visitor registered for Jane Smith', time: '6 hours ago' },
    { id: 4, type: 'Parcel', description: 'Parcel delivered for Room 301', time: '8 hours ago' },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center">
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <span className="text-white text-xl font-bold">{stat.value}</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="btn-primary text-center py-4">
            <div className="text-2xl mb-2">📦</div>
            <div>Track Parcel</div>
          </button>
          <button className="btn-primary text-center py-4">
            <div className="text-2xl mb-2">🚪</div>
            <div>Gate Pass</div>
          </button>
          <button className="btn-primary text-center py-4">
            <div className="text-2xl mb-2">📝</div>
            <div>File Complaint</div>
          </button>
          <button className="btn-primary text-center py-4">
            <div className="text-2xl mb-2">🚨</div>
            <div>Emergency</div>
          </button>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Activities</h3>
        <div className="space-y-4">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">{activity.description}</p>
                <p className="text-sm text-gray-500">{activity.type}</p>
              </div>
              <span className="text-xs text-gray-400">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
