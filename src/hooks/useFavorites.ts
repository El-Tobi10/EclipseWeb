import { useState, useCallback } from 'react';
import type { FavoriteItem } from '../types';

const STORAGE_KEY = 'eclipse_favorites';

function load(): FavoriteItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function save(items: FavoriteItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(load);

  const addFavorite = useCallback((item: FavoriteItem) => {
    setFavorites(prev => {
      if (prev.find(f => f.id === item.id && f.type === item.type)) return prev;
      const next = [...prev, item];
      save(next);
      return next;
    });
  }, []);

  const removeFavorite = useCallback((id: number, type: 'anime' | 'manga') => {
    setFavorites(prev => {
      const next = prev.filter(f => !(f.id === id && f.type === type));
      save(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: number, type: 'anime' | 'manga') =>
    favorites.some(f => f.id === id && f.type === type), [favorites]);

  return { favorites, addFavorite, removeFavorite, isFavorite };
}
