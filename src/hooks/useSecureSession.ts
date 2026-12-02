import { useEffect, useState } from 'react';
import { secureStorage, STORAGE_KEYS } from '../services/storage';

export function useSecureSession() {
  const [shelterToken, setShelterToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    secureStorage
      .get(STORAGE_KEYS.SECURE_SHELTER_TOKEN)
      .then((value) => setShelterToken(value))
      .finally(() => setIsLoading(false));
  }, []);

  const saveToken = async (token: string) => {
    await secureStorage.set(STORAGE_KEYS.SECURE_SHELTER_TOKEN, token);
    setShelterToken(token);
  };

  const clearToken = async () => {
    await secureStorage.remove(STORAGE_KEYS.SECURE_SHELTER_TOKEN);
    setShelterToken(null);
  };

  return {
    shelterToken,
    isLoading,
    saveToken,
    clearToken,
  };
}