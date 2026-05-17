import React, { createContext, useContext, useState, useCallback } from 'react';
import { WatchHistoryItem, FavoriteItem } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AppContextType {
  favorites: FavoriteItem[];
  watchHistory: WatchHistoryItem[];
  addFavorite: (item: FavoriteItem) => void;
  removeFavorite: (id: number, mediaType: string) => void;
  isFavorite: (id: number, mediaType: string) => boolean;
  addToHistory: (item: WatchHistoryItem) => void;
  clearHistory: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useLocalStorage<FavoriteItem[]>('cinestream_favorites', []);
  const [watchHistory, setWatchHistory] = useLocalStorage<WatchHistoryItem[]>('cinestream_history', []);
  const [searchQuery, setSearchQuery] = useState('');

  const addFavorite = useCallback((item: FavoriteItem) => {
    setFavorites((prev) => {
      const exists = prev.find((f) => f.id === item.id && f.mediaType === item.mediaType);
      if (exists) return prev;
      return [item, ...prev];
    });
  }, [setFavorites]);

  const removeFavorite = useCallback((id: number, mediaType: string) => {
    setFavorites((prev) => prev.filter((f) => !(f.id === id && f.mediaType === mediaType)));
  }, [setFavorites]);

  const isFavorite = useCallback((id: number, mediaType: string) => {
    return favorites.some((f) => f.id === id && f.mediaType === mediaType);
  }, [favorites]);

  const addToHistory = useCallback((item: WatchHistoryItem) => {
    setWatchHistory((prev) => {
      const filtered = prev.filter(
        (h) => !(h.id === item.id && h.mediaType === item.mediaType && h.season === item.season && h.episode === item.episode)
      );
      return [item, ...filtered].slice(0, 50);
    });
  }, [setWatchHistory]);

  const clearHistory = useCallback(() => {
    setWatchHistory([]);
  }, [setWatchHistory]);

  return (
    <AppContext.Provider
      value={{
        favorites,
        watchHistory,
        addFavorite,
        removeFavorite,
        isFavorite,
        addToHistory,
        clearHistory,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
