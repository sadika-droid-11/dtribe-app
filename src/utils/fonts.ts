import { Platform, TextStyle } from 'react-native';
import { Theme } from '@/types';

export const getFontFamily = (
  family: 'primary' | 'secondary',
  weight: 'light' | 'regular' | 'medium' | 'bold' = 'regular'
): string => {
  const fontMap = {
    primary: {
      light: Platform.select({
        ios: 'LexendDeca-Light',
        android: 'LexendDeca-Light',
        default: 'Lexend Deca',
      }),
      regular: 'Lexend Deca',
      medium: Platform.select({
        ios: 'LexendDeca-Medium',
        android: 'LexendDeca-Medium',
        default: 'Lexend Deca',
      }),
      bold: Platform.select({
        ios: 'LexendDeca-Bold',
        android: 'LexendDeca-Bold',
        default: 'Lexend Deca',
      }),
    },
    secondary: {
      light: Platform.select({
        ios: 'LexendDeca-Light',
        android: 'LexendDeca-Light',
        default: 'Lexend Deca',
      }),
      regular: 'Lexend Deca',
      medium: Platform.select({
        ios: 'LexendDeca-Medium',
        android: 'LexendDeca-Medium',
        default: 'Lexend Deca',
      }),
      bold: Platform.select({
        ios: 'LexendDeca-Bold',
        android: 'LexendDeca-Bold',
        default: 'Lexend Deca',
      }),
    },
  };

  return fontMap[family][weight] || fontMap[family].regular;
};

// Typography variants using theme
export const createTypographyStyles = (theme: Theme) => ({
  // Headers
  h1: {
    fontFamily: getFontFamily('primary', 'bold'),
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.xxl * 1.2,
  } as TextStyle,

  h2: {
    fontFamily: getFontFamily('primary', 'bold'),
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.xl * 1.2,
  } as TextStyle,

  h3: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.lg * 1.3,
  } as TextStyle,

  h4: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.md * 1.3,
  } as TextStyle,

  // Body text
  bodyLarge: {
    fontFamily: getFontFamily('secondary', 'regular'),
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.lg * 1.4,
  } as TextStyle,

  bodyMedium: {
    fontFamily: getFontFamily('secondary', 'regular'),
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.md * 1.4,
  } as TextStyle,

  bodySmall: {
    fontFamily: getFontFamily('secondary', 'regular'),
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.sm * 1.4,
  } as TextStyle,

  // Labels
  labelLarge: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.md * 1.2,
  } as TextStyle,

  labelMedium: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.sm * 1.2,
  } as TextStyle,

  labelSmall: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text,
    lineHeight: theme.typography.fontSizes.xs * 1.2,
  } as TextStyle,

  // Caption and helper text
  caption: {
    fontFamily: getFontFamily('secondary', 'regular'),
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSizes.xs * 1.3,
  } as TextStyle,

  helperText: {
    fontFamily: getFontFamily('secondary', 'regular'),
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSizes.sm * 1.3,
  } as TextStyle,

  // Error text
  error: {
    fontFamily: getFontFamily('secondary', 'regular'),
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.regular,
    color: theme.colors.error,
    lineHeight: theme.typography.fontSizes.sm * 1.3,
  } as TextStyle,

  // Button text
  buttonLarge: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    lineHeight: theme.typography.fontSizes.md * 1.2,
  } as TextStyle,

  buttonMedium: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    lineHeight: theme.typography.fontSizes.sm * 1.2,
  } as TextStyle,

  buttonSmall: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    lineHeight: theme.typography.fontSizes.xs * 1.2,
  } as TextStyle,
});

// Legacy font styles for backward compatibility
export const fontStyles = {
  // Primary font styles (Lexend Deca)
  primaryLight: {
    fontFamily: getFontFamily('primary', 'light'),
    fontWeight: '300' as const,
  },
  primaryRegular: {
    fontFamily: getFontFamily('primary', 'regular'),
    fontWeight: '400' as const,
  },
  primaryMedium: {
    fontFamily: getFontFamily('primary', 'medium'),
    fontWeight: '500' as const,
  },
  primaryBold: {
    fontFamily: getFontFamily('primary', 'bold'),
    fontWeight: '700' as const,
  },

  // Secondary font styles (Lexend Deca)
  secondaryLight: {
    fontFamily: getFontFamily('secondary', 'light'),
    fontWeight: '300' as const,
  },
  secondaryRegular: {
    fontFamily: getFontFamily('secondary', 'regular'),
    fontWeight: '400' as const,
  },
  secondaryMedium: {
    fontFamily: getFontFamily('secondary', 'medium'),
    fontWeight: '500' as const,
  },
  secondaryBold: {
    fontFamily: getFontFamily('secondary', 'bold'),
    fontWeight: '700' as const,
  },
};
