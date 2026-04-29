import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MovieModal from './MovieModal';

const base_url = 'https://image.tmdb.org/t/p/w500/';

const genreMap = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action & Adventure', 10762: 'Kids', 10765: 'Sci-Fi & Fantasy', 10768: 'War & Politics'
};

const MovieCard = ({ movie, isLargeRow = false, isContinueWatching = false }) => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const hoverTimeout = useRef(null);
  const cardRef = useRef(null);

  if (!movie?.poster_path && !movie?.backdrop_path) return null;

  const year = (movie.release_date || movie.first_air_date || '').split('-')[0];
  const rating = movie.vote_average ? Math.round(movie.vote_average * 10) : null;

  const handleMouseEnter = () => {
    hoverTimeout.current = setTimeout(() => setIsHovered(true), 400);
  };

  const handleMouseLeave = () => {
    clearTimeout(hoverTimeout.current);
    setIsHovered(false);
  };

  const handleClick = (e) => {
    e.stopPropagation();
    setIsHovered(false);
    setShowModal(true);
  };

  const truncate = (str, n) => {
    return str?.length > n ? str.substr(0, n - 1) + '...' : str;
  };

  return (
    <>
      <div
        ref={cardRef}
        className={`group relative flex-shrink-0 mr-2.5 cursor-pointer flex flex-col ${isLargeRow ? 'w-[166px]' : 'w-[250px]'}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        style={{ zIndex: isHovered ? 20 : 1 }}
      >
        {/* Base image */}
        <div className="relative w-full">
          <img
            loading="lazy"
            className={`w-full object-cover rounded-md shadow-lg transition-all duration-300 ${
              isLargeRow ? 'h-[250px]' : 'h-[150px]'
            } ${isHovered ? 'opacity-0' : 'opacity-100'}`}
            src={`${base_url}${isLargeRow ? movie.poster_path : movie.backdrop_path}`}
            alt={movie?.name || movie?.title}
          />
          {isContinueWatching && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600 rounded-b-md overflow-hidden">
              <div 
                className="h-full bg-netflix-red" 
                style={{ width: `${Math.floor(Math.random() * 80) + 10}%` }}
              ></div>
            </div>
          )}
        </div>

        {/* Title Below Image */}
        <div className="mt-2 text-center px-1">
          <h3 className="text-white text-sm md:text-base font-bold truncate group-hover:text-netflix-red transition-colors duration-300 drop-shadow-md">
            {movie?.title || movie?.name || movie?.original_name}
          </h3>
        </div>

        {/* Hover Preview Card */}
        {isHovered && (
          <div 
            className="absolute left-1/2 -translate-x-1/2 w-[280px] bg-[#181818] rounded-lg shadow-2xl overflow-hidden animate-card-pop"
            style={{ 
              top: isLargeRow ? '-20px' : '-40px',
              zIndex: 30,
            }}
          >
            {/* Preview image */}
            <div className="relative">
              <img
                src={`${base_url}${movie.poster_path || movie.backdrop_path}`}
                alt={movie?.name || movie?.title}
                className="w-full h-[200px] object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#181818] to-transparent h-16" />
            </div>

            {/* Preview content */}
            <div className="p-4 pt-3">
              {/* Buttons Row */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/player/${movie.id}`, { state: { title: movie?.name || movie?.title } });
                    }}
                    className="w-8 h-8 md:w-9 md:h-9 bg-white rounded-full flex items-center justify-center hover:bg-gray-200 transition cursor-pointer"
                  >
                    <span className="text-black text-sm ml-0.5">▶</span>
                  </button>
                  <button
                    className="w-8 h-8 md:w-9 md:h-9 rounded-full border-2 border-gray-400 bg-[#2a2a2a]/60 flex items-center justify-center text-white hover:border-white hover:bg-[#2a2a2a] transition cursor-pointer"
                    title="Add to Watchlist"
                  >
                    <span className="text-xl leading-none -mt-0.5">+</span>
                  </button>
                  <button
                    className="w-8 h-8 md:w-9 md:h-9 rounded-full border-2 border-gray-400 bg-[#2a2a2a]/60 flex items-center justify-center text-white hover:border-white hover:bg-[#2a2a2a] transition cursor-pointer"
                    title="I like this"
                  >
                    <span className="text-sm">👍</span>
                  </button>
                  <button
                    className="w-8 h-8 md:w-9 md:h-9 rounded-full border-2 border-gray-400 bg-[#2a2a2a]/60 flex items-center justify-center text-white hover:border-white hover:bg-[#2a2a2a] transition cursor-pointer"
                    title="Not for me"
                  >
                    <span className="text-sm">👎</span>
                  </button>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowModal(true);
                    setIsHovered(false);
                  }}
                  className="w-8 h-8 md:w-9 md:h-9 rounded-full border-2 border-gray-400 bg-[#2a2a2a]/60 flex items-center justify-center text-white hover:border-white hover:bg-[#2a2a2a] transition cursor-pointer"
                  title="More Info"
                >
                  <span className="text-xs">▼</span>
                </button>
              </div>

              {/* Meta info */}
              <div className="flex items-center gap-2 text-[12px] font-semibold mb-2 flex-wrap">
                <span className="text-green-500 font-bold">{rating ? `${rating}% Match` : '98% Match'}</span>
                
                <span className="bg-[#e50914] text-white text-[10px] px-1.5 py-0.5 rounded-sm">
                  {rating >= 70 ? '15' : rating >= 50 ? '12' : '18'}
                </span>
                
                <span className="text-gray-300">
                  {movie.media_type === 'tv' ? '2 Seasons' : '2h 15m'}
                </span>
                
                <span className="border border-gray-500 text-gray-300 text-[9px] px-1 py-0.5 rounded-sm tracking-widest">
                  HD
                </span>
              </div>

              {/* Tags */}
              <div className="text-[12px] text-gray-300 font-medium">
                {movie.genre_ids && movie.genre_ids.length > 0 ? 
                  movie.genre_ids.slice(0, 3).map(id => genreMap[id]).filter(Boolean).join(' • ') 
                  : 'Gritty • Emotional • Drama'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full Detail Modal */}
      {showModal && (
        <MovieModal 
          movie={movie} 
          onClose={() => setShowModal(false)} 
        />
      )}
    </>
  );
};

export default MovieCard;
