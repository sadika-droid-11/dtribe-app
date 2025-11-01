import { Theme } from '@/types';

// Define tab-specific color palettes
const tabColorSchemes = {
  nearby: {
    primary: '#FAC407',
    secondary: '#FDE89C',
    tertiary: '#FDEDB5',
  },
  nationwide: {
    primary: '#63D0B0',
    secondary: '#C8EFE3',
    tertiary: '#DCF5EE',
  },
  citywide: {
    primary: '#A595F9',
    secondary: '#D8D1FD',
    tertiary: '#E7E3FE',
  }
};

export const getTabColors = (tabId: string = 'nearby') => {
  return tabColorSchemes[tabId as keyof typeof tabColorSchemes] || tabColorSchemes.nearby;
};

export const lightTheme: Theme = {
  colors: {
    primary: '#FAC407',
    secondary: '#FDE89C',
    tertiary: '#FDEDB5',
    background: '#FFFFFF',
    surface: '#F2F2F7',
    text: '#030303',
    textSecondary: '#94A3B8',
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FF9500',
    border: '#C6C6C8',
    card: '#FFFFFF',
    notification: '#FF3B30',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  typography: {
    fontSizes: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 24,
      xxl: 32,
    },
    fontWeights: {
      light: '300',
      regular: '400',
      medium: '500',
      semiBold: '600',
      bold: '700',
    },
    fontFamilies: {
      primary: 'Lexend Deca',
      secondary: 'Lexend Deca',
    },
  },
  shadows: {
    small: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    large: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6.27,
      elevation: 10,
    },
  },
};

export const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    primary: '#FAC407',
    secondary: '#FDE89C',
    tertiary: '#FDEDB5',
    background: '#000000',
    surface: '#1C1C1E',
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    error: '#FF453A',
    success: '#30D158',
    warning: '#FF9F0A',
    border: '#38383A',
    card: '#1C1C1E',
    notification: '#FF453A',
  },
  shadows: {
    small: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    large: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6.27,
      elevation: 10,
    },
  },
};

export const getTheme = (mode: 'light' | 'dark', activeTab: string = 'nearby'): Theme => {
  const baseTheme = mode === 'light' ? lightTheme : darkTheme;
  const tabColors = getTabColors(activeTab);
  
  return {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: tabColors.primary,
      secondary: tabColors.secondary,
      tertiary: tabColors.tertiary,
    }
  };
};
