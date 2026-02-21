import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { syncQueue } from '../services/offlineSync';

const OFFLINE_QUEUE_KEY = 'healthcare_offline_queue';

const OfflineContext = createContext();

export function OfflineProvider({ children }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queue, setQueue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
    } catch { return []; }
  });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncQueue().then(({ synced }) => synced > 0 && window.dispatchEvent(new CustomEvent('sync-complete', { detail: { synced } })));
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  }, [queue]);

  const addToQueue = useCallback((action) => {
    setQueue((q) => [...q, { ...action, id: Date.now() }]);
  }, []);

  const clearQueue = useCallback(() => setQueue([]), []);

  const removeFromQueue = useCallback((id) => {
    setQueue((q) => q.filter((item) => item.id !== id));
  }, []);

  return (
    <OfflineContext.Provider value={{ isOnline, queue, addToQueue, clearQueue, removeFromQueue }}>
      {children}
    </OfflineContext.Provider>
  );
}

export const useOffline = () => useContext(OfflineContext);
