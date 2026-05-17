import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, Film, Tv, ChevronDown } from 'lucide-react';
import { tmdb } from '../services/tmdb';
import MovieCard from '../components/MovieCard';
import { useApp } from '../context/AppContext';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const { setSearchQuery } = useApp();
  const [activeTab, setActiveTab] = useState<'all' | 'movie' | 'tv'>('all');
  const [page, setPage] = useState(1);
  const [allResults, setAllResults] = useState<any[]>([]);

  useEffect(() => {
    setSearchQuery(query);
    setPage(1);
    setAllResults([]);
  }, [query]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['search', query, activeTab, page],
    queryFn: () => {
      if (activeTab === 'movie') return tmdb.searchMovies(query, page);
      if (activeTab === 'tv') return tmdb.searchTV(query, page);
      return tmdb.searchMulti(query, page);
    },
    enabled: query.length > 0,
    staleTime: 3 * 60 * 1000,
  });

  useEffect(() => {
    if (!data) return;
    if (page === 1) {
      setAllResults(data.results.filter((m: any) => m.poster_path));
    } else {
      setAllResults(prev => {
        const ids = new Set(prev.map((m: any) => `${m.id}-${m.media_type}`));
        const newItems = data.results.filter((m: any) => m.poster_path && !ids.has(`${m.id}-${m.media_type}`));
        return [...prev, ...newItems];
      });
    }
  }, [data, page]);

  const handleTabChange = (tab: 'all' | 'movie' | 'tv') => {
    setActiveTab(tab);
    setPage(1);
    setAllResults([]);
  };

  const loadMore = () => {
    if (!isFetching && data && page < data.total_pages) {
      setPage(p => p + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white pt-20">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Search size={24} className="text-red-400" />
            <h1 className="text-2xl sm:text-3xl font-black">
              {query ? (
                <>Results for "<span className="text-red-400">{query}</span>"</>
              ) : (
                'Search'
              )}
            </h1>
          </div>
          {data && (
            <p className="text-gray-400 text-sm">
              Found <span className="text-white font-semibold">{data.total_results?.toLocaleString()}</span> results
            </p>
          )}
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-2 mb-8"
        >
          {[
            { key: 'all', label: 'All Results', icon: <Search size={16} /> },
            { key: 'movie', label: 'Movies', icon: <Film size={16} /> },
            { key: 'tv', label: 'TV Shows', icon: <Tv size={16} /> },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key as 'all' | 'movie' | 'tv')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.key
                  ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* No query state */}
        {!query && (
          <div className="text-center py-24">
            <div className="text-8xl mb-6">🎬</div>
            <h2 className="text-2xl font-bold text-white mb-2">What are you looking for?</h2>
            <p className="text-gray-400">Use the search bar above to find movies and TV shows</p>
          </div>
        )}

        {/* Loading */}
        {isLoading && page === 1 && query && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-[2/3] rounded-2xl bg-gray-800 animate-pulse" />
                <div className="mt-2 h-3 bg-gray-800 rounded animate-pulse w-3/4" />
              </div>
            ))}
          </div>
        )}

        {/* No results */}
        {!isLoading && query && allResults.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-xl font-bold mb-2">No results found</h2>
            <p className="text-gray-400">Try searching with different keywords</p>
          </motion.div>
        )}

        {/* Results Grid */}
        {allResults.length > 0 && (
          <>
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
              layout
            >
              {allResults.map((item: any, i: number) => (
                <MovieCard
                  key={`${item.id}-${item.media_type}-${i}`}
                  movie={item}
                  mediaType={item.media_type === 'tv' ? 'tv' : 'movie'}
                  index={i % 12}
                />
              ))}
            </motion.div>

            {data && page < data.total_pages && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={loadMore}
                  disabled={isFetching}
                  className="px-8 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-red-500/50 text-white font-semibold rounded-xl transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {isFetching ? (
                    <><div className="w-4 h-4 border-2 border-gray-600 border-t-white rounded-full animate-spin" />Loading...</>
                  ) : (
                    <>Load More <ChevronDown size={16} /></>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
