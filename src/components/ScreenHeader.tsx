import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerActions } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeProvider';
import { ResponsiveIcon } from './ResponsiveIcon';
import { Ionicons } from '@expo/vector-icons';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  showMenuButton?: boolean;
  showSearchButton?: boolean;
  showSettingsButton?: boolean;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  backgroundColor?: string;
  textColor?: string;
  onBackPress?: () => void;
  onMenuPress?: () => void;
  onSearchPress?: () => void;
  onSettingsPress?: () => void;
  statusBarStyle?: 'default' | 'light-content' | 'dark-content';
  navigation?: any; // Navigation prop for automatic drawer handling
  showShadow?: boolean; // Whether to show shadow at the bottom
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  showBackButton = false,
  showMenuButton = false,
  showSearchButton = false,
  showSettingsButton = false,
  leftContent,
  rightContent,
  backgroundColor,
  textColor,
  onBackPress,
  onMenuPress,
  onSearchPress,
  onSettingsPress,
  statusBarStyle = 'light-content',
  navigation,
  showShadow = true,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const handleMenuPress = () => {
    if (onMenuPress) {
      onMenuPress();
    } else if (navigation) {
      navigation.dispatch(DrawerActions.openDrawer());
    }
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: backgroundColor || theme.colors.primary,
      paddingTop: insets.top,
      ...(showShadow && {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
        zIndex: 1,
      }),
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      minHeight: 56,
      position: 'relative',
    },
    leftSection: {
      position: 'absolute',
      left: theme.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      zIndex: 2,
    },
    centerSection: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rightSection: {
      position: 'absolute',
      right: theme.spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      zIndex: 2,
    },
    titleContainer: {
      alignItems: 'center',
    },
    title: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: textColor || theme.colors.background,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: theme.typography.fontSizes.sm,
      color: textColor || theme.colors.background,
      opacity: 0.8,
      textAlign: 'center',
      marginTop: theme.spacing.xs,
    },
    iconButton: {
      padding: theme.spacing.xs,
      marginRight: theme.spacing.md,
      justifyContent: 'center',
      alignItems: 'center',
      height: 40,
      width: 40,
    },
    backButton: {
      marginRight: theme.spacing.sm,
    },
  });

  return (
    <>
      <StatusBar
        barStyle={statusBarStyle}
        backgroundColor={backgroundColor || theme.colors.primary}
      />
      <View style={styles.container}>
        <View style={styles.header}>
          {/* Left Section */}
          <View style={styles.leftSection}>
            {showMenuButton && (
              <TouchableOpacity style={styles.iconButton} onPress={handleMenuPress}>
                <ResponsiveIcon 
                  name="menu"
                  type="image"
                  size={24}
                  tintColor={theme.colors.background}
                  accessibilityLabel="Open menu"
                />
              </TouchableOpacity>                          
            )}
            {leftContent}
            {showBackButton && (
              <TouchableOpacity
                style={[styles.iconButton, styles.backButton]}
                onPress={onBackPress}
                activeOpacity={0.7}
              >
                <ResponsiveIcon
                  name="back"
                  size={24}
                  color={textColor || theme.colors.background}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Center Section */}
          <View style={styles.centerSection}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
          </View>

          {/* Right Section */}
          <View style={styles.rightSection}>
            {rightContent}
            {showSearchButton && (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={onSearchPress}
                activeOpacity={0.7}
              >
                <ResponsiveIcon
                  name="search"
                  size={24}
                  color={textColor || theme.colors.background}
                />
              </TouchableOpacity>
            )}
            {showSettingsButton && (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={onSettingsPress}
                activeOpacity={0.7}
              >
                <ResponsiveIcon
                  name="settings"
                  size={24}
                  color={textColor || theme.colors.background}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </>
  );
};
