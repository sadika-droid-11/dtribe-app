import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export interface UserAvatarProps extends TouchableOpacityProps {
  name?: string;
  imageUri?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  showBadge?: boolean;
  badgeColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderWidth?: number;
  borderColor?: string;
  showEditIcon?: boolean;
  onEditPress?: () => void;
  variant?: 'circle' | 'rounded' | 'square';
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  imageUri,
  size = 'medium',
  showBadge = false,
  badgeColor,
  backgroundColor,
  textColor,
  borderWidth = 0,
  borderColor,
  showEditIcon = false,
  onEditPress,
  variant = 'circle',
  style,
  ...props
}) => {
  const { theme } = useTheme();

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          containerSize: 40,
          fontSize: theme.typography.fontSizes.sm,
          badgeSize: 12,
          editIconSize: 16,
          editIconContainer: 20,
        };
      case 'large':
        return {
          containerSize: 80,
          fontSize: theme.typography.fontSizes.lg,
          badgeSize: 20,
          editIconSize: 20,
          editIconContainer: 28,
        };
      case 'xlarge':
        return {
          containerSize: 120,
          fontSize: theme.typography.fontSizes.xl,
          badgeSize: 24,
          editIconSize: 24,
          editIconContainer: 32,
        };
      default: // medium
        return {
          containerSize: 60,
          fontSize: theme.typography.fontSizes.md,
          badgeSize: 16,
          editIconSize: 18,
          editIconContainer: 24,
        };
    }
  };

  const getBorderRadius = () => {
    const sizeStyles = getSizeStyles();
    switch (variant) {
      case 'square':
        return 0;
      case 'rounded':
        return theme.borderRadius.md;
      default: // circle
        return sizeStyles.containerSize / 2;
    }
  };

  const getInitials = (fullName?: string): string => {
    if (!fullName) return 'U';
    return fullName
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
  };

  const sizeStyles = getSizeStyles();
  const borderRadius = getBorderRadius();

  const styles = StyleSheet.create({
    container: {
      position: 'relative',
    },
    avatar: {
      width: sizeStyles.containerSize,
      height: sizeStyles.containerSize,
      borderRadius,
      backgroundColor: backgroundColor || theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth,
      borderColor: borderColor || theme.colors.border,
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: '100%',
      borderRadius,
    },
    initials: {
      fontSize: sizeStyles.fontSize,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: textColor || '#FFFFFF',
      textAlign: 'center',
    },
    badge: {
      position: 'absolute',
      top: -2,
      right: -2,
      width: sizeStyles.badgeSize,
      height: sizeStyles.badgeSize,
      borderRadius: sizeStyles.badgeSize / 2,
      backgroundColor: badgeColor || theme.colors.success,
      borderWidth: 2,
      borderColor: theme.colors.background,
    },
    editIconContainer: {
      position: 'absolute',
      bottom: -4,
      right: -4,
      width: sizeStyles.editIconContainer,
      height: sizeStyles.editIconContainer,
      borderRadius: sizeStyles.editIconContainer / 2,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.colors.background,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
  });

  const AvatarContent = () => (
    <View style={[styles.avatar, style]}>
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          accessibilityLabel={`${name || 'User'} avatar`}
        />
      ) : (
        <Text style={styles.initials} accessibilityLabel={`${name || 'User'} initials`}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {props.onPress ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${name || 'User'} profile`}
          {...props}
        >
          <AvatarContent />
        </TouchableOpacity>
      ) : (
        <AvatarContent />
      )}
      
      {showBadge && <View style={styles.badge} />}
      
      {showEditIcon && (
        <TouchableOpacity
          style={styles.editIconContainer}
          onPress={onEditPress}
          accessibilityRole="button"
          accessibilityLabel="Edit profile picture"
          activeOpacity={0.8}
        >
          <Ionicons
            name="camera"
            size={sizeStyles.editIconSize}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      )}
    </View>
  );
};
