import { useState, useEffect } from 'react';
import { Search, UserPlus, MoreVertical } from 'lucide-react';
import axios from '../../api/axios';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState('2,456,789');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get('/admin/users');
        setUsers(res.data);
        
        // Fetch total count
        const statsRes = await axios.get('/admin/stats');
        setTotalUsers(statsRes.data.totalUsers.toLocaleString());
      } catch (err) {
        console.error('Error fetching users', err);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-semibold">User Management</h2>
        <button className="bg-[#e50914] text-white px-4 py-2 rounded-md font-medium flex items-center gap-2 hover:bg-red-700 transition">
          <UserPlus size={18} />
          Add User
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-[#242424] p-6 rounded-lg">
          <h3 className="text-gray-400 text-sm font-medium">Total Users</h3>
          <p className="text-3xl font-bold mt-2">{totalUsers}</p>
          <p className="text-xs mt-2 text-green-500">+12.5% this month</p>
        </div>
        <div className="bg-[#242424] p-6 rounded-lg">
          <h3 className="text-gray-400 text-sm font-medium">Active Subscriptions</h3>
          <p className="text-3xl font-bold mt-2">2,123,456</p>
          <p className="text-xs mt-2 text-green-500">+8.3% this month</p>
        </div>
        <div className="bg-[#242424] p-6 rounded-lg">
          <h3 className="text-gray-400 text-sm font-medium">Churn Rate</h3>
          <p className="text-3xl font-bold mt-2">2.4%</p>
          <p className="text-xs mt-2 text-red-500">+0.3% this month</p>
        </div>
      </div>

      <div className="bg-[#242424] rounded-lg p-6">
        {/* Toolbar */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search users by name or email..." 
            className="w-full bg-[#181818] border border-[#333] rounded-md pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#e50914] text-white placeholder-gray-500"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-400 font-medium border-b border-[#333]">
              <tr>
                <th className="pb-3 px-4">Name</th>
                <th className="pb-3 px-4">Email</th>
                <th className="pb-3 px-4">Plan</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 px-4">Joined</th>
                <th className="pb-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#333]">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-[#333]/30 transition-colors">
                  <td className="py-4 px-4 font-medium text-gray-200 capitalize">{user.name}</td>
                  <td className="py-4 px-4 text-gray-400">{user.email}</td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.plan === 'Premium' ? 'bg-purple-500 text-white' :
                      user.plan === 'Standard' ? 'bg-blue-500 text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                      {user.plan}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="w-8 h-4 rounded-full bg-green-500 inline-block"></span>
                  </td>
                  <td className="py-4 px-4 text-gray-400">{user.joined}</td>
                  <td className="py-4 px-4">
                    <button className="text-gray-400 hover:text-white transition"><MoreVertical size={16} /></button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">Loading users...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
