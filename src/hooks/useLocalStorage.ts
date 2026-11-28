import { useState, useEffect } from 'react';

const SYNC_EVENT = 'local-storage-sync';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  // State to store our value
  // Pass initial state function to useState so logic is only executed once
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      // Parse stored json or if none return initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that persists the new value to localStorage.
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      // Save state
      setStoredValue(valueToStore);
      // Save to local storage
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      // Notify other hook instances using the same key (e.g. Navbar + Settings theme toggles)
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key, value: valueToStore } }));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Keep every instance of this key in sync (same tab via custom event, other tabs via storage event)
  useEffect(() => {
    const onSync = (e: Event) => {
      const { key: k, value } = (e as CustomEvent<{ key: string; value: T }>).detail;
      if (k === key) setStoredValue(value);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key || e.newValue === null) return;
      try {
        setStoredValue(JSON.parse(e.newValue));
      } catch {
        // ignore malformed values
      }
    };
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener('storage', onStorage);
    };
  }, [key]);

  return [storedValue, setValue];
}
export default useLocalStorage;
