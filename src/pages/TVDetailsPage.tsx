import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Heart, Star, Calendar, Clock, ArrowLeft,
  ChevronDown, ChevronUp, Tv, ExternalLink, List
} from 'lucide-react';
import { tmdb, getImageUrl, getBackdropUrl, formatRuntime } from '../services/tmdb';
import { useApp } from '../context/AppContext';
import MovieRow from '../components/MovieRow';
import VideoPlayer from '../components/VideoPlayer';

export default function TVDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [showPlayer, setShowPlayer] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [showFullOverview, setShowFullOverview] = useState(false);
  const { addFavorite, removeFavorite, isFavorite, addToHistory } = useApp();

  const tvId = parseInt(id || '0');

  const { data: show, isLoading, error } = useQuery({
    queryKey: ['tv', tvId],
    queryFn: () => tmdb.getTVDetails(tvId),
    enabled: !!tvId,
    staleTime: 10 * 60 * 1000,
  });

  const { data: seasonData, isLoading: seasonLoading } = useQuery({
    queryKey: ['season', tvId, selectedSeason],
    queryFn: () => tmdb.getSeasonDetails(tvId, selectedSeason),
    enabled: !!tvId && !!show,
    staleTime: 15 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white pt-16">
        <div className="animate-pulse">
          <div className="h-[60vh] bg-gray-800" />
          <div className="max-w-7xl mx-auto px-6 py-10 space-y-6">
            <div className="h-10 bg-gray-800 rounded w-1/3" />
            <div className="h-4 bg-gray-800 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !show) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center pt-16">
        <div className="text-center">
          <div className="text-6xl mb-4">📺</div>
          <h2 className="text-2xl font-bold mb-2">Show not found</h2>
          <Link to="/tv" className="px-6 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-medium transition-colors">
            Browse TV Shows
          </Link>
        </div>
      </div>
    );
  }

  const title = show.name || show.title || '';
  const releaseDate = show.first_air_date || show.release_date;
  const fav = isFavorite(show.id, 'tv');
  const seasons = ((show as unknown as { seasons?: Array<{ season_number: number }> }).seasons || []).filter((s) => s.season_number > 0);

  const handleWatch = (season = selectedSeason, episode = selectedEpisode) => {
    setSelectedSeason(season);
    setSelectedEpisode(episode);
    setShowPlayer(true);
    addToHistory({
      id: show.id,
      mediaType: 'tv',
      title,
      poster_path: show.poster_path,
      watchedAt: new Date().toISOString(),
      season,
      episode,
    });
  };

  const toggleFavorite = () => {
    if (fav) {
      removeFavorite(show.id, 'tv');
    } else {
      addFavorite({
        id: show.id,
        mediaType: 'tv',
        title,
        poster_path: show.poster_path,
        vote_average: show.vote_average,
        release_date: releaseDate,
        addedAt: new Date().toISOString(),
      });
    }
  };

  const cast = show.credits?.cast?.slice(0, 12) || [];
  const genres = show.genres || [];
  const trailer = show.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
  const runtime = show.episode_run_time?.[0];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero Backdrop */}
      <div className="relative h-[55vh] sm:h-[65vh] lg:h-[75vh] overflow-hidden">
        <img
          src={getBackdropUrl(show.backdrop_path)}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover object-top"
          onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/1920x1080/0a0a0f/e94560'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent" />

        <div className="absolute top-20 left-6 sm:left-10">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors bg-black/40 backdrop-blur-sm px-3 py-2 rounded-xl border border-white/10"
          >
            <ArrowLeft size={18} />
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-16 flex items-end gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="hidden sm:block flex-shrink-0">
            <img
              src={getImageUrl(show.poster_path, 'w342')}
              alt={title}
              className="w-36 lg:w-48 rounded-2xl shadow-2xl border-2 border-white/10"
              onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/342x513/1a1a2e/e94560?text=No+Image'; }}
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-semibold">
                <Tv size={12} />
                TV Show
              </span>
              {genres.slice(0, 3).map(g => (
                <span key={g.id} className="px-3 py-1 rounded-full bg-white/10 text-gray-300 text-xs">{g.name}</span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight mb-2">{title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-5">
              {show.vote_average > 0 && (
                <span className="flex items-center gap-1.5 text-yellow-400 font-semibold">
                  <Star size={14} fill="currentColor" />
                  {show.vote_average.toFixed(1)}
                  <span className="text-gray-500 font-normal text-xs">({show.vote_count?.toLocaleString()} votes)</span>
                </span>
              )}
              {releaseDate && (
                <span className="flex items-center gap-1">
                  <Calendar size={13} />
                  {new Date(releaseDate).getFullYear()}
                </span>
              )}
              {runtime && (
                <span className="flex items-center gap-1">
                  <Clock size={13} />
                  {formatRuntime(runtime)}/ep
                </span>
              )}
              {show.number_of_seasons && (
                <span className="flex items-center gap-1">
                  <List size={13} />
                  {show.number_of_seasons} Season{show.number_of_seasons > 1 ? 's' : ''}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <motion.button
                onClick={() => handleWatch(1, 1)}
                className="flex items-center gap-2 px-7 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-900/40"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play size={20} fill="white" />
                Watch S1E1
              </motion.button>

              <button
                onClick={toggleFavorite}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border ${
                  fav ? 'bg-red-500/20 border-red-500/60 text-red-400' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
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

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            {/* Overview */}
            <section>
              <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                <span className="w-1 h-5 bg-blue-500 rounded-full" />Overview
              </h2>
              <div className="relative">
                <p className={`text-gray-300 leading-relaxed text-sm sm:text-base ${!showFullOverview ? 'line-clamp-4' : ''}`}>
                  {show.overview || 'No overview available.'}
                </p>
                {show.overview && show.overview.length > 300 && (
                  <button onClick={() => setShowFullOverview(!showFullOverview)} className="mt-2 text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1">
                    {showFullOverview ? <><ChevronUp size={16} />Show less</> : <><ChevronDown size={16} />Read more</>}
                  </button>
                )}
              </div>
            </section>

            {/* Season & Episode Selector */}
            {seasons.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-blue-500 rounded-full" />Episodes
                </h2>

                {/* Season Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-2 mb-4" style={{ scrollbarWidth: 'none' }}>
                  {seasons.map((s) => (
                    <button
                      key={s.season_number}
                      onClick={() => setSelectedSeason(s.season_number)}
                      className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        selectedSeason === s.season_number
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
                      }`}
                    >
                      Season {s.season_number}
                    </button>
                  ))}
                </div>

                {/* Episodes List */}
                {seasonLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-20 bg-gray-800 rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1 custom-scroll">
                    {seasonData?.episodes?.map(ep => (
                      <motion.button
                        key={ep.episode_number}
                        onClick={() => handleWatch(selectedSeason, ep.episode_number)}
                        className="w-full flex items-center gap-4 p-3 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-blue-500/50 transition-all text-left group"
                        whileHover={{ scale: 1.01 }}
                      >
                        <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0 text-sm font-bold text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          {ep.episode_number}
                        </div>
                        {ep.still_path && (
                          <img
                            src={`https://image.tmdb.org/t/p/w185${ep.still_path}`}
                            alt=""
                            className="w-20 h-12 object-cover rounded-lg flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-semibold truncate">{ep.name}</p>
                          <p className="text-gray-500 text-xs truncate mt-0.5">{ep.overview || 'No description'}</p>
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-2">
                          {ep.vote_average > 0 && (
                            <span className="text-yellow-400 text-xs">★ {ep.vote_average.toFixed(1)}</span>
                          )}
                          <Play size={16} className="text-gray-500 group-hover:text-blue-400" />
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Cast */}
            {cast.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-blue-500 rounded-full" />Cast
                </h2>
                <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                  {cast.map(person => (
                    <div key={person.id} className="flex-shrink-0 w-24 text-center">
                      <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-gray-800 border-2 border-gray-700">
                        <img
                          src={person.profile_path ? `https://image.tmdb.org/t/p/w185${person.profile_path}` : 'https://via.placeholder.com/185x185/1a1a2e/e94560?text=?'}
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
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4">
              <h3 className="font-bold text-lg">Details</h3>
              <div className="space-y-3 text-sm">
                {show.status && (
                  <div>
                    <span className="text-gray-500 block">Status</span>
                    <span className={`font-medium ${show.status === 'Returning Series' ? 'text-green-400' : 'text-white'}`}>{show.status}</span>
                  </div>
                )}
                {releaseDate && (
                  <div>
                    <span className="text-gray-500 block">First Aired</span>
                    <span className="text-white font-medium">{new Date(releaseDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                )}
                {show.number_of_seasons && (
                  <div>
                    <span className="text-gray-500 block">Seasons</span>
                    <span className="text-white font-medium">{show.number_of_seasons}</span>
                  </div>
                )}
                {show.number_of_episodes && (
                  <div>
                    <span className="text-gray-500 block">Total Episodes</span>
                    <span className="text-white font-medium">{show.number_of_episodes}</span>
                  </div>
                )}
                {show.vote_average > 0 && (
                  <div>
                    <span className="text-gray-500 block">Rating</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full" style={{ width: `${(show.vote_average / 10) * 100}%` }} />
                      </div>
                      <span className="text-yellow-400 font-bold text-xs">{show.vote_average.toFixed(1)}</span>
                    </div>
                  </div>
                )}
                {genres.length > 0 && (
                  <div>
                    <span className="text-gray-500 block mb-2">Genres</span>
                    <div className="flex flex-wrap gap-1.5">
                      {genres.map(g => (
                        <Link key={g.id} to={`/tv?genre=${g.id}`} className="px-3 py-1 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs transition-colors border border-gray-700">
                          {g.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {show.external_ids?.imdb_id && (
                  <div>
                    <span className="text-gray-500 block">IMDB</span>
                    <a href={`https://www.imdb.com/title/${show.external_ids.imdb_id}`} target="_blank" rel="noopener noreferrer" className="text-yellow-400 hover:text-yellow-300 font-medium flex items-center gap-1">
                      {show.external_ids.imdb_id} <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => handleWatch(1, 1)}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Play size={20} fill="white" />
              Watch Episode 1
            </button>
          </aside>
        </div>

        {/* Similar */}
        {show.similar?.results && show.similar.results.length > 0 && (
          <div className="mt-12">
            <MovieRow title="Similar Shows" movies={show.similar.results.slice(0, 15)} mediaType="tv" />
          </div>
        )}
        {show.recommendations?.results && show.recommendations.results.length > 0 && (
          <div className="mt-4">
            <MovieRow title="You May Also Like" movies={show.recommendations.results.slice(0, 15)} mediaType="tv" />
          </div>
        )}
      </div>

      {/* Player Modal */}
      <AnimatePresence>
        {showPlayer && (
          <VideoPlayer
            mediaType="tv"
            tmdbId={show.id}
            imdbId={show.external_ids?.imdb_id}
            title={title}
            season={selectedSeason}
            episode={selectedEpisode}
            onClose={() => setShowPlayer(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
