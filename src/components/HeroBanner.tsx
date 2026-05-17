import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, Star, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '../types';
import { getBackdropUrl, formatDate } from '../services/tmdb';

interface HeroBannerProps {
  movies: Movie[];
  isLoading?: boolean;
}

function SkeletonBanner() {
  return (
    <div className="w-full h-[60vh] sm:h-[70vh] lg:h-[85vh] bg-gray-900 animate-pulse relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 p-8 lg:p-16">
        <div className="h-6 w-32 bg-gray-800 rounded mb-4" />
        <div className="h-12 w-2/3 bg-gray-800 rounded mb-4" />
        <div className="h-4 w-1/2 bg-gray-800 rounded mb-6" />
        <div className="flex gap-3">
          <div className="h-12 w-36 bg-gray-800 rounded-xl" />
          <div className="h-12 w-36 bg-gray-800 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function HeroBanner({ movies, isLoading }: HeroBannerProps) {
  const [current, setCurrent] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay || movies.length === 0) return;
    const interval = setInterval(() => {
      setCurrent(prev => (prev + 1) % Math.min(movies.length, 5));
    }, 6000);
    return () => clearInterval(interval);
  }, [autoPlay, movies.length]);

  if (isLoading || movies.length === 0) return <SkeletonBanner />;

  const displayMovies = movies.slice(0, 5);
  const movie = displayMovies[current];
  const type = movie.media_type === 'tv' ? 'tv' : 'movie';
  const title = movie.title || movie.name || '';
  const releaseDate = movie.release_date || movie.first_air_date;

  const prev = () => {
    setCurrent(prev => (prev - 1 + displayMovies.length) % displayMovies.length);
    setAutoPlay(false);
  };
  const next = () => {
    setCurrent(prev => (prev + 1) % displayMovies.length);
    setAutoPlay(false);
  };

  return (
    <div className="relative w-full h-[60vh] sm:h-[72vh] lg:h-[88vh] overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <img
            src={getBackdropUrl(movie.backdrop_path)}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover object-top"
            onError={e => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/1920x1080/0a0a0f/e94560?text=CineStream';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-black/20" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-gray-950 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-end h-full pb-16 sm:pb-20 lg:pb-24 px-4 sm:px-6 lg:px-16 xl:px-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="max-w-2xl"
          >
            {/* Badges */}
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-semibold uppercase tracking-wider">
                {type === 'tv' ? 'TV Show' : 'Movie'}
              </span>
              {movie.vote_average > 0 && (
                <span className="flex items-center gap-1 text-yellow-400 font-semibold text-sm">
                  <Star size={14} fill="currentColor" />
                  {movie.vote_average.toFixed(1)}
                </span>
              )}
              {releaseDate && (
                <span className="flex items-center gap-1 text-gray-400 text-sm">
                  <Calendar size={13} />
                  {formatDate(releaseDate)}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white mb-4 leading-tight tracking-tight">
              {title}
            </h1>

            <p className="text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed mb-6 line-clamp-3 sm:line-clamp-4 max-w-xl">
              {movie.overview || 'No description available.'}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/${type}/${movie.id}`}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-red-900/40 hover:shadow-red-900/60 hover:scale-105 active:scale-95 text-sm sm:text-base"
              >
                <Play size={18} fill="white" />
                Watch Now
              </Link>
              <Link
                to={`/${type}/${movie.id}`}
                className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl transition-all duration-200 border border-white/20 hover:border-white/40 text-sm sm:text-base"
              >
                <Info size={18} />
                More Info
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots */}
        <div className="flex items-center gap-2 mt-8">
          {displayMovies.map((_, i) => (
            <button
              key={i}
              onClick={() => { setCurrent(i); setAutoPlay(false); }}
              className={`transition-all duration-300 rounded-full ${
                i === current ? 'w-8 h-2 bg-red-500' : 'w-2 h-2 bg-gray-600 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Arrow controls */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 border border-white/10 text-white hover:bg-black/80 transition-all hover:scale-110"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 border border-white/10 text-white hover:bg-black/80 transition-all hover:scale-110"
      >
        <ChevronRight size={24} />
      </button>

      {/* Thumbnail strip */}
      <div className="absolute bottom-4 right-6 hidden xl:flex items-center gap-2 z-20">
        {displayMovies.map((m, i) => (
          <button
            key={m.id}
            onClick={() => { setCurrent(i); setAutoPlay(false); }}
            className={`transition-all duration-300 overflow-hidden rounded-lg ${
              i === current ? 'ring-2 ring-red-500 scale-110' : 'opacity-50 hover:opacity-80'
            }`}
          >
            <img
              src={getBackdropUrl(m.backdrop_path, 'w300')}
              alt=""
              className="w-24 h-14 object-cover"
              onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x169/0a0a0f/e94560'; }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
