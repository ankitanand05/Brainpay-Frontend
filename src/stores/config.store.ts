import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ConfigState {
  apiKey: string;
  baseUrl: string;
  setApiKey: (key: string) => void;
  setBaseUrl: (url: string) => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      apiKey: import.meta.env['VITE_DEFAULT_API_KEY'] as string || '',
      baseUrl: import.meta.env['VITE_API_BASE_URL'] as string || 'http://localhost:3000',
      setApiKey: (apiKey) => set({ apiKey }),
      setBaseUrl: (baseUrl) => set({ baseUrl }),
    }),
    { name: 'brainpay-config' },
  ),
);
