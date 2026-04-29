import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import tmdbAxios from '../api/tmdbAxios';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const getTrailerUrl = async (id, title, type = 'movie') => {
  try {
    console.log(`[Player] Fetching videos for ${type} ID: ${id}...`);
    
    // 1. Fetch videos from TMDb API (try both with and without language restriction)
    const endpoints = [
      `/${type}/${id}/videos?api_key=${API_KEY}`,
      `/${type}/${id}/videos?api_key=${API_KEY}&language=en-US`
    ];

    let videos = [];
    for (const endpoint of endpoints) {
      try {
        const res = await tmdbAxios.get(endpoint, { timeout: 10000 });
        if (res.data && res.data.results && res.data.results.length > 0) {
          videos = res.data.results;
          console.log(`[Player] Full API response from ${endpoint}:`, res.data);
          break; // Stop checking endpoints once we find videos
        }
      } catch (err) {
        console.warn(`[Player] Failed to fetch from ${endpoint}:`, err.message);
      }
    }

    if (videos.length === 0) {
      console.log(`[Player] No videos found in API response for ${type} ID: ${id}`);
    } else {
      // 2. Filter videos for YouTube (Case-insensitive)
      const youtubeVideos = videos.filter(v => 
        v && v.site && v.site.toLowerCase() === 'youtube'
      );

      console.log(`[Player] Filtered YouTube videos:`, youtubeVideos);

      if (youtubeVideos.length > 0) {
        // 3. Prioritize 'Trailer' -> 'Teaser' -> 'Any' (Case-insensitive)
        const bestVideo = 
          youtubeVideos.find(v => v.type && v.type.toLowerCase() === 'trailer') ||
          youtubeVideos.find(v => v.type && v.type.toLowerCase() === 'teaser') ||
          youtubeVideos[0]; // Fallback to any YouTube video

        console.log(`[Player] Selected best video object:`, bestVideo);

        if (bestVideo && bestVideo.key) {
          // Return embed format
          return {
            url: `https://www.youtube.com/embed/${bestVideo.key}?autoplay=1&rel=0&modestbranding=1`,
            isEmbed: true
          };
        }
      }
    }

    // 4. If no video exists or no YouTube video is found, fallback to search
    throw new Error('No valid YouTube video found in TMDB results');

  } catch (error) {
    console.log(`[Player] Falling back to search URL due to:`, error.message);
    // 5. Handle edge cases by generating a search URL
    const searchQuery = encodeURIComponent(`${title} official trailer`);
    return {
      url: `https://www.youtube.com/results?search_query=${searchQuery}`,
      isEmbed: false
    };
  }
};

const Player = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const passedTitle = location.state?.title || '';
  
  const [videoData, setVideoData] = useState(null);
  const [movieTitle, setMovieTitle] = useState(passedTitle);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTrailer = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      let currentTitle = movieTitle;

      // Fetch title if we don't have it (needed for the fallback search)
      if (!currentTitle) {
        try {
          // Try movie first, then TV
          let detailRes;
          try {
            detailRes = await tmdbAxios.get(`/movie/${id}?api_key=${API_KEY}`);
          } catch (e) {
            detailRes = await tmdbAxios.get(`/tv/${id}?api_key=${API_KEY}`);
          }
          currentTitle = detailRes.data.title || detailRes.data.name || '';
          setMovieTitle(currentTitle);
        } catch (e) {
          console.error("Failed to fetch movie details");
        }
      }

      // First try as a movie, if it fails completely (not even a search fallback), try as tv
      let result = await getTrailerUrl(id, currentTitle, 'movie');
      
      // If the movie endpoint failed and gave us a search fallback, 
      // let's double check if it's actually a TV show before settling for the fallback.
      if (!result.isEmbed) {
        const tvResult = await getTrailerUrl(id, currentTitle, 'tv');
        if (tvResult.isEmbed) {
          result = tvResult;
        }
      }

      setVideoData(result);
      setLoading(false);

    } catch (err) {
      setError('An unexpected error occurred while loading the player.');
      setLoading(false);
    }
  }, [id, movieTitle]);

  useEffect(() => {
    loadTrailer();
  }, [loadTrailer]);

  // Keyboard: Escape to go back
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') navigate(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [navigate]);

  return (
    <div className="fixed inset-0 bg-black z-[9999] flex flex-col">
      {/* Top Navigation Bar */}
      <div className="flex items-center gap-4 px-6 py-3 bg-black/90 z-10 shrink-0">
        <button
          onClick={() => navigate(-1)}
          className="text-white hover:text-gray-300 transition cursor-pointer flex items-center gap-2 text-sm font-semibold"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back
        </button>
        {movieTitle && (
          <h1 className="text-white text-sm font-medium truncate opacity-70">
            {movieTitle}
          </h1>
        )}
      </div>

      {/* Main Player Area */}
      <div className="flex-1 flex items-center justify-center bg-[#0a0a0a]">
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 text-sm font-medium">Loading...</p>
          </div>
        ) : error ? (
          <div className="text-white text-center">
            <p className="text-xl mb-4">{error}</p>
            <button onClick={() => navigate(-1)} className="bg-netflix-red px-6 py-2 rounded font-bold hover:bg-red-700 transition">
              Go Back
            </button>
          </div>
        ) : videoData?.isEmbed ? (
          // 8. If embed URL exists -> show iframe player
          <div className="w-full h-full max-w-[1200px] max-h-[700px] mx-auto px-4 pb-4">
            <iframe
              src={videoData.url}
              className="w-full h-full rounded-lg border border-gray-800 shadow-2xl"
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              title={`${movieTitle} Trailer`}
            />
          </div>
        ) : (
          // 8. Else -> show fallback button
          <div className="flex flex-col items-center gap-6 text-center px-8 max-w-md mx-auto">
            <div className="w-20 h-20 rounded-full bg-gray-800/80 flex items-center justify-center text-4xl shadow-lg border border-gray-700">
              🎬
            </div>
            <div>
              <h2 className="text-white text-2xl font-bold mb-2">No Official Trailer Found</h2>
              <p className="text-gray-400 text-sm leading-relaxed">
                TMDb does not have a playable trailer for this title in their database. You can search YouTube directly instead.
              </p>
            </div>
            
            <div className="flex flex-col w-full gap-3 mt-4">
              <a
                href={videoData?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#FF0000] hover:bg-red-700 text-white font-bold px-6 py-3.5 rounded-lg transition shadow-lg"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                Watch Trailer on YouTube
              </a>
              <button
                onClick={() => navigate(-1)}
                className="w-full bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-lg transition"
              >
                Back to Browse
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Player;
