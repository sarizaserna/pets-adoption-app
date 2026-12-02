import { useEffect, useState } from 'react';
import { asyncCache, STORAGE_KEYS } from '../services/storage';
import type { Item } from '../types';

export function useOfflinePetsCache() {
  const [cachedPets, setCachedPets] = useState<Item[]>([]);
  const [isCacheReady, setIsCacheReady] = useState(false);

  useEffect(() => {
    asyncCache
      .get<Item[]>(STORAGE_KEYS.OFFLINE_PETS_CACHE)
      .then((data) => {
        if (data) setCachedPets(data);
      })
      .finally(() => setIsCacheReady(true));
  }, []);

  const syncPetsToCache = async (pets: Item[]) => {
    await asyncCache.set(STORAGE_KEYS.OFFLINE_PETS_CACHE, pets);
    setCachedPets(pets);
  };

  const clearCache = async () => {
    await asyncCache.remove(STORAGE_KEYS.OFFLINE_PETS_CACHE);
    setCachedPets([]);
  };

  return {
    cachedPets,
    isCacheReady,
    syncPetsToCache,
    clearCache,
  };
}