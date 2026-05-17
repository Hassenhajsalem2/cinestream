import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Maximize2, AlertCircle, ExternalLink } from 'lucide-react';
import { getVidAPIMovieUrl, getVidAPITVUrl } from '../services/tmdb';

interface VideoPlayerProps {
  mediaType: 'movie' | 'tv';
  tmdbId: number;
  imdbId?: string;
  title: string;
  season?: number;
  episode?: number;
  onClose: () => void;
}

export default function VideoPlayer({
  mediaType,
  tmdbId,
  imdbId,
  title,
  season = 1,
  episode = 1,
  onClose,
}: VideoPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const embedUrl =
    mediaType === 'movie'
      ? getVidAPIMovieUrl(imdbId, tmdbId)
      : getVidAPITVUrl(imdbId, tmdbId, season, episode);

  const handleLoad = () => setIsLoading(false);
  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const openInNewTab = () => {
    window.open(embedUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className="relative w-full max-w-6xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-gray-800"
        initial={{ scale: 0.9, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 40 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-gray-900/80 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <span className="text-gray-300 text-sm font-medium truncate max-w-xs sm:max-w-md">
              {title}
              {mediaType === 'tv' && ` · S${season}E${episode}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openInNewTab}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Open in new tab"
            >
              <ExternalLink size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Close player"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Player area */}
        <div className="relative" style={{ paddingBottom: '56.25%', height: 0 }}>
          {/* Loading */}
          <AnimatePresence>
            {isLoading && !hasError && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950 z-10"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-gray-800 border-t-red-500 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-red-500 text-xl">▶</span>
                  </div>
                </div>
                <p className="text-gray-400 mt-4 text-sm">Loading player...</p>
                <p className="text-gray-600 mt-1 text-xs">Powered by VidAPI · vaplayer.ru</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error state */}
          {hasError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950 z-10 p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                <AlertCircle size={32} className="text-red-500" />
              </div>
              <h3 className="text-white text-xl font-bold mb-2">Playback Error</h3>
              <p className="text-gray-400 text-sm mb-6 max-w-md">
                Unable to load the video player. This might be due to browser restrictions or content availability.
                Try opening in a new tab.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={openInNewTab}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition-colors"
                >
                  <ExternalLink size={16} />
                  Open in New Tab
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Iframe */}
          <iframe
            ref={iframeRef}
            src={embedUrl}
            className="absolute top-0 left-0 w-full h-full"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            onLoad={handleLoad}
            onError={handleError}
            title={`${title} Player`}
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-gray-900/50 border-t border-gray-800 flex items-center justify-between">
          <p className="text-gray-600 text-xs">Streaming via VidAPI · vaplayer.ru</p>
          <button
            onClick={openInNewTab}
            className="text-gray-500 hover:text-red-400 text-xs flex items-center gap-1 transition-colors"
          >
            <Maximize2 size={12} />
            Full Page
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
