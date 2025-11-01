import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

/**
 * Custom hook to get safe area insets with platform-specific adjustments
 */
export const useSafeArea = () => {
  const insets = useSafeAreaInsets();
  
  return {
    // Include status bar on Android, native handling on iOS
    top: Platform.OS === 'android' ? Math.max(insets.top, 24) : insets.top,
    bottom: insets.bottom,
    left: insets.left,
    right: insets.right,
  };
};

/**
 * Get safe area styles for consistent padding
 */
export const getSafeAreaStyles = (insets: ReturnType<typeof useSafeArea>) => ({
  paddingTop: insets.top,
  paddingBottom: insets.bottom,
  paddingLeft: insets.left,
  paddingRight: insets.right,
});

/**
 * Get safe area styles with additional padding
 */
export const getSafeAreaStylesWithPadding = (
  insets: ReturnType<typeof useSafeArea>,
  additionalPadding: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  } = {}
) => ({
  paddingTop: insets.top + (additionalPadding.top || 0),
  paddingBottom: insets.bottom + (additionalPadding.bottom || 0),
  paddingLeft: insets.left + (additionalPadding.left || 0),
  paddingRight: insets.right + (additionalPadding.right || 0),
});

/**
 * Get safe area styles for containers that should fill the safe area
 */
export const getSafeAreaContainerStyles = (insets: ReturnType<typeof useSafeArea>) => ({
  flex: 1,
  //paddingTop: insets.top,
  paddingLeft: insets.left,
  paddingRight: insets.right,
  // Note: Don't add bottom padding for containers with tab navigation
});
