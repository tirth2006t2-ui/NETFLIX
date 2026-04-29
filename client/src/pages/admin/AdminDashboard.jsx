import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from '../../api/axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalContent: 0, monthlyViews: '0', revenue: '$0' });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch from our new backend endpoint
        const res = await axios.get('/admin/stats');
        setStats({
          totalUsers: res.data.totalUsers >= 1000000 ? (res.data.totalUsers / 1000000).toFixed(1) + 'M' : res.data.totalUsers,
          totalContent: res.data.totalContent,
          monthlyViews: res.data.monthlyViews,
          revenue: res.data.revenue
        });
      } catch (err) {
        console.error('Error fetching admin stats', err);
      }
    };
    fetchStats();
  }, []);

  const lineData = [
    { name: 'Jan', views: 0 },
    { name: 'Feb', views: 0 },
    { name: 'Mar', views: 0 },
    { name: 'Apr', views: 0 },
    { name: 'May', views: 0 },
    { name: 'Jun', views: 0 },
  ];

  const barData = [
    { name: 'Action', value: 0 },
    { name: 'Drama', value: 0 },
    { name: 'Comedy', value: 0 },
    { name: 'Thriller', value: 0 },
    { name: 'Sci-Fi', value: 0 },
  ];

  const trendingContent = [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold mb-6">Dashboard Overview</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { title: 'Total Users', value: stats.totalUsers, subtitle: '+12.5% from last month', color: 'text-green-500' },
          { title: 'Total Content', value: stats.totalContent, subtitle: '+234 new this month', color: 'text-green-500' },
          { title: 'Monthly Views', value: stats.monthlyViews, subtitle: '+8.2% from last month', color: 'text-green-500' },
          { title: 'Revenue', value: stats.revenue, subtitle: '+15.3% from last month', color: 'text-green-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-[#242424] p-6 rounded-lg relative overflow-hidden">
            <h3 className="text-gray-400 text-sm font-medium">{stat.title}</h3>
            <p className="text-3xl font-bold mt-2">{stat.value}</p>
            <p className={`text-xs mt-2 ${stat.color}`}>{stat.subtitle}</p>
            <div className="absolute top-6 right-6 w-10 h-10 bg-[#e50914] rounded flex items-center justify-center opacity-80"></div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="bg-[#242424] p-6 rounded-lg">
          <h3 className="font-medium mb-6">Monthly Views</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" axisLine={false} tickLine={false} />
                <YAxis stroke="#666" axisLine={false} tickLine={false} tickFormatter={(val) => val === 0 ? '0' : val} />
                <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none' }} />
                <Line type="monotone" dataKey="views" stroke="#e50914" strokeWidth={2} dot={{ fill: '#e50914', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-[#242424] p-6 rounded-lg">
          <h3 className="font-medium mb-6">Content by Genre</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" axisLine={false} tickLine={false} />
                <YAxis stroke="#666" axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#333' }} contentStyle={{ backgroundColor: '#333', border: 'none' }} />
                <Bar dataKey="value" fill="#e50914" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Trending Content */}
      <div className="bg-[#242424] rounded-lg p-6">
        <h3 className="font-medium mb-4">Top Trending Content</h3>
        <div className="space-y-4">
          {trendingContent.length > 0 ? trendingContent.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3 border-b border-[#333] last:border-0">
              <div className="flex items-center gap-4">
                <span className="text-gray-500 w-4">{item.id}</span>
                <span className="font-medium text-gray-200">{item.title}</span>
              </div>
              <div className="flex items-center gap-8">
                <span className="text-gray-400 text-sm">{item.views}</span>
                <span className="text-green-500 text-sm font-medium">{item.growth}</span>
              </div>
            </div>
          )) : (
            <p className="text-gray-500 text-sm italic py-4">No trending content available yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
