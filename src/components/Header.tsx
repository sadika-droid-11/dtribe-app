import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { Typography } from './Typography';
import { ResponsiveIcon } from './ResponsiveIcon';
import { getFontFamily } from '@/utils';

interface HeaderProps {
  title: string;
  subtitle?: string;
  centerAlign?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap | string;
  rightIcon?: keyof typeof Ionicons.glyphMap | string;
  onLeftPress?: () => void;
  onRightPress?: () => void;
  leftIconColor?: string;
  rightIconColor?: string;
  iconSize?: number;
  titleColor?: string;
  subtitleColor?: string;
  leftIconType?: 'icon' | 'image' | 'auto';
  rightIconType?: 'icon' | 'image' | 'auto';
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  centerAlign = false,
  leftIcon,
  rightIcon,
  onLeftPress,
  onRightPress,
  leftIconColor,
  rightIconColor,
  iconSize = 24,
  titleColor,
  subtitleColor,
  leftIconType = 'auto',
  rightIconType = 'auto',
}) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      justifyContent: centerAlign ? 'center' : 'flex-start',
    },
    contentContainer: {
      flex: 1,
      alignItems: centerAlign ? 'center' : 'flex-start',
      marginHorizontal: (leftIcon || rightIcon) ? theme.spacing.md : 0,
    },
    title: {
      textAlign: centerAlign ? 'center' : 'left',
      fontFamily: getFontFamily('primary', 'medium'), 
      fontSize: theme.typography.fontSizes.xl,
    },
    subtitle: {
      textAlign: centerAlign ? 'center' : 'left',
      fontFamily: getFontFamily('primary', 'regular'), 
      fontSize: theme.typography.fontSizes.sm,
    },
    iconButton: {
      padding: theme.spacing.xs,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconPlaceholder: {
      width: iconSize + (theme.spacing.xs * 2),
      height: iconSize + (theme.spacing.xs * 2),
    },
  });

  return (
    <View style={styles.container}>
      {/* Left Icon */}
      {leftIcon ? (
        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={onLeftPress}
          disabled={!onLeftPress}
        >
          <ResponsiveIcon 
            name={leftIcon}
            type={leftIcon === 'menu' ? 'image' : leftIconType}
            size={iconSize}
            color={leftIconColor || theme.colors.text}
            tintColor={leftIconColor || theme.colors.text}
          />
        </TouchableOpacity>
      ) : (
        <View style={styles.iconPlaceholder} />
      )}

      {/* Content Container */}
      <View style={styles.contentContainer}>
        <Typography 
          variant="h1" 
          style={styles.title}
          color={titleColor || theme.colors.text}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography 
            variant="bodyLarge" 
            color={subtitleColor || theme.colors.textSecondary}
            style={styles.subtitle}
          >
            {subtitle}
          </Typography>
        )}
      </View>

      {/* Right Icon */}
      {rightIcon ? (
        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={onRightPress}
          disabled={!onRightPress}
        >
          <ResponsiveIcon 
            name={rightIcon}
            type={rightIcon === 'menu' ? 'image' : rightIconType}
            size={iconSize}
            color={rightIconColor || theme.colors.text}
            tintColor={rightIconColor || theme.colors.text}
          />
        </TouchableOpacity>
      ) : (
        <View style={styles.iconPlaceholder} />
      )}
    </View>
  );
};
