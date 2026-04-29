/**
 * AdminContent.jsx
 *
 * Three-tab admin content management panel:
 *   1. Admin Pool      – movies fetched from TMDB, awaiting approval
 *   2. Public Movies   – movies visible to users (admin can hide them)
 *   3. Fetch from TMDB – search / browse TMDB and add results to admin pool
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import axios from '../../api/axios';
import { useAdminMovies } from '../../context/AdminMoviesContext';
import {
  Plus, Trash2, Star, Search, RefreshCw,
  Eye, ChevronRight, CloudDownload,
} from 'lucide-react';

const IMG_BASE = 'https://image.tmdb.org/t/p/w92';
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;

// ── Small helpers ─────────────────────────────────────────────────────────────

const Badge = ({ children, color = 'blue' }) => {
  const colours = {
    blue:   'bg-blue-500/20 text-blue-400',
    green:  'bg-green-500/20 text-green-400',
    red:    'bg-red-500/20 text-red-400',
    yellow: 'bg-yellow-500/20 text-yellow-400',
    gray:   'bg-gray-700 text-gray-400',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colours[color] || colours.blue}`}>
      {children}
    </span>
  );
};

const Poster = ({ path, title }) =>
  path ? (
    <img src={`${IMG_BASE}${path}`} alt={title} className="w-12 h-[72px] object-cover rounded" />
  ) : (
    <div className="w-12 h-[72px] bg-gray-700 rounded flex items-center justify-center text-[10px] text-gray-400">
      No img
    </div>
  );

// ── Toast notification ────────────────────────────────────────────────────────

const Toast = ({ message, type = 'success', onClose }) => (
  <div
    className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-lg shadow-lg text-white text-sm font-medium animate-slide-up
      ${type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}
  >
    <span>{message}</span>
    <button onClick={onClose} className="ml-2 text-white/70 hover:text-white">✕</button>
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────

const AdminContent = () => {
  const [activeTab, setActiveTab] = useState('pool');     // 'pool' | 'public' | 'fetch'

  // Pool state
  const [poolMovies, setPoolMovies]     = useState([]);
  const [poolLoading, setPoolLoading]   = useState(false);

  // Public state
  const [publicMovies, setPublicMovies] = useState([]);
  const [pubLoading, setPubLoading]     = useState(false);
  const [showHidden, setShowHidden]     = useState(false);

  // Fetch-from-TMDB state
  const [fetchQuery, setFetchQuery]     = useState('');
  const [fetchPage,  setFetchPage]      = useState(1);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchResult, setFetchResult]   = useState(null);   // { inserted, total, message }

  // Auto-seed state
  const [autoSeedLoading, setAutoSeedLoading] = useState(false);
  const [autoSeedStatus,  setAutoSeedStatus]  = useState('');  // progress text
  const autoSeedFired = useRef(false); // prevent repeated auto-trigger

  // Toast
  const [toast, setToast] = useState(null);

  const { refresh: refreshContext } = useAdminMovies();

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── One-click auto-seed ───────────────────────────────────────────────────
  // Fetches 5 pages of popular movies from TMDB in the BROWSER (avoids server network block),
  // splits by rating (< 8 → public_movies, >= 8 → admin_pool), sends to backend in one call.
  const autoSeedDb = async () => {
    if (!TMDB_API_KEY) {
      showToast('VITE_TMDB_API_KEY not set in .env', 'error');
      return;
    }
    if (autoSeedLoading) return; // prevent double-trigger
    setAutoSeedLoading(true);
    setAutoSeedStatus('Starting…');

    const publicList = [];
    const poolList   = [];
    const PAGES = 5;
    let fetchErrors = 0;

    for (let page = 1; page <= PAGES; page++) {
      setAutoSeedStatus(`Fetching page ${page} of ${PAGES} from TMDB…`);
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        const url = `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`;
        const res  = await fetch(url, { signal: controller.signal });
        clearTimeout(timeout);
        if (!res.ok) throw new Error(`TMDB ${res.status}`);
        const data = await res.json();
        for (const m of (data.results || [])) {
          if ((m.vote_average || 0) >= 8) poolList.push(m);
          else                            publicList.push(m);
        }
      } catch (e) {
        fetchErrors++;
        console.warn(`Auto-seed page ${page} failed:`, e.message);
      }
    }

    // If every page failed, TMDB is unreachable — abort instead of saving empty data
    if (fetchErrors === PAGES) {
      showToast('❌ Cannot reach TMDB — check your internet connection', 'error');
      setAutoSeedStatus('Failed: TMDB unreachable. Click "Seed DB" to retry.');
      setAutoSeedLoading(false);
      return;
    }

    if (publicList.length === 0 && poolList.length === 0) {
      showToast('No movies returned from TMDB', 'error');
      setAutoSeedStatus('No movies fetched.');
      setAutoSeedLoading(false);
      return;
    }

    setAutoSeedStatus(`Saving ${publicList.length} public + ${poolList.length} pool movies…`);

    try {
      const { data } = await axios.post('/admin/auto-seed', { publicMovies: publicList, poolMovies: poolList });
      showToast(`✅ ${data.message}`);
      setAutoSeedStatus(`Done! ${data.pubInserted} public + ${data.poolInserted} pool movies saved.`);
      loadPool();
      loadPublic();
      refreshContext();
    } catch (e) {
      const msg = e.response?.data?.message || e.message || 'Auto-seed failed';
      showToast(msg, 'error');
      setAutoSeedStatus(`Failed: ${msg}`);
    } finally {
      setAutoSeedLoading(false);
    }
  };

  // ── Loaders ──────────────────────────────────────────────────────────────

  const loadPool = useCallback(async () => {
    setPoolLoading(true);
    try {
      const { data } = await axios.get('/admin/pool');
      setPoolMovies(data);
    } catch (e) {
      showToast('Failed to load admin pool', 'error');
    } finally {
      setPoolLoading(false);
    }
  }, []);

  const loadPublic = useCallback(async () => {
    setPubLoading(true);
    try {
      const { data } = await axios.get('/admin/public-movies');
      setPublicMovies(data);
    } catch (e) {
      showToast('Failed to load public movies', 'error');
    } finally {
      setPubLoading(false);
    }
  }, []);

  // Load tab data + auto-seed if DB is completely empty on first visit
  useEffect(() => {
    const init = async () => {
      // Always load pool and public on mount to detect empty state
      await Promise.all([loadPool(), loadPublic()]);
    };
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // When tab changes, reload the relevant data
  useEffect(() => {
    if (activeTab === 'pool')   loadPool();
    if (activeTab === 'public') loadPublic();
  }, [activeTab, loadPool, loadPublic]);

  // Auto-seed: if BOTH tables are empty after initial load, kick off seeding automatically (once only)
  useEffect(() => {
    if (
      !poolLoading && !pubLoading &&
      poolMovies.length === 0 && publicMovies.length === 0 &&
      !autoSeedLoading && TMDB_API_KEY &&
      !autoSeedFired.current
    ) {
      autoSeedFired.current = true;
      autoSeedDb();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poolLoading, pubLoading]);

  // ── Actions ──────────────────────────────────────────────────────────────

  const handleAddToPublic = async (movie) => {
    try {
      const { data } = await axios.post(`/admin/add/${movie.id}`);
      showToast(data.message || 'Movie added to public!');
      setPoolMovies(prev => prev.filter(m => m.id !== movie.id));
      refreshContext();
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to add movie', 'error');
    }
  };

  const handleHide = async (movie) => {
    try {
      await axios.delete(`/admin/delete/${movie.id}`);
      setPublicMovies(prev =>
        prev.map(m => m.id === movie.id ? { ...m, is_visible: false } : m)
      );
      refreshContext();
      showToast(`"${movie.title}" hidden from users`);
    } catch (e) {
      showToast('Failed to hide movie', 'error');
    }
  };

  const handleRestore = async (movie) => {
    try {
      await axios.post(`/admin/restore/${movie.id}`);
      setPublicMovies(prev =>
        prev.map(m => m.id === movie.id ? { ...m, is_visible: true } : m)
      );
      refreshContext();
      showToast(`"${movie.title}" restored!`);
    } catch (e) {
      showToast('Failed to restore movie', 'error');
    }
  };

  const handleFetchFromTmdb = async () => {
    if (!TMDB_API_KEY) {
      showToast('VITE_TMDB_API_KEY not set in client .env', 'error');
      return;
    }
    setFetchLoading(true);
    setFetchResult(null);
    try {
      // ── Step 1: Fetch from TMDB directly in the browser ──────────────────
      let url;
      if (fetchQuery.trim()) {
        url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&language=en-US&query=${encodeURIComponent(fetchQuery.trim())}&page=${fetchPage}`;
      } else {
        url = `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&language=en-US&sort_by=vote_average.desc&vote_count.gte=500&vote_average.gte=8&page=${fetchPage}`;
      }

      const tmdbRes = await fetch(url);
      if (!tmdbRes.ok) throw new Error(`TMDB returned ${tmdbRes.status}`);
      const tmdbData = await tmdbRes.json();
      const movies = (tmdbData.results || []).filter(m => (m.vote_average || 0) >= 8);

      if (movies.length === 0) {
        setFetchResult({ inserted: 0, total: 0, qualifying: 0, message: 'No high-rated movies found on this page' });
        setFetchLoading(false);
        return;
      }

      // ── Step 2: Send to backend for DB insertion ──────────────────────────
      const { data } = await axios.post('/admin/save-to-pool', { movies });
      setFetchResult(data);
      showToast(data.message);
      if (data.inserted > 0) loadPool();
    } catch (e) {
      const msg = e.response?.data?.message || e.message || 'TMDB fetch failed';
      showToast(msg, 'error');
    } finally {
      setFetchLoading(false);
    }
  };

  // ── Filtered public movies ───────────────────────────────────────────────

  const displayedPublic = showHidden
    ? publicMovies
    : publicMovies.filter(m => m.is_visible);

  // ── Shared table header ──────────────────────────────────────────────────

  const TableHead = ({ cols }) => (
    <thead className="text-gray-400 font-medium border-b border-[#333] text-xs uppercase tracking-wider">
      <tr>
        {cols.map(c => (
          <th key={c} className="pb-3 px-4 text-left">{c}</th>
        ))}
      </tr>
    </thead>
  );

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <div>
          <h2 className="text-2xl font-semibold">Content Management</h2>
          <p className="text-gray-400 text-sm mt-1">
            TMDB → Admin Pool → Public Movies → Users
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Seeding indicator / status */}
          {autoSeedLoading ? (
            <span className="flex items-center gap-2 text-xs text-yellow-400">
              <RefreshCw size={13} className="animate-spin" />
              {autoSeedStatus || 'Seeding…'}
            </span>
          ) : autoSeedStatus && (
            <span className={`text-xs ${autoSeedStatus.startsWith('Done') ? 'text-green-400' : autoSeedStatus.startsWith('Failed') ? 'text-red-400' : 'text-gray-400'}`}>
              {autoSeedStatus}
            </span>
          )}

          {/* Manual seed button */}
          <button
            onClick={autoSeedDb}
            disabled={autoSeedLoading}
            title="Fetch 5 pages of popular movies from TMDB and save to DB"
            className="flex items-center gap-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 rounded-lg text-xs font-medium transition"
          >
            <CloudDownload size={13} className={autoSeedLoading ? 'animate-bounce' : ''} />
            {autoSeedLoading ? 'Seeding…' : 'Seed DB'}
          </button>

          {/* Pool / Public counts */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
              Admin Pool: {poolMovies.length}
            </span>
            <ChevronRight size={12} />
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
              Public: {publicMovies.filter(m => m.is_visible).length}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#1a1a1a] p-1 rounded-lg w-fit">
        {[
          { id: 'pool',   label: 'Admin Pool',       icon: '📥' },
          { id: 'public', label: 'Public Movies',    icon: '🌐' },
          { id: 'fetch',  label: 'Fetch from TMDB',  icon: '🔍' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-[#e50914] text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB 1: Admin Pool ────────────────────────────────────────────── */}
      {activeTab === 'pool' && (
        <div className="bg-[#242424] rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-semibold text-lg">Admin Pool</h3>
              <p className="text-gray-400 text-xs mt-0.5">
                Movies waiting for admin approval. Click "Add to Public" to make them visible to users.
              </p>
            </div>
            <button
              onClick={loadPool}
              className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"
            >
              <RefreshCw size={14} className={poolLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {poolLoading ? (
            <div className="text-center py-12 text-gray-500">Loading…</div>
          ) : poolMovies.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">Pool is empty</p>
              <p className="text-sm mt-1">Go to "Fetch from TMDB" to populate it.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <TableHead cols={['Poster', 'Title', 'Rating', 'Release', 'Action']} />
                <tbody className="divide-y divide-[#333]">
                  {poolMovies.map(movie => (
                    <tr key={movie.id} className="hover:bg-[#333]/30 transition-colors">
                      <td className="py-3 px-4">
                        <Poster path={movie.poster_path} title={movie.title} />
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-200 max-w-xs truncate">{movie.title}</p>
                        <p className="text-gray-500 text-xs mt-0.5 max-w-xs line-clamp-1">{movie.overview}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                          <Star size={12} fill="currentColor" />
                          {parseFloat(movie.rating).toFixed(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-400 text-xs">
                        {movie.release_date ? String(movie.release_date).split('T')[0] : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleAddToPublic(movie)}
                          className="bg-[#e50914] hover:bg-red-700 text-white px-4 py-1.5 rounded flex items-center gap-1.5 transition text-xs font-medium"
                        >
                          <Plus size={14} /> Add to Public
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: Public Movies ─────────────────────────────────────────── */}
      {activeTab === 'public' && (
        <div className="bg-[#242424] rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-semibold text-lg">Public Movies</h3>
              <p className="text-gray-400 text-xs mt-0.5">
                Only <span className="text-green-400 font-medium">visible</span> movies are shown to users.
              </p>
            </div>
            <div className="flex gap-3 items-center">
              <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showHidden}
                  onChange={e => setShowHidden(e.target.checked)}
                  className="accent-[#e50914]"
                />
                Show hidden
              </label>
              <button
                onClick={loadPublic}
                className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition"
              >
                <RefreshCw size={14} className={pubLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>

          {pubLoading ? (
            <div className="text-center py-12 text-gray-500">Loading…</div>
          ) : displayedPublic.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No public movies yet</p>
              <p className="text-sm mt-1">Move movies from the Admin Pool to make them visible.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <TableHead cols={['Poster', 'Title', 'Rating', 'Category', 'Actions']} />
                <tbody className="divide-y divide-[#333]">
                  {displayedPublic.map(movie => (
                    <tr
                      key={movie.id}
                      className={`hover:bg-[#333]/30 transition-colors ${!movie.is_visible ? 'opacity-50' : ''}`}
                    >
                      <td className="py-3 px-4">
                        <Poster path={movie.poster_path} title={movie.title} />
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-200 max-w-xs truncate">{movie.title}</p>
                        <p className="text-gray-500 text-xs mt-0.5 max-w-xs line-clamp-1">{movie.overview}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                          <Star size={12} fill="currentColor" />
                          {parseFloat(movie.rating || 0).toFixed(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge color="blue">{movie.category || 'General'}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        {movie.is_visible ? (
                          <button
                            onClick={() => handleHide(movie)}
                            className="bg-gray-800 text-red-400 hover:bg-red-500/20 hover:text-red-300 px-3 py-1.5 rounded flex items-center gap-1.5 transition text-xs font-medium"
                          >
                            <Trash2 size={13} /> Remove
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRestore(movie)}
                            className="bg-gray-800 text-green-400 hover:bg-green-500/20 hover:text-green-300 px-3 py-1.5 rounded flex items-center gap-1.5 transition text-xs font-medium"
                          >
                            <Eye size={13} /> Restore
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: Fetch from TMDB ───────────────────────────────────────── */}
      {activeTab === 'fetch' && (
        <div className="bg-[#242424] rounded-xl p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-lg">Fetch from TMDB</h3>
            <p className="text-gray-400 text-xs mt-0.5">
              Search TMDB for high-rated (≥ 8) movies and add them to the Admin Pool.
              Results with rating &lt; 8 are ignored.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Search input */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={fetchQuery}
                onChange={e => setFetchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleFetchFromTmdb()}
                placeholder="Search by title (leave empty to browse top-rated)…"
                className="w-full bg-[#181818] text-white pl-9 pr-4 py-2.5 rounded-lg border border-[#333] focus:border-[#e50914] outline-none text-sm"
              />
            </div>

            {/* Page input */}
            <div className="flex items-center gap-2">
              <label className="text-gray-400 text-sm whitespace-nowrap">Page</label>
              <input
                type="number"
                min={1}
                max={500}
                value={fetchPage}
                onChange={e => setFetchPage(Number(e.target.value))}
                className="w-20 bg-[#181818] text-white px-3 py-2.5 rounded-lg border border-[#333] focus:border-[#e50914] outline-none text-sm"
              />
            </div>

            {/* Fetch button */}
            <button
              onClick={handleFetchFromTmdb}
              disabled={fetchLoading}
              className="flex items-center gap-2 bg-[#e50914] hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-medium text-sm transition"
            >
              <CloudDownload size={16} className={fetchLoading ? 'animate-bounce' : ''} />
              {fetchLoading ? 'Fetching…' : 'Fetch'}
            </button>
          </div>

          {/* Result banner */}
          {fetchResult && (
            <div className={`p-4 rounded-lg flex items-center gap-4 mb-6 ${
              fetchResult.inserted > 0
                ? 'bg-green-500/10 border border-green-500/30'
                : 'bg-yellow-500/10 border border-yellow-500/30'
            }`}>
              <div className={`text-3xl font-bold ${fetchResult.inserted > 0 ? 'text-green-400' : 'text-yellow-400'}`}>
                {fetchResult.inserted}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200">{fetchResult.message}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {fetchResult.total - fetchResult.inserted} already in pool or below rating threshold
                </p>
              </div>
            </div>
          )}

          {/* Tip box */}
          <div className="bg-[#181818] rounded-lg p-4 border border-[#333]">
            <p className="text-gray-400 text-xs font-semibold mb-3 uppercase tracking-wider">Pipeline Guide</p>
            <ol className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#e50914] text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                Fetch high-rated movies from TMDB — they land in the <strong className="text-yellow-400">Admin Pool</strong>.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#e50914] text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                Review the pool and click <strong className="text-[#e50914]">Add to Public</strong> for approved movies.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#e50914] text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                Users immediately see the movie on the home page and search.
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[#e50914] text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                Use <strong className="text-red-400">Hide</strong> in Public Movies to remove a movie from user view at any time.
              </li>
            </ol>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminContent;
