import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { MainTabParamList, MainStackParamList } from '@/types';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MenuListItem, UserAvatar, BottomSheet, ResponsiveIcon, Button, ScreenHeader } from '@/components';
import { getSafeAreaContainerStyles, useSafeArea } from '@/utils';


type ProfileScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Profile'>,
  StackNavigationProp<MainStackParamList>
>;

interface Props {
  navigation: ProfileScreenNavigationProp;
}

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme, isDark } = useTheme();
  const { state, signOut } = useAuth();
  const [showEditBottomSheet, setShowEditBottomSheet] = useState(false);
  const [showIconDemo, setShowIconDemo] = useState(false);
  const insets = useSafeArea();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    headerRightContent: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: theme.spacing.sm,
    },
    content: {
      flex: 1,
    },
    profileHeader: {
      alignItems: 'center',
      padding: theme.spacing.xl,
      backgroundColor: theme.colors.surface,
    },
    userName: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.sm,
    },
    userPhone: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.sm,
    },
    userEmail: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.textSecondary,
    },
    menuSection: {
      padding: theme.spacing.lg,
    },
    bottomSheetContent: {
      paddingVertical: theme.spacing.lg,
    },
    demoRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      flexWrap: 'wrap',
    },
    demoItem: {
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    demoLabel: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.sm,
      textAlign: 'center',
    },
  });

  const menuItems = [
    {
      id: '1',
      icon: 'person-outline',
      title: t('profile.editProfile'),
      description: 'Update your personal information',
      onPress: () => setShowEditBottomSheet(true),
    },
    {
      id: 'user-profile',
      icon: 'eye-outline',
      title: 'View Public Profile',
      description: 'See how others view your profile',
      //onPress: () => navigation.navigate('UserProfile', { userId: state.user?.id }),
    },
    {
      id: '2',
      icon: 'time-outline',
      title: t('profile.myActivity'),
      description: 'View your recent activity and history',
      onPress: () => {},
    },
    {
      id: '3',
      icon: 'settings-outline',
      title: t('profile.preferences'),
      description: 'Customize your app experience',
      onPress: () => {},
    },
    {
      id: '4',
      icon: 'sparkles-outline',
      title: t('profile.componentDemo'),
      description: t('profile.componentDemoDescription'),
      onPress: () => setShowIconDemo(true),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]}>     
     <ScreenHeader
        title={t('profile.title')}
        showMenuButton={true}
        navigation={navigation}
        showShadow={true}
        statusBarStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.primary}
        rightContent={
          <View style={styles.headerRightContent}>
            <ResponsiveIcon name="notifications" size={20} color={theme.colors.background} />
          </View>
        }
      />

      <ScrollView style={styles.content}>
        <View style={styles.profileHeader}>
          <UserAvatar
            name={state.user?.name}
            imageUri={state.user?.avatar}
            size="xlarge"
            showEditIcon={true}
            onEditPress={() => setShowEditBottomSheet(true)}
          />
          
          <Text style={styles.userName}>
            {state.user?.name || 'User Name'}
          </Text>
          
          <Text style={styles.userPhone}>
            {state.user?.phoneNumber}
          </Text>
          
          {state.user?.email && (
            <Text style={styles.userEmail}>
              {state.user.email}
            </Text>
          )}
        </View>

        <View style={styles.menuSection}>
          {menuItems.map((item) => (
            <MenuListItem
              key={item.id}
              icon={item.icon as any}
              title={item.title}
              description={item.description}
              onPress={item.onPress}
              size="medium"
            />
          ))}
        </View>
      </ScrollView>

      {/* Edit Profile Bottom Sheet */}
      <BottomSheet
        isVisible={showEditBottomSheet}
        onClose={() => setShowEditBottomSheet(false)}
        title={t('profile.editProfile')}
        height={400}
        enableSwipeDown={true}
      >
        <View style={styles.bottomSheetContent}>
          <MenuListItem
            icon="camera"
            title={t('profile.changeProfilePicture')}
            description={t('profile.changeProfilePictureDesc')}
            onPress={() => {
              Alert.alert(t('profile.changeProfilePicture'), t('profile.cameraFunctionality') || 'Camera functionality would be implemented here');
              setShowEditBottomSheet(false);
            }}
          />
          
          <MenuListItem
            icon="create-outline"
            title={t('profile.editPersonalInfo')}
            description={t('profile.editPersonalInfoDesc')}
            onPress={() => {
              Alert.alert(t('profile.editPersonalInfo'), t('profile.editInfoDescription') || 'Edit information screen would open here');
              setShowEditBottomSheet(false);
            }}
          />
          
          <MenuListItem
            icon="lock-closed-outline"
            title={t('profile.privacySettings')}
            description={t('profile.privacySettingsDesc')}
            onPress={() => {
              Alert.alert(t('profile.privacySettings'), t('profile.privacyDescription') || 'Privacy settings would open here');
              setShowEditBottomSheet(false);
            }}
          />
        </View>
      </BottomSheet>

      {/* Responsive Icon Demo Bottom Sheet */}
      <BottomSheet
        isVisible={showIconDemo}
        onClose={() => setShowIconDemo(false)}
        title={t('profile.responsiveIconsDemo')}
        height={500}
        enableSwipeDown={true}
      >
        <ScrollView style={styles.bottomSheetContent}>
          <Text style={[styles.demoLabel, { fontSize: theme.typography.fontSizes.md, marginBottom: theme.spacing.lg }]}>
            {t('profile.responsiveIconsDemoDesc')}
          </Text>
          
          <View style={styles.demoRow}>
            <View style={styles.demoItem}>
              <ResponsiveIcon name="home" size="sm" backgroundColor={theme.colors.primary} />
              <Text style={styles.demoLabel}>Home (Small)</Text>
            </View>
            <View style={styles.demoItem}>
              <ResponsiveIcon name="user" size="md" color={theme.colors.secondary} />
              <Text style={styles.demoLabel}>User (Medium)</Text>
            </View>
            <View style={styles.demoItem}>
              <ResponsiveIcon name="settings" size="lg" backgroundColor={theme.colors.success} />
              <Text style={styles.demoLabel}>Settings (Large)</Text>
            </View>
          </View>
          
          <View style={styles.demoRow}>
            <View style={styles.demoItem}>
              <ResponsiveIcon name="star" size="xl" color={theme.colors.warning} />
              <Text style={styles.demoLabel}>Star (XL)</Text>
            </View>
            <View style={styles.demoItem}>
              <ResponsiveIcon name="heart" size="xxl" color={theme.colors.error} />
              <Text style={styles.demoLabel}>Heart (XXL)</Text>
            </View>
          </View>
          
          <View style={styles.demoRow}>
            <View style={styles.demoItem}>
              <ResponsiveIcon name="notification" size={32} backgroundColor={theme.colors.primary} borderRadius={8} />
              <Text style={styles.demoLabel}>Custom Size</Text>
            </View>
            <View style={styles.demoItem}>
              <ResponsiveIcon name="location" size="lg" backgroundColor={theme.colors.surface} color={theme.colors.primary} borderRadius={0} />
              <Text style={styles.demoLabel}>Square Style</Text>
            </View>
          </View>
          
          <Button
            title={t('profile.closeDemo')}
            onPress={() => setShowIconDemo(false)}
            variant="primary"
            fullWidth
            style={{ marginTop: theme.spacing.lg }}
          />
        </ScrollView>
      </BottomSheet>
    </SafeAreaView>
  );
};
