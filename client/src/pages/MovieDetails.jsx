import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import YouTube from 'react-youtube';
import tmdbAxios from '../api/tmdbAxios';
import WatchlistContext from '../context/WatchlistContext';
import AuthContext from '../context/AuthContext';
import { useContext } from 'react';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const base_url = 'https://image.tmdb.org/t/p/original/';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [trailerKey, setTrailerKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const { user } = useContext(AuthContext);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useContext(WatchlistContext);

  useEffect(() => {
    async function fetchMovie() {
      try {
        const movieRes = await tmdbAxios.get(`/movie/${id}?api_key=${API_KEY}&language=en-US`);
        setMovie(movieRes.data);

        const videoRes = await tmdbAxios.get(`/movie/${id}/videos?api_key=${API_KEY}&language=en-US`);
        const trailer = videoRes.data.results.find(
          (vid) => vid.type === 'Trailer' && vid.site === 'YouTube'
        );
        if (trailer) setTrailerKey(trailer.key);
      } catch (err) {
        // Try TV show if movie fails
        try {
          const tvRes = await tmdbAxios.get(`/tv/${id}?api_key=${API_KEY}&language=en-US`);
          setMovie(tvRes.data);

          const videoRes = await tmdbAxios.get(`/tv/${id}/videos?api_key=${API_KEY}&language=en-US`);
          const trailer = videoRes.data.results.find(
            (vid) => vid.type === 'Trailer' && vid.site === 'YouTube'
          );
          if (trailer) setTrailerKey(trailer.key);
        } catch (err2) {
          console.error('Failed to fetch movie details', err2);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchMovie();
  }, [id]);

  useEffect(() => {
    if (movie && watchlist.length > 0) {
      const found = watchlist.find(item => item.movieId === movie.id);
      setAdded(!!found);
    }
  }, [movie, watchlist]);

  const handleWatchlist = async () => {
    if (!user) {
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

  const opts = {
    height: '500',
    width: '100%',
    playerVars: {
      autoplay: 0,
    },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-netflix-dark flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-netflix-dark flex items-center justify-center text-white text-xl">
        Movie not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-dark text-white">
      {/* Backdrop */}
      <div
        className="relative w-full h-[50vh] md:h-[70vh] bg-cover bg-center"
        style={{
          backgroundImage: `url("${base_url}${movie.backdrop_path}")`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark via-netflix-dark/60 to-transparent" />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-24 left-6 z-10 bg-black/50 hover:bg-black/80 text-white rounded-full w-10 h-10 flex items-center justify-center transition cursor-pointer"
        >
          ←
        </button>
      </div>

      {/* Content */}
      <div className="relative -mt-40 z-10 px-6 md:px-16 max-w-5xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-3">
          {movie.title || movie.name}
        </h1>

        <div className="flex items-center gap-4 mb-6 text-sm text-gray-300">
          <span className="text-green-400 font-bold">{Math.round((movie.vote_average || 0) * 10)}% Match</span>
          <span>{movie.release_date || movie.first_air_date}</span>
          {movie.runtime && <span>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span>}
        </div>

        <div className="flex gap-3 mb-8">
          {trailerKey && (
            <a href={`#trailer`} className="bg-white text-black font-bold px-8 py-2.5 rounded hover:bg-white/80 transition inline-flex items-center gap-2">
              ▶ Play Trailer
            </a>
          )}
          <button
            onClick={handleWatchlist}
            className={`border-2 font-bold px-8 py-2.5 rounded transition cursor-pointer ${added ? 'border-green-500 text-green-500 hover:border-green-400' : 'border-gray-400 text-gray-300 hover:border-white hover:text-white'}`}
          >
            {added ? '✓ In My List' : '+ My List'}
          </button>
        </div>

        <p className="text-base md:text-lg leading-relaxed text-gray-200 mb-10 max-w-3xl">
          {movie.overview}
        </p>

        {movie.genres && (
          <div className="flex flex-wrap gap-2 mb-10">
            {movie.genres.map(g => (
              <span key={g.id} className="bg-gray-800 text-gray-300 text-xs px-3 py-1 rounded-full">{g.name}</span>
            ))}
          </div>
        )}

        {/* Trailer */}
        {trailerKey && (
          <div id="trailer" className="mb-16">
            <h2 className="text-2xl font-bold mb-4">Trailer</h2>
            <div className="rounded-lg overflow-hidden shadow-2xl">
              <YouTube videoId={trailerKey} opts={opts} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetails;
