import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AdminMoviesContext = createContext({
  publicMovies: [],
  publicMovieIds: new Set(),
  refresh: () => {},
});

export const AdminMoviesProvider = ({ children }) => {
  const [publicMovies, setPublicMovies] = useState([]);

  const refresh = useCallback(() => {
    fetch('http://localhost:5000/api/movies')
      .then(r => r.json())
      .then(data => setPublicMovies(Array.isArray(data) ? data : []))
      .catch(err => console.error('Could not load public movies:', err));
  }, []);

  // Load on mount
  useEffect(() => { refresh(); }, [refresh]);

  // Set of tmdb_ids for O(1) lookup
  const publicMovieIds = new Set(publicMovies.map(m => Number(m.tmdb_id)));

  return (
    <AdminMoviesContext.Provider value={{ publicMovies, publicMovieIds, refresh }}>
      {children}
    </AdminMoviesContext.Provider>
  );
};

export const useAdminMovies = () => useContext(AdminMoviesContext);

export default AdminMoviesContext;
