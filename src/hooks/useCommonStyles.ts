import { useTheme } from '@/theme';
import { createLayoutStyles, LayoutStyles } from '@/utils/layout';

export const useLayout = (): LayoutStyles => {
  const { theme } = useTheme();
  return createLayoutStyles(theme);
};
