import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { useSafeArea } from '@/utils';
import { ResponsiveIcon } from './ResponsiveIcon';

interface FloatingActionButtonProps {
  onPress: () => void;
  iconName: string;
  iconType?: 'icon' | 'image' | 'auto';
  style?: ViewStyle;
  color?: string;
  size?: number;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onPress,
  iconName,
  iconType = 'auto',
  style,
  color,
  size = 24,
}) => {
  const { theme } = useTheme();
  const insets = useSafeArea();

  const styles = StyleSheet.create({
    fab: {
      position: 'absolute',
      bottom: theme.spacing.xl + insets.bottom + 80, // Increased distance from bottom for better visibility
      right: theme.spacing.xl,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.shadows.medium,
      elevation: 4,
      zIndex: 999,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
  });

  return (
    <TouchableOpacity
      style={[styles.fab, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <ResponsiveIcon
        name={iconName}
        type={iconType}
        size={size}
        color={color || theme.colors.background}
      />
    </TouchableOpacity>
  );
};
