import { useState, useEffect } from "react";

export const useLocalStorage = (key: string, initialValue: unknown) => {
  // Get stored value from local storage or use the initial value
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      // localStorage read failed
      return initialValue;
    }
  });

  // Update local storage whenever the stored value changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // localStorage write failed
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};
