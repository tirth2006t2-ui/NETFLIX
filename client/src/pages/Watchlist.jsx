import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import WatchlistContext from '../context/WatchlistContext';

const base_url = 'https://image.tmdb.org/t/p/original/';

const Watchlist = () => {
  const { watchlist, removeFromWatchlist } = useContext(WatchlistContext);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-netflix-dark text-white pt-24 px-6 md:px-16">
      <h1 className="text-3xl md:text-4xl font-bold mb-8">My List</h1>

      {watchlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-gray-400">
          <p className="text-6xl mb-4">📺</p>
          <p className="text-xl mb-2">Your watchlist is empty</p>
          <p className="text-sm mb-6">Browse movies and add them to your list</p>
          <button
            onClick={() => navigate('/')}
            className="bg-netflix-red text-white px-6 py-2 rounded hover:bg-red-700 transition cursor-pointer"
          >
            Browse Movies
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {watchlist.map((item) => (
            <div key={item._id} className="group relative cursor-pointer">
              <img
                loading="lazy"
                src={`${base_url}${item.movieDetails.backdrop_path || item.movieDetails.poster_path}`}
                alt={item.movieDetails.title}
                className="w-full h-[160px] object-cover rounded-md transition-transform duration-300 group-hover:scale-105"
                onClick={() => navigate(`/movie/${item.movieId}`)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex flex-col justify-end p-3">
                <p className="text-sm font-bold truncate">{item.movieDetails.title}</p>
                {item.movieDetails.vote_average && (
                  <p className="text-green-400 text-xs">{Math.round(item.movieDetails.vote_average * 10)}% Match</p>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromWatchlist(item._id);
                  }}
                  className="mt-1 text-xs text-red-400 hover:text-red-300 self-start cursor-pointer"
                >
                  ✕ Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
