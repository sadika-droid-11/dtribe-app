import { useTheme } from '@/theme';
import { createCommonStyles, CommonStyles } from '@/utils/layoutStyles';

export const useLayout = (): CommonStyles => {
  const { theme } = useTheme();
  return createCommonStyles(theme);
};
