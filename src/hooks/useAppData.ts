import { useContext } from 'react';

import { AppContext, type AppContextValue } from '@/context/AppContext';

/**
 * Accesses the centralized EZ Split application state and actions.
 */
export function useAppData(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppData must be used within an AppProvider.');
  }
  return context;
}
