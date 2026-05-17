import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Film, Tv, Trash2, Star, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getImageUrl, formatDate } from '../services/tmdb';

export default function FavoritesPage() {
  const { favorites, removeFavorite } = useApp();

  return (
    <div className="min-h-screen bg-gray-950 text-white pt-20">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
              <Heart size={22} className="text-red-400" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black">My Favorites</h1>
              <p className="text-gray-400 text-sm mt-0.5">
                {favorites.length} {favorites.length === 1 ? 'title' : 'titles'} saved
              </p>
            </div>
          </div>
        </motion.div>

        {/* Empty State */}
        {favorites.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-32"
          >
            <div className="text-8xl mb-6">❤️</div>
            <h2 className="text-2xl font-bold mb-3">No favorites yet</h2>
            <p className="text-gray-400 mb-8 max-w-sm mx-auto">
              Start adding movies and TV shows to your favorites by clicking the heart icon on any card.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link
                to="/movies"
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition-colors"
              >
                <Film size={18} />
                Browse Movies
              </Link>
              <Link
                to="/tv"
                className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl transition-colors"
              >
                <Tv size={18} />
                Browse TV Shows
              </Link>
            </div>
          </motion.div>
        )}

        {/* Favorites Grid */}
        {favorites.length > 0 && (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            layout
          >
            {favorites.map((item, i) => (
              <motion.div
                key={`${item.id}-${item.mediaType}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.04 }}
                layout
              >
                <Link
                  to={`/${item.mediaType}/${item.id}`}
                  className="flex items-center gap-4 p-3 rounded-2xl bg-gray-900 border border-gray-800 hover:border-red-500/40 hover:bg-gray-800/80 transition-all group"
                >
                  <img
                    src={getImageUrl(item.poster_path, 'w185')}
                    alt={item.title}
                    className="w-16 h-24 object-cover rounded-xl flex-shrink-0 group-hover:scale-105 transition-transform"
                    onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/185x278/1a1a2e/e94560?text=N/A'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        item.mediaType === 'tv' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {item.mediaType === 'tv' ? 'TV' : 'Movie'}
                      </span>
                      <button
                        onClick={e => {
                          e.preventDefault();
                          removeFavorite(item.id, item.mediaType);
                        }}
                        className="text-gray-600 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-500/10 flex-shrink-0"
                        title="Remove from favorites"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <h3 className="text-white text-sm font-semibold truncate group-hover:text-red-400 transition-colors">{item.title}</h3>
                    <div className="flex items-center gap-3 mt-1.5">
                      {item.vote_average > 0 && (
                        <span className="flex items-center gap-1 text-yellow-400 text-xs">
                          <Star size={10} fill="currentColor" />
                          {item.vote_average.toFixed(1)}
                        </span>
                      )}
                      {item.release_date && (
                        <span className="flex items-center gap-1 text-gray-500 text-xs">
                          <Calendar size={10} />
                          {formatDate(item.release_date)}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 text-xs mt-1.5">
                      Added {new Date(item.addedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
