# 🎬 CineStream — Movie & TV Streaming Website

A fully-featured, production-ready movie streaming website built with React + Vite + TypeScript + Tailwind CSS, powered by TMDB for metadata and VidAPI for streaming.

![CineStream](https://via.placeholder.com/1200x600/0a0a0f/e94560?text=CineStream)

## ✨ Features

- 🎥 **Browse** movies and TV shows (trending, popular, top-rated, now playing)
- 🔎 **Real-time search** with suggestions dropdown
- 🎬 **Movie & TV Details** — full metadata, cast, genres, trailers
- ▶️ **Video Streaming** via VidAPI embedded player
- 📺 **TV Episode Selector** — browse seasons and episodes
- ❤️ **Favorites** — save titles with localStorage
- 🕐 **Watch History** — track what you've watched
- 🎨 **Netflix-style UI** — dark mode, smooth animations (Framer Motion)
- 📱 **Fully Responsive** — mobile + desktop
- ⚡ **Fast & Optimized** — in-memory caching, lazy loading, React Query

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/Hassenhajsalem2/cinestream.git
cd cinestream
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your TMDB API key:

```env
VITE_TMDB_API_KEY=your_tmdb_api_key_here
```

> **Get your FREE TMDB API key:** https://www.themoviedb.org/settings/api

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 4. Build for Production

```bash
npm run build
npm run preview
```

## 🔑 API Keys

### TMDB (Required)
1. Go to [https://www.themoviedb.org/](https://www.themoviedb.org/)
2. Create a free account
3. Go to Settings → API
4. Request an API key (instant approval for personal use)
5. Add it to your `.env` file as `VITE_TMDB_API_KEY`

### VidAPI (No key required for basic embed)
VidAPI uses a simple iframe embed system. The player URL format is:
- Movies: `https://vaplayer.ru/embed/movie/{imdb_id_or_tmdb_id}`
- TV Shows: `https://vaplayer.ru/embed/tv/{id}/{season}/{episode}`

For advanced features, sign up at [https://vidapi.ru/](https://vidapi.ru/)

## 📁 Project Structure

```
src/
├── components/
│   ├── Navbar.tsx          # Navigation with search
│   ├── HeroBanner.tsx      # Hero slideshow banner
│   ├── MovieCard.tsx       # Individual movie card
│   ├── MovieRow.tsx        # Horizontal scrolling row
│   ├── VideoPlayer.tsx     # VidAPI embedded player
│   └── Footer.tsx          # Site footer
├── pages/
│   ├── HomePage.tsx        # Home with trending/popular rows
│   ├── MoviesPage.tsx      # Movies browse + filter
│   ├── TVPage.tsx          # TV shows browse + filter
│   ├── MovieDetailsPage.tsx # Movie detail + player
│   ├── TVDetailsPage.tsx   # TV detail + episode selector
│   ├── SearchPage.tsx      # Search results
│   ├── FavoritesPage.tsx   # Saved favorites
│   └── HistoryPage.tsx     # Watch history
├── services/
│   └── tmdb.ts             # TMDB API client with caching
├── context/
│   └── AppContext.tsx       # Global state (favorites, history)
├── hooks/
│   └── useLocalStorage.ts  # localStorage hook
├── types/
│   └── index.ts            # TypeScript types
└── App.tsx                 # Router + providers
```

## 🚀 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

Add environment variables in Vercel dashboard:
- `VITE_TMDB_API_KEY` = your TMDB API key

### Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| React 19 + Vite | Frontend framework |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Framer Motion | Animations |
| React Router v7 | Navigation |
| TanStack Query | Data fetching + caching |
| Axios | HTTP client |
| TMDB API | Movie/TV metadata |
| VidAPI (vaplayer.ru) | Video streaming embeds |
| localStorage | Favorites + watch history |

## 🔒 Security Notes

- API keys are stored in environment variables (never committed to git)
- Rate limiting is handled by TMDB's built-in throttling
- Video streaming is via iframe embeds (no direct video hosting)
- All external links use `noopener noreferrer`

## 📝 License

MIT — Free to use, modify, and distribute.

---

Built with ❤️ using React + VidAPI + TMDB
