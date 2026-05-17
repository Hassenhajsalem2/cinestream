import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Film, Tv, Trash2, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getImageUrl } from '../services/tmdb';

export default function HistoryPage() {
  const { watchHistory, clearHistory } = useApp();

  const grouped = watchHistory.reduce((groups, item) => {
    const date = new Date(item.watchedAt).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    if (!groups[date]) groups[date] = [];
    groups[date].push(item);
    return groups;
  }, {} as Record<string, typeof watchHistory>);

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
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
              <Clock size={22} className="text-orange-400" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black">Watch History</h1>
              <p className="text-gray-400 text-sm mt-0.5">
                {watchHistory.length} {watchHistory.length === 1 ? 'title' : 'titles'} watched
              </p>
            </div>
          </div>
          {watchHistory.length > 0 && (
            <button
              onClick={clearHistory}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-red-900/40 border border-gray-700 hover:border-red-500/40 text-gray-400 hover:text-red-400 text-sm rounded-xl transition-all"
            >
              <Trash2 size={15} />
              Clear All
            </button>
          )}
        </motion.div>

        {/* Empty State */}
        {watchHistory.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-32">
            <div className="text-8xl mb-6">🕐</div>
            <h2 className="text-2xl font-bold mb-3">No watch history yet</h2>
            <p className="text-gray-400 mb-8 max-w-sm mx-auto">
              Start watching movies and TV shows to build your history.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link to="/movies" className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition-colors">
                <Film size={18} />Browse Movies
              </Link>
              <Link to="/tv" className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl transition-colors">
                <Tv size={18} />Browse TV Shows
              </Link>
            </div>
          </motion.div>
        )}

        {/* History by date */}
        {Object.entries(grouped).map(([date, items], groupIdx) => (
          <motion.section
            key={date}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: groupIdx * 0.05 }}
            className="mb-8"
          >
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Clock size={14} />
              {date}
            </h2>
            <div className="space-y-2">
              {items.map((item, i) => (
                <motion.div
                  key={`${item.id}-${item.watchedAt}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Link
                    to={`/${item.mediaType}/${item.id}`}
                    className="flex items-center gap-4 p-3 rounded-2xl bg-gray-900 border border-gray-800 hover:border-orange-500/30 hover:bg-gray-800/80 transition-all group"
                  >
                    <div className="relative flex-shrink-0">
                      <img
                        src={getImageUrl(item.poster_path, 'w92')}
                        alt={item.title}
                        className="w-14 h-20 object-cover rounded-xl"
                        onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/92x138/1a1a2e/e94560?text=N/A'; }}
                      />
                      <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play size={18} className="text-white" fill="white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          item.mediaType === 'tv' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                        }`}>
                          {item.mediaType === 'tv' ? 'TV' : 'Movie'}
                        </span>
                        {item.mediaType === 'tv' && item.season && (
                          <span className="text-gray-500 text-xs">S{item.season}E{item.episode}</span>
                        )}
                      </div>
                      <h3 className="text-white text-sm font-semibold truncate group-hover:text-orange-400 transition-colors">{item.title}</h3>
                      <p className="text-gray-600 text-xs mt-1">
                        {new Date(item.watchedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <Play size={18} className="text-gray-600 group-hover:text-orange-400 transition-colors" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  );
}
