import { createContext, useState, useEffect, useContext } from 'react';
import axios from '../api/axios';
import AuthContext from './AuthContext';

const WatchlistContext = createContext();

export const WatchlistProvider = ({ children }) => {
  const [watchlist, setWatchlist] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      fetchWatchlist();
    } else {
      setWatchlist([]);
    }
  }, [user]);

  const fetchWatchlist = async () => {
    try {
      const res = await axios.get('/watchlist');
      setWatchlist(res.data);
    } catch (err) {
      console.error('Failed to fetch watchlist', err);
    }
  };

  const addToWatchlist = async (movieId, movieDetails) => {
    try {
      const res = await axios.post('/watchlist/add', { movieId, movieDetails });
      setWatchlist(prev => [res.data, ...prev]);
      return true;
    } catch (err) {
      console.error('Failed to add to watchlist', err);
      return false;
    }
  };

  const removeFromWatchlist = async (entryId) => {
    try {
      await axios.delete(`/watchlist/${entryId}`);
      setWatchlist(prev => prev.filter(item => item._id !== entryId));
      return true;
    } catch (err) {
      console.error('Failed to remove from watchlist', err);
      return false;
    }
  };

  return (
    <WatchlistContext.Provider value={{ watchlist, fetchWatchlist, addToWatchlist, removeFromWatchlist }}>
      {children}
    </WatchlistContext.Provider>
  );
};

export default WatchlistContext;
