import { useState, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import tmdbAxios from '../api/tmdbAxios';
import MovieCard from './MovieCard';
import AuthContext from '../context/AuthContext';
import WatchlistContext from '../context/WatchlistContext';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const base_url = 'https://image.tmdb.org/t/p/original/';

const MovieModal = ({ movie: basicMovie, onClose }) => {
  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useContext(WatchlistContext);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);



  useEffect(() => {
    async function fetchDetails() {
      const id = basicMovie.id;
      try {
        const res = await tmdbAxios.get(`/movie/${id}?api_key=${API_KEY}&language=en-US`, { timeout: 10000 });
        setMovie(res.data);

        try {
          const simRes = await tmdbAxios.get(`/movie/${id}/similar?api_key=${API_KEY}&language=en-US`, { timeout: 10000 });
          setSimilar(simRes.data.results?.slice(0, 12) || []);
        } catch (e) { /* ignore */ }
      } catch (err) {
        try {
          const tvRes = await tmdbAxios.get(`/tv/${id}?api_key=${API_KEY}&language=en-US`, { timeout: 10000 });
          setMovie(tvRes.data);

          try {
            const simRes = await tmdbAxios.get(`/tv/${id}/similar?api_key=${API_KEY}&language=en-US`, { timeout: 10000 });
            setSimilar(simRes.data.results?.slice(0, 12) || []);
          } catch (e) { /* ignore */ }
        } catch (err2) {
          setMovie(basicMovie);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [basicMovie]);

  useEffect(() => {
    if (movie && watchlist.length > 0) {
      const found = watchlist.find(item => item.movieId === movie.id);
      setAdded(!!found);
    }
  }, [movie, watchlist]);

  const handleWatchlist = async () => {
    if (!user) {
      onClose();
      navigate('/login');
      return;
    }
    if (added) {
      const entry = watchlist.find(item => item.movieId === movie.id);
      if (entry) {
        await removeFromWatchlist(entry._id);
        setAdded(false);
      }
    } else {
      const success = await addToWatchlist(movie.id, {
        title: movie.title || movie.name,
        backdrop_path: movie.backdrop_path,
        poster_path: movie.poster_path,
        overview: movie.overview,
        vote_average: movie.vote_average,
        release_date: movie.release_date || movie.first_air_date
      });
      if (success) setAdded(true);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePlayClick = () => {
    onClose();
    const m = movie || basicMovie;
    navigate(`/player/${m.id}`, { state: { title: m.title || m.name || m.original_name } });
  };

  const displayMovie = movie || basicMovie;
  const year = (displayMovie.release_date || displayMovie.first_air_date || '').split('-')[0];
  const runtime = displayMovie.runtime 
    ? `${Math.floor(displayMovie.runtime / 60)}h ${displayMovie.runtime % 60}m`
    : displayMovie.episode_run_time?.[0] 
      ? `${displayMovie.episode_run_time[0]}m/ep`
      : null;
  const rating = displayMovie.vote_average ? Math.round(displayMovie.vote_average * 10) : null;
  const language = displayMovie.original_language?.toUpperCase();
  const genres = displayMovie.genres || [];
  const seasons = displayMovie.number_of_seasons;



  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto"
      onClick={onClose}
    >
      {/* Backdrop overlay */}
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
      
      {/* Modal */}
      <div 
        className="relative w-full max-w-[900px] bg-[#181818] rounded-xl overflow-hidden shadow-2xl my-8 mx-4 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#181818] border border-gray-600 flex items-center justify-center text-white hover:bg-gray-700 transition cursor-pointer text-lg"
        >
          ✕
        </button>

        {loading ? (
          <div className="h-[500px] flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-netflix-red border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {/* Hero Backdrop */}
            <div className="relative w-full h-[400px] md:h-[500px]">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url("${base_url}${displayMovie.backdrop_path || displayMovie.poster_path}")`,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#181818]/60 to-transparent" />

              {/* Title & buttons over the image */}
              <div className="absolute bottom-8 left-8 right-8 z-10">
                <h1 className="text-3xl md:text-5xl font-black mb-1 drop-shadow-lg leading-tight">
                  {displayMovie.title || displayMovie.name}
                </h1>

                {displayMovie.tagline && (
                  <p className="text-sm text-blue-400 font-semibold mb-3">{displayMovie.tagline}</p>
                )}

                {/* Meta info */}
                <div className="flex items-center gap-2 text-sm text-gray-300 mb-4 flex-wrap">
                  {year && <span className="font-medium">{year}</span>}
                  {year && rating && <span className="text-gray-500">•</span>}
                  {rating && (
                    <span className="border border-gray-500 px-1.5 py-0.5 text-xs rounded">
                      {rating >= 70 ? 'U/A 13+' : rating >= 50 ? 'U/A 16+' : 'A'}
                    </span>
                  )}
                  {runtime && <span className="text-gray-500">•</span>}
                  {runtime && <span>{runtime}</span>}
                  {seasons && <span className="text-gray-500">•</span>}
                  {seasons && <span>{seasons} Season{seasons > 1 ? 's' : ''}</span>}
                  {language && <span className="text-gray-500">•</span>}
                  {language && <span>{language}</span>}
                </div>

                {/* Buttons */}
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handlePlayClick}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-pink-500 hover:from-blue-600 hover:to-pink-600 text-white font-bold px-8 py-3 rounded-lg transition cursor-pointer shadow-lg"
                  >
                    <span>▶</span> Watch Now
                  </button>
                  <button
                    onClick={handleWatchlist}
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center text-xl transition cursor-pointer ${
                      added 
                        ? 'border-green-500 text-green-500 bg-green-500/10 hover:bg-green-500/20' 
                        : 'border-gray-400 text-gray-300 hover:border-white hover:text-white'
                    }`}
                    title={added ? 'Remove from Watchlist' : 'Add to Watchlist'}
                  >
                    {added ? '✓' : '+'}
                  </button>
                </div>
              </div>
            </div>

            {/* Description & Genres */}
            <div className="px-8 pb-6 pt-2">
              <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-5">
                {displayMovie.overview || 'No description available.'}
              </p>

              {genres.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap text-sm font-semibold text-white mb-2">
                  {genres.map((g, i) => (
                    <span key={g.id}>
                      {g.name}{i < genres.length - 1 && <span className="text-gray-500 ml-2">|</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* More Like This */}
            {similar.length > 0 && (
              <div className="px-8 pb-8">
                <h2 className="text-xl font-bold mb-4">More Like This</h2>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {similar.filter(m => m.poster_path || m.backdrop_path).map(m => (
                    <div 
                      key={m.id} 
                      className="cursor-pointer rounded-md overflow-hidden bg-[#2f2f2f] hover:ring-2 hover:ring-white/30 transition group"
                      onClick={() => { onClose(); navigate(`/movie/${m.id}`); }}
                    >
                      <img
                        loading="lazy"
                        src={`https://image.tmdb.org/t/p/w300/${m.backdrop_path || m.poster_path}`}
                        alt={m.title || m.name}
                        className="w-full h-[100px] object-cover"
                      />
                      <div className="p-2">
                        <p className="text-xs font-semibold truncate text-gray-200">{m.title || m.name}</p>
                        {m.vote_average > 0 && (
                          <p className="text-[10px] text-green-400 mt-0.5">{Math.round(m.vote_average * 10)}% Match</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default MovieModal;
