import { useState, useEffect } from 'react';

import { getTelegramWebApp, getTgTheme } from '@/lib/telegram'

type Theme = 'light' | 'dark';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return getTgTheme()
    } catch {
      const savedTheme = localStorage.getItem('theme') as Theme
      if (savedTheme) return savedTheme
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
  });

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const tg = getTelegramWebApp()
    const onTheme = () => setTheme(getTgTheme())
    try {
      tg.onEvent('themeChanged', onTheme)
    } catch {
      return
    }
    return () => {
      try {
        tg.offEvent('themeChanged', onTheme)
      } catch {
        return
      }
    }
  }, [])

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return {
    theme,
    toggleTheme,
    isDark: theme === 'dark'
  };
} 
