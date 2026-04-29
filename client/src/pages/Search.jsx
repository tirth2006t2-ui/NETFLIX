import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

const Search = () => {
  const [searchParams]  = useSearchParams();
  const query           = searchParams.get('q') || '';
  const [results, setResults]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const searchMovies = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res  = await fetch(
        `http://localhost:5000/api/movies/search?q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      setResults(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { searchMovies(query); }, [query, searchMovies]);

  return (
    <div className="min-h-screen bg-netflix-dark text-white pt-24 px-6 md:px-16">
      <h1 className="text-2xl font-bold mb-6">
        {query ? `Results for "${query}"` : 'Search Movies'}
      </h1>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="bg-gray-800 rounded-md h-[280px] animate-pulse" />
          ))}
        </div>
      ) : results.length === 0 && query ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-gray-400">
          <p className="text-xl">No results found for "{query}"</p>
          <p className="text-sm mt-2">Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results.map(movie =>
            movie.poster_path && (
              <div
                key={movie.id}
                className="cursor-pointer group relative overflow-hidden rounded-md"
                onClick={() => navigate(`/movie/${movie.tmdb_id || movie.id}`)}
              >
                <img
                  loading="lazy"
                  src={`${IMG_BASE}${movie.poster_path}`}
                  alt={movie.title}
                  className="w-full h-[280px] object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                  <p className="text-sm font-bold">{movie.title}</p>
                  <p className="text-green-400 text-xs">
                    {Math.round((parseFloat(movie.rating) || 0) * 10)}% Match
                  </p>
                  <p className="text-gray-300 text-xs mt-1">
                    {(movie.release_date || '').split('-')[0]}
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
