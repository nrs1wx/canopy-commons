import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!user) {
      setIds([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    import('../services/userData').then(({ getFavoriteIds }) => getFavoriteIds(user.uid)).then((favorites) => {
      if (active) setIds(favorites);
    }).catch((loadError) => {
      if (active) setError(loadError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [user?.uid]);

  const toggle = useCallback(async (plantId) => {
    if (!user) throw new Error('Sign in to keep this accession in your personal seed bank.');
    const previous = ids;
    const next = previous.includes(plantId) ? previous.filter((id) => id !== plantId) : [...previous, plantId];
    setIds(next);
    setError('');
    try {
      const { writeFavoriteIds } = await import('../services/userData');
      await writeFavoriteIds(user.uid, next);
    } catch (writeError) {
      setIds(previous);
      setError(writeError.message);
      throw writeError;
    }
  }, [ids, user]);

  const value = useMemo(() => ({ ids, loading, error, toggle, has: (id) => ids.includes(id) }), [ids, loading, error, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used inside FavoritesProvider.');
  return context;
}
