import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { TrendingUp, Flame, Star, Tv, Film } from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import { tmdb } from '../services/tmdb';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const { watchHistory } = useApp();

  const { data: trending, isLoading: trendingLoading } = useQuery({
    queryKey: ['trending'],
    queryFn: () => tmdb.getTrending('all', 'week'),
    staleTime: 5 * 60 * 1000,
  });

  const { data: popularMovies, isLoading: popularMoviesLoading } = useQuery({
    queryKey: ['popular-movies'],
    queryFn: () => tmdb.getPopularMovies(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: topRatedMovies, isLoading: topRatedLoading } = useQuery({
    queryKey: ['top-rated-movies'],
    queryFn: () => tmdb.getTopRatedMovies(),
    staleTime: 10 * 60 * 1000,
  });

  const { data: popularTV, isLoading: popularTVLoading } = useQuery({
    queryKey: ['popular-tv'],
    queryFn: () => tmdb.getPopularTV(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: nowPlaying, isLoading: nowPlayingLoading } = useQuery({
    queryKey: ['now-playing'],
    queryFn: () => tmdb.getNowPlayingMovies(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: topRatedTV } = useQuery({
    queryKey: ['top-rated-tv'],
    queryFn: () => tmdb.getTopRatedTV(),
    staleTime: 10 * 60 * 1000,
  });

  const continueWatching = watchHistory.slice(0, 10);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero Banner */}
      <HeroBanner
        movies={trending?.results?.slice(0, 8) || []}
        isLoading={trendingLoading}
      />

      {/* Content sections */}
      <div className="py-6 lg:py-10">
        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4 px-4 sm:px-6 lg:px-8">
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <span className="w-1 h-6 bg-red-500 rounded-full inline-block" />
                Continue Watching
              </h2>
              <Link to="/history" className="text-red-400 hover:text-red-300 text-sm font-medium">
                View All
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto px-4 sm:px-6 lg:px-8 pb-2" style={{ scrollbarWidth: 'none' }}>
              {continueWatching.map((item) => (
                <Link
                  key={`${item.id}-${item.season}-${item.episode}`}
                  to={`/${item.mediaType}/${item.id}`}
                  className="flex-shrink-0 w-44 group"
                >
                  <div className="relative aspect-[2/3] rounded-2xl overflow-hidden bg-gray-800">
                    <img
                      src={item.poster_path ? `https://image.tmdb.org/t/p/w300${item.poster_path}` : 'https://via.placeholder.com/300x450/1a1a2e/e94560?text=N/A'}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <div className="w-full h-1 bg-gray-700 rounded-full">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${Math.floor(Math.random() * 60 + 20)}%` }} />
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-red-500/90 flex items-center justify-center">
                        <span className="text-white text-xl ml-0.5">▶</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-white text-sm font-medium mt-2 truncate group-hover:text-red-400 transition-colors">{item.title}</p>
                  {item.mediaType === 'tv' && (
                    <p className="text-gray-500 text-xs">S{item.season}E{item.episode}</p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Quick Category Buttons */}
        <motion.div
          className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 mb-8 overflow-x-auto"
          style={{ scrollbarWidth: 'none' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {[
            { label: 'Trending', icon: <TrendingUp size={16} />, to: '/movies?sort=trending' },
            { label: 'New Movies', icon: <Film size={16} />, to: '/movies?sort=now_playing' },
            { label: 'Top Rated', icon: <Star size={16} />, to: '/movies?sort=top_rated' },
            { label: 'TV Shows', icon: <Tv size={16} />, to: '/tv' },
            { label: 'Action', icon: <Flame size={16} />, to: '/movies?genre=28' },
            { label: 'Comedy', icon: <Flame size={16} />, to: '/movies?genre=35' },
            { label: 'Thriller', icon: <Flame size={16} />, to: '/movies?genre=53' },
            { label: 'Sci-Fi', icon: <Flame size={16} />, to: '/movies?genre=878' },
          ].map(cat => (
            <Link
              key={cat.label}
              to={cat.to}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-red-500/50 text-gray-300 hover:text-white text-sm font-medium transition-all whitespace-nowrap flex-shrink-0"
            >
              <span className="text-red-400">{cat.icon}</span>
              {cat.label}
            </Link>
          ))}
        </motion.div>

        {/* Trending */}
        <MovieRow
          title="🔥 Trending This Week"
          movies={trending?.results?.slice(0, 20) || []}
          isLoading={trendingLoading}
        />

        {/* Now Playing */}
        <MovieRow
          title="🎬 Now Playing"
          movies={nowPlaying?.results || []}
          mediaType="movie"
          isLoading={nowPlayingLoading}
        />

        {/* Popular Movies */}
        <MovieRow
          title="🎥 Popular Movies"
          movies={popularMovies?.results || []}
          mediaType="movie"
          isLoading={popularMoviesLoading}
        />

        {/* Popular TV Shows */}
        <MovieRow
          title="📺 Popular TV Shows"
          movies={popularTV?.results || []}
          mediaType="tv"
          isLoading={popularTVLoading}
        />

        {/* Top Rated Movies */}
        <MovieRow
          title="⭐ Top Rated Movies"
          movies={topRatedMovies?.results || []}
          mediaType="movie"
          isLoading={topRatedLoading}
        />

        {/* Top Rated TV */}
        <MovieRow
          title="🏆 Top Rated TV Shows"
          movies={topRatedTV?.results || []}
          mediaType="tv"
        />
      </div>
    </div>
  );
}
