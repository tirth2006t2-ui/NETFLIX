import { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import logoImg from '../images/netflix_logo_new.png';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('isAdmin') === 'true');
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    setIsAdmin(localStorage.getItem('isAdmin') === 'true');
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Debounced search
  const debouncedSearch = useCallback((query) => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      if (query.trim()) {
        navigate(`/search?q=${encodeURIComponent(query)}`);
      }
    }, 500);
  }, [navigate]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/login');
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 flex justify-between items-center px-4 md:px-12 py-3 ${isScrolled ? 'bg-netflix-dark shadow-lg' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
      {/* Left side */}
      <div className="flex items-center gap-6">
        <Link to="/" className="cursor-pointer select-none mt-1">
          <img src={logoImg} alt="Netflix" className="h-10 md:h-12 lg:h-14 w-auto object-contain" />
        </Link>
        {user && (
          <ul className="hidden md:flex gap-6 text-[15px] font-medium text-gray-300 mt-1">
            <li className="hover:text-white transition"><Link to="/">Home</Link></li>
            <li className="hover:text-white transition"><Link to="/watchlist">Watchlist</Link></li>
          </ul>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Search */}
        {user && (
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                if (!searchOpen) setTimeout(() => searchRef.current?.focus(), 100);
              }}
              className="text-white cursor-pointer z-10"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white opacity-80 hover:opacity-100 transition-opacity">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
            <input
              ref={searchRef}
              type="text"
              placeholder="Titles, people, genres"
              value={searchQuery}
              onChange={handleSearchChange}
              className={`bg-black/80 border border-gray-600 text-white text-sm pl-3 pr-3 py-1.5 outline-none transition-all duration-300 ${searchOpen ? 'w-48 md:w-64 ml-2 opacity-100' : 'w-0 opacity-0 p-0 border-0'}`}
            />
          </form>
        )}

        {user ? (
          <div className="flex items-center gap-4 relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center overflow-hidden">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <span className="text-white text-xs hidden md:block">▼</span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-12 bg-black/95 border border-gray-700 rounded-md py-2 min-w-[180px] shadow-xl">
                <p className="px-4 py-2 text-sm text-gray-300 border-b border-gray-700">
                  {user.email}
                </p>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm font-semibold text-[#e50914] hover:text-white hover:bg-gray-800 transition">
                    Admin Portal
                  </Link>
                )}
                <Link to="/watchlist" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition">
                  Watchlist
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 border-t border-gray-700 cursor-pointer transition"
                >
                  Sign out of Netflix
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="bg-netflix-red text-white text-sm px-4 py-1.5 rounded cursor-pointer hover:bg-red-700 transition">
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
