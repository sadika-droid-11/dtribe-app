import React from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  TouchableOpacityProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { Typography } from './Typography';

export interface MenuListItemProps extends TouchableOpacityProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  showArrow?: boolean;
  iconColor?: string;
  rightElement?: React.ReactNode;
  variant?: 'default' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
}

export const MenuListItem: React.FC<MenuListItemProps> = ({
  icon,
  title,
  description,
  showArrow = true,
  iconColor,
  rightElement,
  variant = 'default',
  size = 'medium',
  style,
  ...props
}) => {
  const { theme } = useTheme();

  const getVariantColors = () => {
    switch (variant) {
      case 'danger':
        return {
          iconColor: iconColor || theme.colors.error,
          titleColor: theme.colors.error,
          arrowColor: theme.colors.error,
        };
      case 'success':
        return {
          iconColor: iconColor || theme.colors.success,
          titleColor: theme.colors.text,
          arrowColor: theme.colors.success,
        };
      default:
        return {
          iconColor: iconColor || theme.colors.primary,
          titleColor: theme.colors.text,
          arrowColor: theme.colors.textSecondary,
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          containerPadding: { paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.md },
          iconSize: 20,
          titleVariant: 'labelMedium' as const,
          descriptionVariant: 'caption' as const,
        };
      case 'large':
        return {
          containerPadding: { paddingVertical: theme.spacing.lg, paddingHorizontal: theme.spacing.xl },
          iconSize: 28,
          titleVariant: 'labelLarge' as const,
          descriptionVariant: 'bodyMedium' as const,
        };
      default:
        return {
          containerPadding: { paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.lg },
          iconSize: 24,
          titleVariant: 'labelLarge' as const,
          descriptionVariant: 'bodySmall' as const,
        };
    }
  };

  const colors = getVariantColors();
  const sizeStyles = getSizeStyles();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
      marginBottom: theme.spacing.sm,
      ...sizeStyles.containerPadding,
    },
    iconContainer: {
      marginRight: theme.spacing.md,
    },
    content: {
      flex: 1,
    },
    title: {
      marginBottom: description ? theme.spacing.xs : 0,
    },
    rightContainer: {
      marginLeft: theme.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
    },
    arrow: {
      marginLeft: theme.spacing.xs,
    },
  });

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={description}
      {...props}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={sizeStyles.iconSize}
          color={colors.iconColor}
        />
      </View>
      
      <View style={styles.content}>
        <Typography 
          variant={sizeStyles.titleVariant}
          color={colors.titleColor}
          style={styles.title}
        >
          {title}
        </Typography>
        {description && (
          <Typography 
            variant={sizeStyles.descriptionVariant}
            color={theme.colors.textSecondary}
            numberOfLines={2}
          >
            {description}
          </Typography>
        )}
      </View>
      
      <View style={styles.rightContainer}>
        {rightElement}
        {showArrow && !rightElement && (
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.arrowColor}
            style={styles.arrow}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};
