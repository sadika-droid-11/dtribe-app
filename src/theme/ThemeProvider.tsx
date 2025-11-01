import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Theme } from '@/types';
import { getTheme } from './themes';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  themeMode: 'light' | 'dark' | 'system';
  activeTab: string;
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  setActiveTab: (tabId: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
}

const THEME_STORAGE_KEY = 'theme_mode';
const ACTIVE_TAB_STORAGE_KEY = 'active_tab';

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<'light' | 'dark' | 'system'>('system');
  const [activeTab, setActiveTabState] = useState<string>('nearby');
  const [currentEffectiveTheme, setCurrentEffectiveTheme] = useState<'light' | 'dark'>(
    // Initialize with system theme immediately
    systemColorScheme === 'dark' ? 'dark' : 'light'
  );
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    loadThemeMode();
    loadActiveTab();
  }, []);

  // Listen for system color scheme changes
  useEffect(() => {
    const newEffectiveTheme = getEffectiveTheme();
    setCurrentEffectiveTheme(newEffectiveTheme);
  }, [systemColorScheme, themeMode, activeTab, isThemeLoaded]);

  const loadThemeMode = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
        setThemeModeState(savedTheme as 'light' | 'dark' | 'system');
      }
      setIsThemeLoaded(true);
    } catch (error) {
      setIsThemeLoaded(true);
    }
  };

  const loadActiveTab = async () => {
    try {
      const savedTab = await AsyncStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
      if (savedTab) {
        setActiveTabState(savedTab);
      }
    } catch (error) {
      // Error handling
    }
  };

  const setThemeMode = async (mode: 'light' | 'dark' | 'system') => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
      setThemeModeState(mode);
    } catch (error) {
      // Error handling
    }
  };

  const setActiveTab = async (tabId: string) => {
    try {
      await AsyncStorage.setItem(ACTIVE_TAB_STORAGE_KEY, tabId);
      setActiveTabState(tabId);
    } catch (error) {
      // Error handling
    }
  };

  const getEffectiveTheme = (): 'light' | 'dark' => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark' ? 'dark' : 'light';
    }
    return themeMode;
  };

  const theme = getTheme(currentEffectiveTheme, activeTab);
  const isDark = currentEffectiveTheme === 'dark';

  const value: ThemeContextType = {
    theme,
    isDark,
    themeMode,
    activeTab,
    setThemeMode,
    setActiveTab,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
