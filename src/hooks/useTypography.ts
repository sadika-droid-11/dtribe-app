import { useTheme } from '@/theme';
import { createTypographyStyles } from '@/utils';

/**
 * Custom hook to get typography styles based on current theme
 * This provides easy access to all typography variants throughout the app
 */
export const useTypography = () => {
  const { theme } = useTheme();
  const typographyStyles = createTypographyStyles(theme);

  return {
    ...typographyStyles,
    // Additional helper for getting font family
    getFontFamily: (type: 'primary' | 'secondary' = 'primary') => 
      type === 'primary' 
        ? theme.typography.fontFamilies.primary 
        : theme.typography.fontFamilies.secondary,
  };
};
