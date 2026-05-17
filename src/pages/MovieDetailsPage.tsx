import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Heart, Star, Calendar, Clock, Globe, ArrowLeft,
  ChevronDown, ChevronUp, Film, ExternalLink
} from 'lucide-react';
import { tmdb, getImageUrl, getBackdropUrl, formatRuntime } from '../services/tmdb';
import { useApp } from '../context/AppContext';
import MovieRow from '../components/MovieRow';
import VideoPlayer from '../components/VideoPlayer';

export default function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [showPlayer, setShowPlayer] = useState(false);
  const [showFullOverview, setShowFullOverview] = useState(false);
  const { addFavorite, removeFavorite, isFavorite, addToHistory } = useApp();

  const movieId = parseInt(id || '0');

  const { data: movie, isLoading, error } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: () => tmdb.getMovieDetails(movieId),
    enabled: !!movieId,
    staleTime: 10 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white pt-16">
        <div className="animate-pulse">
          <div className="h-[60vh] bg-gray-800" />
          <div className="max-w-7xl mx-auto px-6 py-10 space-y-6">
            <div className="h-10 bg-gray-800 rounded w-1/3" />
            <div className="h-4 bg-gray-800 rounded w-2/3" />
            <div className="h-4 bg-gray-800 rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center pt-16">
        <div className="text-center">
          <div className="text-6xl mb-4">🎬</div>
          <h2 className="text-2xl font-bold mb-2">Movie not found</h2>
          <p className="text-gray-400 mb-6">This content doesn't exist or has been removed.</p>
          <Link to="/" className="px-6 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-medium transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const title = movie.title || movie.name || '';
  const releaseDate = movie.release_date || movie.first_air_date;
  const fav = isFavorite(movie.id, 'movie');

  const handleWatch = () => {
    setShowPlayer(true);
    addToHistory({
      id: movie.id,
      mediaType: 'movie',
      title,
      poster_path: movie.poster_path,
      watchedAt: new Date().toISOString(),
    });
  };

  const toggleFavorite = () => {
    if (fav) {
      removeFavorite(movie.id, 'movie');
    } else {
      addFavorite({
        id: movie.id,
        mediaType: 'movie',
        title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: releaseDate,
        addedAt: new Date().toISOString(),
      });
    }
  };

  const director = movie.credits?.crew?.find(c => c.job === 'Director');
  const cast = movie.credits?.cast?.slice(0, 12) || [];
  const trailer = movie.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
  const genres = movie.genres || [];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero Backdrop */}
      <div className="relative h-[55vh] sm:h-[65vh] lg:h-[75vh] overflow-hidden">
        <img
          src={getBackdropUrl(movie.backdrop_path)}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover object-top"
          onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/1920x1080/0a0a0f/e94560'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent" />

        {/* Back button */}
        <div className="absolute top-20 left-6 sm:left-10">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors bg-black/40 backdrop-blur-sm px-3 py-2 rounded-xl border border-white/10"
          >
            <ArrowLeft size={18} />
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-16 flex items-end gap-8">
          {/* Poster */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden sm:block flex-shrink-0"
          >
            <img
              src={getImageUrl(movie.poster_path, 'w342')}
              alt={title}
              className="w-36 lg:w-48 rounded-2xl shadow-2xl border-2 border-white/10"
              onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/342x513/1a1a2e/e94560?text=No+Image'; }}
            />
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 min-w-0"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs font-semibold">
                <Film size={12} />
                Movie
              </span>
              {genres.slice(0, 3).map(g => (
                <span key={g.id} className="px-3 py-1 rounded-full bg-white/10 text-gray-300 text-xs">
                  {g.name}
                </span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight mb-2">{title}</h1>
            {movie.tagline && (
              <p className="text-gray-400 italic text-sm sm:text-base mb-3">"{movie.tagline}"</p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
              {movie.vote_average > 0 && (
                <span className="flex items-center gap-1.5 text-yellow-400 font-semibold">
                  <Star size={14} fill="currentColor" />
                  {movie.vote_average.toFixed(1)}
                  <span className="text-gray-500 font-normal text-xs">({movie.vote_count?.toLocaleString()} votes)</span>
                </span>
              )}
              {releaseDate && (
                <span className="flex items-center gap-1">
                  <Calendar size={13} />
                  {new Date(releaseDate).getFullYear()}
                </span>
              )}
              {movie.runtime && (
                <span className="flex items-center gap-1">
                  <Clock size={13} />
                  {formatRuntime(movie.runtime)}
                </span>
              )}
              {movie.original_language && (
                <span className="flex items-center gap-1">
                  <Globe size={13} />
                  {movie.original_language.toUpperCase()}
                </span>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 mt-5">
              <motion.button
                onClick={handleWatch}
                className="flex items-center gap-2 px-7 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-900/40 hover:scale-105 active:scale-95"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play size={20} fill="white" />
                Watch Now
              </motion.button>

              <button
                onClick={toggleFavorite}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border ${
                  fav
                    ? 'bg-red-500/20 border-red-500/60 text-red-400 hover:bg-red-500/30'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
                {fav ? 'Saved' : 'Save'}
              </button>

              {trailer && (
                <a
                  href={`https://youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-3 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all"
                >
                  <ExternalLink size={16} />
                  Trailer
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Details content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-10">
            {/* Overview */}
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                <span className="w-1 h-5 bg-red-500 rounded-full" />
                Overview
              </h2>
              <div className="relative">
                <p className={`text-gray-300 leading-relaxed text-sm sm:text-base ${!showFullOverview ? 'line-clamp-4' : ''}`}>
                  {movie.overview || 'No overview available.'}
                </p>
                {movie.overview && movie.overview.length > 300 && (
                  <button
                    onClick={() => setShowFullOverview(!showFullOverview)}
                    className="mt-2 text-red-400 hover:text-red-300 text-sm flex items-center gap-1"
                  >
                    {showFullOverview ? (
                      <><ChevronUp size={16} /> Show less</>
                    ) : (
                      <><ChevronDown size={16} /> Read more</>
                    )}
                  </button>
                )}
              </div>
            </motion.section>

            {/* Cast */}
            {cast.length > 0 && (
              <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-red-500 rounded-full" />
                  Cast
                </h2>
                <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                  {cast.map(person => (
                    <div key={person.id} className="flex-shrink-0 w-24 text-center">
                      <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-gray-800 border-2 border-gray-700">
                        <img
                          src={person.profile_path
                            ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
                            : 'https://via.placeholder.com/185x185/1a1a2e/e94560?text=?'}
                          alt={person.name}
                          className="w-full h-full object-cover"
                          onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/185x185/1a1a2e/e94560?text=?'; }}
                        />
                      </div>
                      <p className="text-white text-xs font-semibold mt-2 truncate">{person.name}</p>
                      <p className="text-gray-500 text-xs truncate">{person.character}</p>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </div>

          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4">
              <h3 className="font-bold text-lg">Details</h3>
              <div className="space-y-3 text-sm">
                {director && (
                  <div>
                    <span className="text-gray-500 block">Director</span>
                    <span className="text-white font-medium">{director.name}</span>
                  </div>
                )}
                {movie.status && (
                  <div>
                    <span className="text-gray-500 block">Status</span>
                    <span className="text-white font-medium">{movie.status}</span>
                  </div>
                )}
                {releaseDate && (
                  <div>
                    <span className="text-gray-500 block">Release Date</span>
                    <span className="text-white font-medium">{new Date(releaseDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                )}
                {movie.runtime && (
                  <div>
                    <span className="text-gray-500 block">Runtime</span>
                    <span className="text-white font-medium">{formatRuntime(movie.runtime)}</span>
                  </div>
                )}
                {movie.vote_average > 0 && (
                  <div>
                    <span className="text-gray-500 block">Rating</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-red-500 to-yellow-400 rounded-full"
                          style={{ width: `${(movie.vote_average / 10) * 100}%` }}
                        />
                      </div>
                      <span className="text-yellow-400 font-bold text-xs">{movie.vote_average.toFixed(1)}</span>
                    </div>
                  </div>
                )}
                {genres.length > 0 && (
                  <div>
                    <span className="text-gray-500 block mb-2">Genres</span>
                    <div className="flex flex-wrap gap-1.5">
                      {genres.map(g => (
                        <Link
                          key={g.id}
                          to={`/movies?genre=${g.id}`}
                          className="px-3 py-1 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs transition-colors border border-gray-700"
                        >
                          {g.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {movie.external_ids?.imdb_id && (
                  <div>
                    <span className="text-gray-500 block">IMDB</span>
                    <a
                      href={`https://www.imdb.com/title/${movie.external_ids.imdb_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-yellow-400 hover:text-yellow-300 font-medium flex items-center gap-1"
                    >
                      {movie.external_ids.imdb_id}
                      <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Watch button (sidebar) */}
            <button
              onClick={handleWatch}
              className="w-full py-4 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-900/30"
            >
              <Play size={20} fill="white" />
              Watch Now
            </button>
          </motion.aside>
        </div>

        {/* Similar Movies */}
        {movie.similar?.results && movie.similar.results.length > 0 && (
          <div className="mt-12">
            <MovieRow
              title="Similar Movies"
              movies={movie.similar.results.slice(0, 15)}
              mediaType="movie"
            />
          </div>
        )}

        {/* Recommendations */}
        {movie.recommendations?.results && movie.recommendations.results.length > 0 && (
          <div className="mt-4">
            <MovieRow
              title="You May Also Like"
              movies={movie.recommendations.results.slice(0, 15)}
              mediaType="movie"
            />
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {showPlayer && (
          <VideoPlayer
            mediaType="movie"
            tmdbId={movie.id}
            imdbId={movie.imdb_id || movie.external_ids?.imdb_id}
            title={title}
            onClose={() => setShowPlayer(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
