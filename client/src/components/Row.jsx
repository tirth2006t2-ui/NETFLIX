import { useState, useEffect, useRef } from 'react';
import MovieCard from './MovieCard';

const Row = ({ title, backendUrl, isLargeRow = false, isContinueWatching = false }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const rowRef = useRef(null);

  useEffect(() => {
    if (!backendUrl) { setLoading(false); return; }

    let isMounted = true;
    setLoading(true);

    fetch(`http://localhost:5000${backendUrl}`)
      .then(r => r.json())
      .then(data => {
        if (!isMounted) return;
        // Normalise DB row → shape expected by MovieCard
        const normalised = (Array.isArray(data) ? data : []).map(m => ({
          id:            Number(m.tmdb_id) || m.id,   // MovieCard & navigate use this
          dbId:          m.id,                          // keep DB id handy
          title:         m.title,
          name:          m.title,
          overview:      m.overview,
          poster_path:   m.poster_path,
          backdrop_path: m.backdrop_path,
          vote_average:  parseFloat(m.rating) || 0,
          release_date:  m.release_date,
          genre_ids:     [],                            // not stored per row
        }));
        setMovies(normalised);
        setLoading(false);
      })
      .catch(err => {
        console.error(`Row "${title}" fetch error:`, err);
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [backendUrl, title]);

  const scroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left'
        ? scrollLeft - clientWidth * 0.75
        : scrollLeft + clientWidth * 0.75;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="ml-5 mb-6 text-white">
      <h2 className="text-lg md:text-xl font-bold mb-3">{title}</h2>

      {loading ? (
        <div className="flex gap-2.5 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className={`flex-shrink-0 bg-gray-800 rounded-md animate-pulse ${
                isLargeRow ? 'w-[166px] h-[250px]' : 'w-[250px] h-[150px]'
              }`}
            />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <p className="text-gray-500 text-sm italic">No content available yet — check back soon!</p>
      ) : (
        <div className="relative group/row">
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-0 bottom-0 z-10 w-10 bg-black/50 text-white opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer hover:bg-black/80 flex items-center justify-center"
          >
            ◀
          </button>

          <div ref={rowRef} className="flex overflow-x-scroll no-scrollbar p-5 pl-0 scroll-smooth">
            {movies.map(movie => (
              <MovieCard
                key={movie.id}
                movie={movie}
                isLargeRow={isLargeRow}
                isContinueWatching={isContinueWatching}
              />
            ))}
          </div>

          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-0 bottom-0 z-10 w-10 bg-black/50 text-white opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer hover:bg-black/80 flex items-center justify-center"
          >
            ▶
          </button>
        </div>
      )}
    </div>
  );
};

export default Row;
