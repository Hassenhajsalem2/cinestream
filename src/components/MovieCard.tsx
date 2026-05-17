import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Heart, Play, Calendar, Film, Tv } from 'lucide-react';
import { Movie } from '../types';
import { getImageUrl, formatDate, formatRating } from '../services/tmdb';
import { useApp } from '../context/AppContext';

interface MovieCardProps {
  movie: Movie;
  mediaType?: 'movie' | 'tv';
  index?: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function MovieCard({ movie, mediaType, index = 0, size = 'md' }: MovieCardProps) {
  const { addFavorite, removeFavorite, isFavorite } = useApp();
  const [imgError, setImgError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const type = mediaType || movie.media_type || 'movie';
  const title = movie.title || movie.name || 'Unknown';
  const releaseDate = movie.release_date || movie.first_air_date;
  const favItem = {
    id: movie.id,
    mediaType: type as 'movie' | 'tv',
    title,
    poster_path: movie.poster_path,
    vote_average: movie.vote_average,
    release_date: releaseDate,
    addedAt: new Date().toISOString(),
  };
  const fav = isFavorite(movie.id, type);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (fav) {
      removeFavorite(movie.id, type);
    } else {
      addFavorite(favItem);
    }
  };

  const rating = formatRating(movie.vote_average);
  const ratingColor =
    movie.vote_average >= 7 ? 'text-green-400' :
    movie.vote_average >= 5 ? 'text-yellow-400' : 'text-red-400';

  const sizeClasses = {
    sm: 'w-36',
    md: 'w-44 sm:w-48',
    lg: 'w-52 sm:w-56',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
      className={`${sizeClasses[size]} flex-shrink-0`}
    >
      <Link to={`/${type}/${movie.id}`} className="block group">
        <div
          className="relative overflow-hidden rounded-2xl bg-gray-800 shadow-lg"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Poster */}
          <div className="aspect-[2/3] overflow-hidden">
            <motion.img
              src={imgError ? 'https://via.placeholder.com/300x450/1a1a2e/e94560?text=No+Image' : getImageUrl(movie.poster_path)}
              alt={title}
              className="w-full h-full object-cover"
              animate={{ scale: isHovered ? 1.08 : 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              onError={() => setImgError(true)}
              loading="lazy"
            />
          </div>

          {/* Overlay */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"
            animate={{ opacity: isHovered ? 1 : 0.3 }}
            transition={{ duration: 0.3 }}
          />

          {/* Top badges */}
          <div className="absolute top-2 left-2 right-2 flex items-start justify-between">
            <span className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold bg-black/70 backdrop-blur-sm ${ratingColor}`}>
              <Star size={10} fill="currentColor" />
              {rating}
            </span>
            <button
              onClick={toggleFavorite}
              className={`p-1.5 rounded-lg backdrop-blur-sm transition-all duration-200 ${
                fav ? 'bg-red-500/90 text-white' : 'bg-black/60 text-gray-300 hover:bg-red-500/80 hover:text-white'
              }`}
            >
              <Heart size={12} fill={fav ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Type badge */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2">
            {type === 'tv' ? (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/80 text-white text-[10px] font-semibold backdrop-blur-sm">
                <Tv size={8} />TV
              </span>
            ) : (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/80 text-white text-[10px] font-semibold backdrop-blur-sm">
                <Film size={8} />Movie
              </span>
            )}
          </div>

          {/* Play button */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="w-12 h-12 rounded-full bg-red-500/90 backdrop-blur-sm flex items-center justify-center shadow-xl border-2 border-white/20">
              <Play size={20} className="text-white ml-0.5" fill="white" />
            </div>
          </motion.div>

          {/* Bottom info (on hover) */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 p-3"
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-1 text-gray-300 text-xs">
              <Calendar size={10} />
              <span>{formatDate(releaseDate)}</span>
            </div>
          </motion.div>
        </div>

        {/* Title */}
        <div className="mt-2.5 px-0.5">
          <h3 className="text-white text-sm font-semibold truncate group-hover:text-red-400 transition-colors leading-tight">
            {title}
          </h3>
          <p className="text-gray-500 text-xs mt-0.5">{formatDate(releaseDate)}</p>
        </div>
      </Link>
    </motion.div>
  );
}
