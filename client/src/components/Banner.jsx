import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const IMG_BASE = 'https://image.tmdb.org/t/p/original';

const Banner = () => {
  const [movies, setMovies]           = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navigate = useNavigate();

  // ── Fetch from backend only ──────────────────────────────────────────────
  useEffect(() => {
    fetch('http://localhost:5000/api/movies/featured')
      .then(r => r.json())
      .then(data => {
        const withBackdrop = (Array.isArray(data) ? data : []).filter(m => m.backdrop_path);
        setMovies(withBackdrop.slice(0, 10));
      })
      .catch(err => console.error('Banner fetch error:', err));
  }, []);

  // ── Auto-rotate ──────────────────────────────────────────────────────────
  const goToNext = useCallback(() => {
    if (movies.length === 0) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % movies.length);
      setIsTransitioning(false);
    }, 500);
  }, [movies.length]);

  useEffect(() => {
    if (movies.length <= 1) return;
    const interval = setInterval(goToNext, 5000);
    return () => clearInterval(interval);
  }, [movies.length, goToNext]);

  const handlePlay = () => {
    const movie = movies[currentIndex];
    if (movie) navigate(`/player/${movie.tmdb_id || movie.id}`, { state: { title: movie.title } });
  };

  const truncate = (str, n) => (str?.length > n ? str.substr(0, n - 1) + '…' : str);

  const movie = movies[currentIndex];

  if (!movie) {
    return <div className="h-[448px] bg-netflix-dark w-full animate-pulse" />;
  }

  return (
    <header className="relative h-[448px] md:h-[600px] text-white overflow-hidden">
      {/* Background image with crossfade */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out"
        style={{
          backgroundImage: `url("${IMG_BASE}${movie.backdrop_path}")`,
          opacity: isTransitioning ? 0 : 1,
        }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

      {/* Content */}
      <div className="relative z-10 ml-8 pt-36 md:pt-64 h-[190px]">
        <h1 className="text-3xl md:text-5xl font-extrabold mb-2 drop-shadow-lg">
          {movie.title}
        </h1>

        <div className="flex gap-2 mb-4">
          <button
            onClick={handlePlay}
            className="cursor-pointer text-black outline-none border-none font-bold rounded px-8 py-2 bg-white hover:bg-white/80 transition shadow flex items-center gap-2"
          >
            <span>▶</span> Play
          </button>
          <button className="cursor-pointer text-white outline-none border-none font-bold rounded px-8 py-2 bg-[rgba(51,51,51,0.5)] hover:bg-[rgba(51,51,51,0.8)] transition shadow">
            Watchlist
          </button>
        </div>

        <p className="leading-[1.3] pt-[1rem] text-[0.8rem] md:text-base max-w-[360px] md:max-w-xl h-20 drop-shadow-md">
          {truncate(movie.overview, 150)}
        </p>
      </div>

      {/* Pagination dots */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {movies.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setIsTransitioning(true);
              setTimeout(() => { setCurrentIndex(i); setIsTransitioning(false); }, 500);
            }}
            className={`w-2.5 h-2.5 rounded-full border-none cursor-pointer transition-all duration-300 ${
              i === currentIndex ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 w-full h-[7.4rem] bg-gradient-to-t from-netflix-dark to-transparent" />
    </header>
  );
};

export default Banner;
