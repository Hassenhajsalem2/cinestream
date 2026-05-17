import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '../types';
import MovieCard from './MovieCard';
import { motion } from 'framer-motion';

interface MovieRowProps {
  title: string;
  movies: Movie[];
  mediaType?: 'movie' | 'tv';
  isLoading?: boolean;
  cardSize?: 'sm' | 'md' | 'lg';
}

function SkeletonCard() {
  return (
    <div className="w-44 sm:w-48 flex-shrink-0">
      <div className="aspect-[2/3] rounded-2xl bg-gray-800 animate-pulse" />
      <div className="mt-2.5 space-y-1">
        <div className="h-3 bg-gray-800 rounded animate-pulse w-3/4" />
        <div className="h-2.5 bg-gray-800/50 rounded animate-pulse w-1/2" />
      </div>
    </div>
  );
}

export default function MovieRow({ title, movies, mediaType, isLoading, cardSize = 'md' }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const scroll = (direction: 'left' | 'right') => {
    if (!rowRef.current) return;
    const scrollAmount = direction === 'left' ? -600 : 600;
    rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (!rowRef.current) return;
    setCanScrollLeft(rowRef.current.scrollLeft > 0);
    setCanScrollRight(
      rowRef.current.scrollLeft < rowRef.current.scrollWidth - rowRef.current.clientWidth - 10
    );
  };

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6 lg:px-8">
        <motion.h2
          className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <span className="w-1 h-6 bg-red-500 rounded-full inline-block" />
          {title}
        </motion.h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            className="p-1.5 rounded-full bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            className="p-1.5 rounded-full bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={rowRef}
        onScroll={handleScroll}
        className="flex gap-4 overflow-x-auto scrollbar-hide px-4 sm:px-6 lg:px-8 pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : movies.map((movie, i) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                mediaType={mediaType || (movie.media_type as 'movie' | 'tv')}
                index={i}
                size={cardSize}
              />
            ))}
      </div>
    </section>
  );
}
