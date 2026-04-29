import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminAnalytics = () => {
  const areaData = [
    { name: 'Mon', value: 0 },
    { name: 'Tue', value: 0 },
    { name: 'Wed', value: 0 },
    { name: 'Thu', value: 0 },
    { name: 'Fri', value: 0 },
    { name: 'Sat', value: 0 },
    { name: 'Sun', value: 0 },
  ];

  const pieData = [
    { name: 'Smart TV', value: 0 },
    { name: 'Mobile', value: 0 },
    { name: 'Desktop', value: 0 },
    { name: 'Tablet', value: 0 },
  ];

  const COLORS = ['#e50914', '#b20710', '#85050c', '#590308'];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold mb-6">Analytics & Insights</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { title: 'Avg Watch Time', value: '0h 0m', subtitle: 'No data yet', color: 'text-gray-500' },
          { title: 'Active Users', value: '0', subtitle: 'No data yet', color: 'text-gray-500' },
          { title: 'Peak Hours', value: '-', subtitle: 'No data yet', color: 'text-gray-500' },
          { title: 'Top Region', value: '-', subtitle: 'No data yet', color: 'text-gray-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-[#242424] p-6 rounded-lg relative overflow-hidden flex items-start gap-4">
            <div className="w-10 h-10 bg-[#e50914] rounded shrink-0"></div>
            <div>
              <h3 className="text-gray-400 text-sm font-medium">{stat.title}</h3>
              <p className="text-xl font-bold mt-1">{stat.value}</p>
              <p className={`text-xs mt-1 ${stat.color}`}>{stat.subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="col-span-2 bg-[#242424] p-6 rounded-lg">
          <h3 className="font-medium mb-6">Weekly Watch Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" axisLine={false} tickLine={false} />
                <YAxis stroke="#666" axisLine={false} tickLine={false} tickFormatter={(val) => val === 0 ? '0' : val} />
                <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none' }} />
                <Area type="monotone" dataKey="value" stroke="#e50914" fill="#e50914" fillOpacity={0.3} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-[#242424] p-6 rounded-lg">
          <h3 className="font-medium mb-6">Device Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Custom Legend */}
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2 text-gray-400">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                {entry.name} {entry.value}%
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
