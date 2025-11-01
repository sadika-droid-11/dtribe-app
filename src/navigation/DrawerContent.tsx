import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import Constants from 'expo-constants';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import { MenuListItem, ResponsiveIcon, ConfirmationDialog } from '@/components';
import { useLayout, useCurrentLocationAddress } from '@/hooks';

export const DrawerContent: React.FC<any> = (props) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { state, signOut } = useAuth();
  const insets = useSafeArea();
  const layout = useLayout();
  
  // State for logout confirmation dialog
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);
  
  // Location hook for getting current address
  const { 
    address, 
    loading: locationLoading, 
    error: locationError, 
    getCurrentLocation 
  } = useCurrentLocationAddress();

  // Get current location on component mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      borderTopRightRadius: theme.borderRadius.xl,
      borderBottomRightRadius: theme.borderRadius.xl,
      overflow: 'hidden',
      ...theme.shadows.medium,
    },
    header: {
      backgroundColor: theme.colors.background,
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    topSection: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.md,
    },
    logoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    logo: {
      width: 60,
      height: 30,
      resizeMode: 'contain',
    },
    pointsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.lg,
    },
    locationContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.sm,
    },
    locationLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    locationText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      marginLeft: theme.spacing.sm,
      flex: 1,
    },
    locationLoading: {
      marginLeft: theme.spacing.sm,
    },
    changeText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.primary,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginTop: theme.spacing.lg,
      marginHorizontal: theme.spacing.lg,
    },
    content: {
      flex: 1,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      height: 46,
      borderRadius: theme.borderRadius.md,
    },
    menuItemActive: {
      backgroundColor: theme.colors.primary + '20',
    },
    menuItemIcon: {
      marginRight: theme.spacing.md,
    },
    menuItemText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
    menuItemActiveText: {
      color: theme.colors.primary,
    },
    menuItemArrow: {
      marginLeft: 'auto',
    },
    separator: {
      height: 1,
      backgroundColor: theme.colors.border,
      marginVertical: theme.spacing.sm,
      marginHorizontal: theme.spacing.lg,
    },
    footer: {
      padding: theme.spacing.lg,
      alignItems: 'center',
    },
    versionText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.primary,
      fontWeight: theme.typography.fontWeights.medium as any,
    }
  });

  const menuItems = [
    {
      id: '1',
      label: t('drawer.myDiscovery'),
      icon: 'compass-outline',
      onPress: () => {
        props.navigation.navigate('MyDiscovery');
        props.navigation.closeDrawer();
      },
    },
    {
      id: '2',
      label: t('drawer.myBusiness'),
      icon: 'business-outline',
      onPress: () => {
        props.navigation.navigate('MyBusiness');
        props.navigation.closeDrawer();
      },
    },
    {
      id: '3',
      label: t('drawer.myListing'),
      icon: 'list-outline',
      onPress: () => {
        props.navigation.closeDrawer();
      },
    },
    {
      id: '4',
      label: t('drawer.myGroups'),
      icon: 'people-outline',
      onPress: () => {
        props.navigation.closeDrawer();
      },
    },
    {
      id: '5',
      label: t('drawer.myEvents'),
      icon: 'calendar-outline',
      onPress: () => {
        props.navigation.closeDrawer();
      },
    },
    {
      id: '6',
      label: t('drawer.peopleIFollow'),
      icon: 'person-add-outline',
      onPress: () => {
        props.navigation.closeDrawer();
      },
    },
  ];

  const supportItems: any[] = [
    // Removed support items as they're not in the design
  ];

  const handleLogout = () => {
    setShowLogoutConfirmation(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirmation(false);
    props.navigation.closeDrawer();
    signOut();
  };

  const cancelLogout = () => {
    setShowLogoutConfirmation(false);
  };

  const getAppVersion = () => {
    // Get version from expo constants
    const version = Constants.expoConfig?.version || 
                   Constants.manifest2?.extra?.expoClient?.version ||
                   '1.0.0';
    
    return `Version ${version}`;
  };

  const renderMenuItem = (item: any) => (
    <MenuListItem
      style={[styles.menuItem, props.state.index === item.id && styles.menuItemActive]}
      key={item.id}
      icon={item.icon}
      size='small'
      title={item.label}
      showArrow={true}
      onPress={item.onPress}
    />
  );

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]} edges={['top', 'left', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.topSection}>
          <View style={styles.logoContainer}>
            <Image
              source={require('@/assets/images/logo.png')}
              style={styles.logo}
            />
          </View>
          <TouchableOpacity 
            style={layout.iconItem}
            onPress={() => {
              props.navigation.navigate('Points');
              props.navigation.closeDrawer();
            }}
          >
            <ResponsiveIcon name="sparkles" size="sm" />
            <Text style={layout.iconLabel}>{t('drawer.points')}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.locationContainer} onPress={getCurrentLocation}>
          <View style={styles.locationLeft}>
            <ResponsiveIcon
              name="location"
              size={16}
              type='icon'
              color={theme.colors.text}
            />
            {locationLoading ? (
              <ActivityIndicator 
                size="small" 
                color={theme.colors.primary} 
                style={styles.locationLoading}
              />
            ) : (
              <Text style={styles.locationText} numberOfLines={1}>
                {address?.formattedAddress || 
                 (locationError ? t('drawer.locationError') : t('drawer.location'))}
              </Text>
            )}
          </View>
          <TouchableOpacity onPress={getCurrentLocation}>
            <Text style={styles.changeText}>
              {locationLoading ? t('drawer.updating') : t('drawer.change')}
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>{t('drawer.activityFeed')}</Text>

      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {menuItems.map(renderMenuItem)}

        <View style={styles.separator} />
        <MenuListItem
          icon={'log-out-outline'}
          variant='danger'
          iconColor={theme.colors.error}
          style={[styles.menuItem]}
          size='small'
          title={t('drawer.logout')}
          showArrow={true}
          onPress={handleLogout}
        />
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <Text style={styles.versionText}>{getAppVersion()}</Text>
      </View>

      <ConfirmationDialog
        visible={showLogoutConfirmation}
        title={t('settings.logoutConfirmTitle')}
        message={t('settings.logoutConfirmMessage')}
        confirmText={t('settings.logoutConfirmButton')}
        cancelText={t('settings.staySignedIn')}
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
      />
    </SafeAreaView>
  );
};
