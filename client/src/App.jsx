import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { AdminMoviesProvider } from './context/AdminMoviesContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Watchlist from './pages/Watchlist';
import MovieDetails from './pages/MovieDetails';
import Search from './pages/Search';
import Player from './pages/Player';
import PlanSelection from './pages/PlanSelection';
import Payment from './pages/Payment';
import './index.css';

import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminContent from './pages/admin/AdminContent';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAnalytics from './pages/admin/AdminAnalytics';

function App() {
  return (
    <Router>
      <AuthProvider>
        <WatchlistProvider>
          <AdminMoviesProvider>
          <div className="bg-netflix-dark min-h-screen">
            {/* The routes structure below decides whether to show Navbar or not. Admin layout has its own sidebar. */}
            <Routes>
              {/* Admin Routes - No public Navbar */}
              <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminLayout /></ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="content" element={<AdminContent />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                {/* Fallback settings route */}
                <Route path="settings" element={<div className="p-8 text-xl">Settings coming soon</div>} />
              </Route>

              {/* Public/User Routes */}
              <Route path="*" element={
                <>
                  <Navbar />
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/plan-selection" element={<PlanSelection />} />
                    <Route path="/payment" element={<Payment />} />
                    <Route path="/" element={<Home />} />
                    <Route
                      path="/watchlist"
                      element={
                        <ProtectedRoute>
                          <Watchlist />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/movie/:id" element={<MovieDetails />} />
                    <Route path="/search" element={<Search />} />
                    <Route path="/player/:id" element={<Player />} />
                  </Routes>
                </>
              } />
            </Routes>
          </div>
          </AdminMoviesProvider>
        </WatchlistProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
