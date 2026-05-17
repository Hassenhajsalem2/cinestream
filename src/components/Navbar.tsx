import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Menu, Film, Tv, Home, Heart, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { tmdb } from '../services/tmdb';
import { Movie } from '../types';
import { getImageUrl } from '../services/tmdb';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { searchQuery, setSearchQuery, favorites } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Movie[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (showSearch && searchRef.current) {
      searchRef.current.focus();
    }
  }, [showSearch]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (searchQuery.length > 2) {
      setLoadingSuggestions(true);
      debounceRef.current = setTimeout(async () => {
        try {
          const res = await tmdb.searchMulti(searchQuery);
          setSuggestions(res.results.filter(m => m.poster_path).slice(0, 6));
        } catch {
          setSuggestions([]);
        } finally {
          setLoadingSuggestions(false);
        }
      }, 400);
    } else {
      setSuggestions([]);
      setLoadingSuggestions(false);
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchQuery]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setSuggestions([]);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSuggestions([]);
      setShowSearch(false);
    }
  };

  const handleSuggestionClick = (item: Movie) => {
    const type = item.media_type === 'tv' ? 'tv' : 'movie';
    navigate(`/${type}/${item.id}`);
    setSuggestions([]);
    setSearchQuery('');
    setShowSearch(false);
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: <Home size={16} /> },
    { to: '/movies', label: 'Movies', icon: <Film size={16} /> },
    { to: '/tv', label: 'TV Shows', icon: <Tv size={16} /> },
    { to: '/favorites', label: 'Favorites', icon: <Heart size={16} /> },
    { to: '/history', label: 'History', icon: <Clock size={16} /> },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-gray-950/95 backdrop-blur-md shadow-2xl border-b border-white/5' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-18">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Film size={18} className="text-white" />
            </div>
            <span className="text-xl font-black tracking-tight">
              <span className="text-white">Cine</span>
              <span className="text-red-500">Stream</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? 'text-white bg-white/10'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.icon}
                {link.label}
                {link.to === '/favorites' && favorites.length > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center leading-none">
                    {favorites.length}
                  </span>
                )}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative" ref={suggestionsRef}>
              <AnimatePresence>
                {showSearch ? (
                  <motion.form
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 280, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center"
                    onSubmit={handleSearch}
                  >
                    <div className="relative flex items-center w-full">
                      <Search size={16} className="absolute left-3 text-gray-400" />
                      <input
                        ref={searchRef}
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search movies, shows..."
                        className="w-full bg-gray-800/90 border border-gray-700 rounded-xl pl-9 pr-9 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => { setShowSearch(false); setSearchQuery(''); setSuggestions([]); }}
                        className="absolute right-3 text-gray-400 hover:text-white transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.button
                    onClick={() => setShowSearch(true)}
                    className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Search size={20} />
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Search Suggestions */}
              <AnimatePresence>
                {(suggestions.length > 0 || loadingSuggestions) && showSearch && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-12 right-0 w-80 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    {loadingSuggestions ? (
                      <div className="p-4 text-center text-gray-400 text-sm">Searching...</div>
                    ) : (
                      <>
                        {suggestions.map(item => (
                          <button
                            key={item.id}
                            onClick={() => handleSuggestionClick(item)}
                            className="flex items-center gap-3 w-full p-3 hover:bg-gray-800 transition-colors text-left"
                          >
                            <img
                              src={getImageUrl(item.poster_path, 'w92')}
                              alt={item.title || item.name}
                              className="w-10 h-14 object-cover rounded-lg flex-shrink-0"
                              onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/92x138/1a1a2e/e94560?text=N/A'; }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-medium truncate">{item.title || item.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-gray-500 capitalize">{item.media_type}</span>
                                {item.vote_average > 0 && (
                                  <span className="text-xs text-yellow-400">★ {item.vote_average.toFixed(1)}</span>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                        <button
                          onClick={handleSearch}
                          className="w-full p-3 text-center text-red-400 hover:text-red-300 text-sm font-medium hover:bg-gray-800 transition-colors border-t border-gray-800"
                        >
                          See all results for "{searchQuery}"
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-gray-950/98 backdrop-blur-md border-t border-white/5"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive(link.to)
                      ? 'text-white bg-white/10'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.icon}
                  {link.label}
                  {link.to === '/favorites' && favorites.length > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                      {favorites.length}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
