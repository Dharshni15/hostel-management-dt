import React, { useState } from 'react';

const Visitors = () => {
  const [visitors] = useState([
    { id: 1, name: 'Robert Smith', student: 'John Doe', purpose: 'Parent Visit', date: '2024-01-15', time: '14:30', status: 'Approved' },
    { id: 2, name: 'Sarah Johnson', student: 'Jane Smith', purpose: 'Friend Visit', date: '2024-01-16', time: '16:00', status: 'Pending' },
    { id: 3, name: 'Mike Wilson', student: 'Alex Brown', purpose: 'Delivery', date: '2024-01-14', time: '10:15', status: 'Completed' },
  ]);

  const [newVisitor, setNewVisitor] = useState({
    name: '',
    purpose: '',
    date: '',
    time: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('New visitor registered:', newVisitor);
    setNewVisitor({ name: '', purpose: '', date: '', time: '' });
  };

  const getStatusBadge = (status) => {
    const baseClasses = 'badge';
    switch (status) {
      case 'Approved':
        return `${baseClasses} badge-success`;
      case 'Pending':
        return `${baseClasses} badge-warning`;
      case 'Completed':
        return `${baseClasses} badge-info`;
      case 'Rejected':
        return `${baseClasses} badge-danger`;
      default:
        return baseClasses;
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Register Visitor</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Visitor Name
              </label>
              <input
                type="text"
                value={newVisitor.name}
                onChange={(e) => setNewVisitor({...newVisitor, name: e.target.value})}
                className="input-field"
                placeholder="Enter visitor's name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purpose of Visit
              </label>
              <input
                type="text"
                value={newVisitor.purpose}
                onChange={(e) => setNewVisitor({...newVisitor, purpose: e.target.value})}
                className="input-field"
                placeholder="Purpose of visit"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Visit Date
              </label>
              <input
                type="date"
                value={newVisitor.date}
                onChange={(e) => setNewVisitor({...newVisitor, date: e.target.value})}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Visit Time
              </label>
              <input
                type="time"
                value={newVisitor.time}
                onChange={(e) => setNewVisitor({...newVisitor, time: e.target.value})}
                className="input-field"
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-primary mt-4">
            Register Visitor
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Visitor Log</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Visitor Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Purpose
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {visitors.map((visitor) => (
                <tr key={visitor.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {visitor.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {visitor.student}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {visitor.purpose}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {visitor.date} {visitor.time}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getStatusBadge(visitor.status)}>
                      {visitor.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Visitors;
