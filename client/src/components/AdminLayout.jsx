import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Film, Users, LogOut } from 'lucide-react';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const AdminLayout = () => {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Content', path: '/admin/content', icon: <Film size={20} /> },
    { name: 'Users', path: '/admin/users', icon: <Users size={20} /> },

  ];

  return (
    <div className="flex h-screen bg-[#141414] text-white">
      {/* Sidebar */}
      <div className="w-64 bg-[#141414] border-r border-[#333] flex flex-col pt-6">
        <div className="px-8 mb-8">
          <img src="/src/images/netflix_logo_new.png" alt="Netflix" className="h-10 md:h-12 w-auto object-contain" />
          <p className="text-gray-400 text-sm mt-2">Admin Portal</p>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-md transition-colors ${
                  isActive
                    ? 'bg-[#e50914] text-white'
                    : 'text-gray-300 hover:bg-[#333] hover:text-white'
                }`
              }
            >
              {item.icon}
              <span className="font-medium">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 mb-4">
          <button
            onClick={handleLogout}
            className="flex items-center gap-4 px-4 py-3 w-full text-gray-300 hover:text-white hover:bg-[#333] rounded-md transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-[#181818] p-8">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
