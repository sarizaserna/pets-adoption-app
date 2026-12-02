import { useState } from 'react';
import { mmkvStorage, STORAGE_KEYS } from '../services/storage';

export function useUserPreferences() {
  const [defaultSpecies, setDefaultSpeciesState] = useState<string>(
    () => mmkvStorage.getString(STORAGE_KEYS.PREF_SPECIES_FILTER) ?? 'todas'
  );

  const [compactView, setCompactViewState] = useState<boolean>(
    () => mmkvStorage.getBoolean(STORAGE_KEYS.PREF_COMPACT_VIEW) ?? false
  );

  const setDefaultSpecies = (species: string) => {
    mmkvStorage.set(STORAGE_KEYS.PREF_SPECIES_FILTER, species);
    setDefaultSpeciesState(species);
  };

  const toggleCompactView = () => {
    const next = !compactView;
    mmkvStorage.set(STORAGE_KEYS.PREF_COMPACT_VIEW, next);
    setCompactViewState(next);
  };

  return {
    defaultSpecies,
    setDefaultSpecies,
    compactView,
    toggleCompactView,
  };
}