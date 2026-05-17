import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Film, ChevronDown } from 'lucide-react';
import { tmdb } from '../services/tmdb';
import MovieCard from '../components/MovieCard';
import { Movie } from '../types';

const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'now_playing', label: 'Now Playing' },
  { value: 'upcoming', label: 'Upcoming' },
];

const GENRES = [
  { id: 0, name: 'All Genres' },
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' },
];

const RATING_OPTIONS = [
  { value: '0', label: 'Any Rating' },
  { value: '7', label: '7+ ⭐' },
  { value: '8', label: '8+ ⭐' },
  { value: '9', label: '9+ ⭐' },
];

const YEAR_OPTIONS = [
  { value: '', label: 'Any Year' },
  { value: '2024', label: '2024' },
  { value: '2023', label: '2023' },
  { value: '2022', label: '2022' },
  { value: '2021', label: '2021' },
  { value: '2020', label: '2020' },
];

function FilterSelect({ label, value, onChange, options }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <label className="text-gray-500 text-xs block mb-1">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="appearance-none bg-gray-800 border border-gray-700 text-white text-sm rounded-xl px-4 py-2.5 pr-8 focus:outline-none focus:border-red-500 cursor-pointer w-full transition-colors"
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}

export default function MoviesPage() {
  const [searchParams] = useSearchParams();
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [genre, setGenre] = useState(searchParams.get('genre') || '0');
  const [rating, setRating] = useState('0');
  const [year, setYear] = useState('');
  const [page, setPage] = useState(1);
  const [allMovies, setAllMovies] = useState<Movie[]>([]);

  const fetchMovies = async (p: number) => {
    if (genre !== '0') {
      return tmdb.discoverMovies({
        page: p,
        sort_by: 'popularity.desc',
        with_genres: genre,
        'vote_average.gte': rating !== '0' ? parseFloat(rating) : undefined,
        primary_release_year: year && !year.includes('s') ? parseInt(year) : undefined,
      });
    }
    if (sort === 'top_rated') return tmdb.getTopRatedMovies(p);
    if (sort === 'now_playing') return tmdb.getNowPlayingMovies(p);
    if (sort === 'upcoming') return tmdb.getUpcomingMovies(p);
    return tmdb.getPopularMovies(p);
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['movies-page', sort, genre, rating, year, page],
    queryFn: () => fetchMovies(page),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (page === 1) {
      setAllMovies(data?.results || []);
    } else {
      setAllMovies(prev => {
        const ids = new Set(prev.map(m => m.id));
        const newMovies = (data?.results || []).filter(m => !ids.has(m.id));
        return [...prev, ...newMovies];
      });
    }
  }, [data, page]);

  const handleFilterChange = (type: string, value: string) => {
    setPage(1);
    setAllMovies([]);
    if (type === 'sort') setSort(value);
    if (type === 'genre') setGenre(value);
    if (type === 'rating') setRating(value);
    if (type === 'year') setYear(value);
  };

  const loadMore = () => {
    if (!isFetching && data && page < data.total_pages) {
      setPage(p => p + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white pt-20">
      {/* Page Header */}
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
            <Film size={22} className="text-red-400" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black">Movies</h1>
            <p className="text-gray-400 text-sm mt-0.5">Discover the best films</p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FilterSelect
              label="Sort By"
              value={sort}
              onChange={v => handleFilterChange('sort', v)}
              options={SORT_OPTIONS}
            />
            <FilterSelect
              label="Genre"
              value={genre}
              onChange={v => handleFilterChange('genre', v)}
              options={GENRES.map(g => ({ value: String(g.id), label: g.name }))}
            />
            <FilterSelect
              label="Min Rating"
              value={rating}
              onChange={v => handleFilterChange('rating', v)}
              options={RATING_OPTIONS}
            />
            <FilterSelect
              label="Year"
              value={year}
              onChange={v => handleFilterChange('year', v)}
              options={YEAR_OPTIONS}
            />
          </div>

          {data && (
            <p className="text-gray-500 text-sm">
              Showing <span className="text-white font-semibold">{allMovies.length}</span> of{' '}
              <span className="text-white font-semibold">{data.total_results?.toLocaleString()}</span> movies
            </p>
          )}
        </motion.div>
      </div>

      {/* Movie Grid */}
      <div className="px-4 sm:px-6 lg:px-8 pb-16">
        {isLoading && page === 1 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-[2/3] rounded-2xl bg-gray-800 animate-pulse" />
                <div className="mt-2 h-3 bg-gray-800 rounded animate-pulse w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
              layout
            >
              {allMovies.map((movie, i) => (
                <MovieCard key={`${movie.id}-${i}`} movie={movie} mediaType="movie" index={i % 12} />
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
                    <>Load More Movies <ChevronDown size={16} /></>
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
