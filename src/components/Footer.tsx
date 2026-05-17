import { Link } from 'react-router-dom';
import { Film, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-950 border-t border-gray-800/50 mt-auto">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
                <Film size={18} className="text-white" />
              </div>
              <span className="text-xl font-black">
                <span className="text-white">Cine</span>
                <span className="text-red-500">Stream</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Free movie and TV streaming powered by VidAPI. Watch thousands of titles in HD quality.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Browse</h3>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Home' },
                { to: '/movies', label: 'Movies' },
                { to: '/tv', label: 'TV Shows' },
                { to: '/movies?sort=top_rated', label: 'Top Rated' },
                { to: '/movies?sort=now_playing', label: 'Now Playing' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-500 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Genres */}
          <div>
            <h3 className="text-white font-semibold mb-4">Genres</h3>
            <ul className="space-y-2">
              {[
                { label: 'Action', genre: '28' },
                { label: 'Comedy', genre: '35' },
                { label: 'Drama', genre: '18' },
                { label: 'Horror', genre: '27' },
                { label: 'Sci-Fi', genre: '878' },
              ].map(g => (
                <li key={g.genre}>
                  <Link to={`/movies?genre=${g.genre}`} className="text-gray-500 hover:text-white text-sm transition-colors">
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* My Lists */}
          <div>
            <h3 className="text-white font-semibold mb-4">My Account</h3>
            <ul className="space-y-2">
              {[
                { to: '/favorites', label: 'My Favorites' },
                { to: '/history', label: 'Watch History' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-500 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800/50 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-sm">
            © {new Date().getFullYear()} CineStream. Powered by{' '}
            <a href="https://vidapi.ru" target="_blank" rel="noopener noreferrer" className="text-red-400 hover:text-red-300 transition-colors">
              VidAPI
            </a>{' '}
            &{' '}
            <a href="https://themoviedb.org" target="_blank" rel="noopener noreferrer" className="text-red-400 hover:text-red-300 transition-colors">
              TMDB
            </a>
          </p>
          <p className="text-gray-700 text-xs flex items-center gap-1">
            Made with <Heart size={12} className="text-red-500" /> for movie lovers
          </p>
          <p className="text-gray-700 text-xs text-center sm:text-right">
            This site does not host any video files. All content is provided by third-party services.
          </p>
        </div>
      </div>
    </footer>
  );
}
