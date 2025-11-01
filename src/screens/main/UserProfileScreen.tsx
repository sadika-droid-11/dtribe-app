import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  ImageBackground,
  ViewStyle,
  TextStyle,
  ImageStyle,
  Share,
  Alert,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainTabParamList, MainStackParamList } from '@/types';
import { ScreenHeader, UserAvatar, Typography, Header, ResponsiveIcon } from '@/components';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { useSafeArea, getSafeAreaContainerStyles, getFontFamily } from '@/utils';

type ProfileScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Profile'>,
  StackNavigationProp<MainStackParamList>
>;
type ProfileTabType = 'posts' | 'media' | 'about';

interface ProfileScreenProps {
  navigation: ProfileScreenNavigationProp;
}

interface PostItemProps {
  name: string;
  location: string;
  time: string;
  category?: string;
  content?: React.ReactNode;
}

const PostItem: React.FC<PostItemProps> = ({ name, location, time, category, content }) => {
  const { theme } = useTheme();
  const avatar = "https://randomuser.me/api/portraits/men/42.jpg";
  const timeAgo = time;
  
  const styles = StyleSheet.create({
    postCard: {
      borderRadius: 12,
      marginBottom: 16,
      overflow: 'hidden',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      backgroundColor: theme.colors.card,
    },
    postHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 12,
    },
    postUserInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    postUserDetails: {
      marginLeft: 12,
    },
    postUserName: {
      fontFamily: getFontFamily('primary', 'medium'),
    },
    postMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
    },
    moreButton: {
      width: 30,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
    },
    postImage: {
      width: '100%',
      height: 240,
    },
  });
  
  return (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.postUserInfo}>
          <UserAvatar
            size="small"
            imageUri={avatar}
          />
          <View style={styles.postUserDetails}>
            <Typography variant="bodyLarge" style={styles.postUserName}>{name}</Typography>
            <View style={styles.postMeta}>
              <Typography variant="bodySmall" color={theme.colors.textSecondary}>
                {category && `${category} • `}{location} • {timeAgo}
              </Typography>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <MaterialIcons name="more-vert" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      </View>
      
      <View>
        {content}
      </View>
    </View>
  );
};

export const UserProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();
  const [activeTab, setActiveTab] = useState<ProfileTabType>('posts');
  const [isMenuDropdownOpen, setIsMenuDropdownOpen] = useState(false);

  // Menu options for the ellipsis dropdown
  const menuOptions = [
    {
      id: 'points',
      label: t('drawer.points', 'Points'),
      icon: 'sparkles' as const,
      onPress: () => handlePoints(),
    },
    {
      id: 'bookmarks',
      label: t('profile.bookmarks', 'Bookmarks'),
      icon: 'bookmark-outline' as const,
      onPress: () => handleBookmarks(),
    },
    {
      id: 'share',
      label: t('profile.share', 'Share Profile'),
      icon: 'share-outline' as const,
      onPress: () => handleShare(),
    },
    {
      id: 'settings',
      label: t('profile.settings', 'Settings'),
      icon: 'settings-outline' as const,
      onPress: () => handleSettings(),
    },
  ];
  
  // Create local styles
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
    },
    scrollViewContent: {
      paddingBottom: 120, // Increased padding to ensure bottom content is visible
    },
    bannerContainer: {
      position: 'relative' as const,
      height: 130,
      marginBottom: 60,
      padding: theme.spacing.sm,
    },
    bannerImage: {
      width: '100%' as const,
      height: '100%' as const,
      borderRadius: 6,
    },
    profileImageContainer: {
      position: 'absolute' as const,
      bottom: -50,
      alignSelf: 'center' as const,
    },
    profileImage: {
      width: 100,
      height: 100,
      borderRadius: 50,
      borderWidth: 4,
      borderColor: 'white',
    },
    cameraIconContainer: {
      position: 'absolute' as const,
      bottom: 5,
      right: 5,
      width: 30,
      height: 30,
      borderRadius: 15,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      borderWidth: 2,
      borderColor: 'white',
    },
    profileInfoContainer: {
      alignItems: 'center' as const,
      paddingHorizontal: 16,
    },
    profileName: {
      marginTop: 8,
      fontFamily: getFontFamily('primary', 'bold'),
    },
    username: {
      fontFamily: getFontFamily('primary', 'regular'),
      marginBottom: 16,
    },
    followContainer: {
      flexDirection: 'row' as const,
      justifyContent: 'center' as const,
      marginBottom: 16,
      width: '100%' as const,
      maxWidth: 320,
    },
    followItem: {
      borderRadius: 30,
      paddingVertical: 8,
      paddingHorizontal: 16,
      alignItems: 'center' as const,
      marginHorizontal: 8,
      flexDirection: 'row' as const,
      minWidth: 120,
      justifyContent: 'center' as const,
    },
    followLabel: {
      fontFamily: getFontFamily('primary', 'medium'),
      marginRight: 8,
    },
    followCount: {
      fontFamily: getFontFamily('primary', 'bold'),
    },
    bioText: {
      fontFamily: getFontFamily('primary', 'regular'),
      lineHeight: 22,
      textAlign: 'center' as const,
      marginHorizontal: 16,
      marginBottom: 24,
    },
    statsContainer: {
      flexDirection: 'row' as const,
      width: '100%' as const,
      justifyContent: 'space-around' as const,
      marginBottom: 24,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderBottomWidth: 1,
    },
    statItem: {
      alignItems: 'center' as const,
    },
    statLabel: {
      fontFamily: getFontFamily('primary', 'regular'),
    },
    statValue: {
      fontFamily: getFontFamily('primary', 'bold'),
    },
    divider: {
      width: 1,
      height: '80%' as const,
      alignSelf: 'center' as const,
    },
    tabsContainer: {
      flexDirection: 'row' as const,
      borderBottomWidth: 1,
      width: '100%' as const,
      marginBottom: 16,
    },
    tabItem: {
      flex: 1,
      alignItems: 'center' as const,
      paddingVertical: 12,
    },
    activeTabItem: {
      borderBottomWidth: 3,
    },
    tabContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    emptyStateText: {
      textAlign: 'center' as const,
      paddingVertical: 24,
      fontFamily: getFontFamily('primary', 'regular'),
    },
    postImage: {
      width: '100%' as const,
      height: 240,
    },
    menuDropdown: {
      position: 'absolute' as const,
      top: 60,
      right: 16,
      width: 180,
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...theme.shadows.medium,
      zIndex: 10,
    },
    menuOption: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      padding: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    menuOptionIcon: {
      marginRight: theme.spacing.sm,
    },
    lastMenuOption: {
      borderBottomWidth: 0,
    },
  });

  const handleTabChange = (tab: ProfileTabType) => {
    setActiveTab(tab);
  };

  // Menu handlers
  const handleMenuPress = () => {
    setIsMenuDropdownOpen(!isMenuDropdownOpen);
  };

  const handleMenuOptionSelect = (option: typeof menuOptions[0]) => {
    option.onPress();
    setIsMenuDropdownOpen(false);
  };

  const handlePoints = () => {
    // Navigate to points screen
    setIsMenuDropdownOpen(false); // Close dropdown before navigating
    // Use getParent to access the drawer navigation
    const parentNav = navigation.getParent();
    if (parentNav) {
      parentNav.navigate('Points' as any);
    }
  };

  const handleBookmarks = () => {
    // Navigate to bookmarks screen or show bookmarks
    setIsMenuDropdownOpen(false); // Close dropdown before navigating
    console.log('Navigate to bookmarks');
    // TODO: Implement bookmarks navigation when screen is available
    // navigation.navigate('Bookmarks');
  };

  const handleShare = async () => {
    try {
      // Close dropdown before starting share action
      setIsMenuDropdownOpen(false);
      
      // Prepare share options
      const baseShareOptions = {
        title: t('profile.shareApp.title'),
        message: t('profile.shareApp.message'),
      };

      // Add platform-specific options
      const shareOptions = Platform.select({
        ios: {
          ...baseShareOptions,
          url: 'https://apps.apple.com/app/dtribe', // Replace with actual App Store URL
        },
        android: {
          ...baseShareOptions,
          message: `${t('profile.shareApp.message')}\n\nhttps://play.google.com/store/apps/details?id=com.dtribe.app`, // Replace with actual Play Store URL
        },
        default: {
          ...baseShareOptions,
          url: 'https://dtribe.app',
        },
      });

      const result = await Share.share(shareOptions);
      
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log('Shared via:', result.activityType);
        } else {
          console.log('App shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('Share dismissed');
      }
    } catch (error) {
      console.error('Error sharing app:', error);
      Alert.alert(
        t('profile.shareApp.error'),
        t('profile.shareApp.errorMessage')
      );
    }
  };

  const handleSettings = () => {
    // Navigate to settings screen
    setIsMenuDropdownOpen(false); // Close dropdown before navigating
    navigation.navigate('Settings');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'posts':
        return (
          <View style={styles.tabContent}>
            <PostItem 
              name="Raj Kiran"
              location="Madhapur"
              time="2w"
              category="Education"
              content={
                <Image 
                  source={{ uri: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3" }}
                  style={styles.postImage} 
                  resizeMode="cover" 
                />
              }
            />
          </View>
        );
      case 'media':
        return (
          <View style={styles.tabContent}>
            <Typography 
              variant="bodyLarge" 
              color={theme.colors.textSecondary}
              style={styles.emptyStateText}
            >
              No media available
            </Typography>
          </View>
        );
      case 'about':
        return (
          <View style={styles.tabContent}>
            <Typography 
              variant="bodyLarge" 
              color={theme.colors.textSecondary}
              style={styles.emptyStateText}
            >
              About content coming soon
            </Typography>
          </View>
        );
      default:
        return null;
    }
  };

  // Menu and settings handlers
  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]}>
      {/* Header */}
      <Header
        title="Profile"
        subtitle="User profile and activity"
        centerAlign
        leftIconType='icon'
        rightIconType='icon'
        leftIcon="menu"
        onLeftPress={openDrawer}
        rightIcon="ellipsis-vertical"
        onRightPress={handleMenuPress}
      />

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
        onTouchStart={() => {
          if (isMenuDropdownOpen) {
            setIsMenuDropdownOpen(false);
          }
        }}
      >
        {/* Banner and Profile Image */}
        <View style={styles.bannerContainer}>
          <Image 
            source={{ uri: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3" }}
            style={styles.bannerImage}
          />
          <View style={styles.profileImageContainer}>
            <Image 
              source={{ uri: "https://randomuser.me/api/portraits/women/33.jpg" }}
              style={styles.profileImage}
            />
            <View style={[styles.cameraIconContainer, { backgroundColor: theme.colors.primary }]}>
              <Feather name="camera" size={16} color={theme.colors.background} />
            </View>
          </View>
        </View>

        {/* Profile Info */}
        <View style={styles.profileInfoContainer}>
          <Typography variant="h2" style={styles.profileName}>Teja Sadapu</Typography>
          <Typography variant="bodyMedium" color={theme.colors.textSecondary} style={styles.username}>@tejasadapu</Typography>

          {/* Followers/Following */}
          <View style={styles.followContainer}>
            <View style={[styles.followItem, { backgroundColor: theme.colors.secondary }]}>
              <Typography variant="bodyMedium" style={styles.followLabel}>Followers</Typography>
              <Typography variant="bodyLarge" style={styles.followCount}>24</Typography>
            </View>
            <View style={[styles.followItem, { backgroundColor: theme.colors.secondary }]}>
              <Typography variant="bodyMedium" style={styles.followLabel}>Following</Typography>
              <Typography variant="bodyLarge" style={styles.followCount}>83</Typography>
            </View>
          </View>

          {/* Bio */}
          <Typography 
            variant="bodyMedium" 
            color={theme.colors.textSecondary}
            style={styles.bioText}
          >
            Lorem ipsum is simply dummy text of the printing and type setting industry. Lorem Ipsum has been industry's standard dummy text ever since the 1500s, the printing and type setting industry.
          </Typography>

          {/* Stats */}
          <View style={[styles.statsContainer, { borderTopColor: theme.colors.border, borderBottomColor: theme.colors.border }]}>
            <View style={styles.statItem}>
              <Typography variant="bodyMedium" color={theme.colors.textSecondary} style={styles.statLabel}>Listing</Typography>
              <Typography variant="h3" style={styles.statValue}>12</Typography>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.statItem}>
              <Typography variant="bodyMedium" color={theme.colors.textSecondary} style={styles.statLabel}>Groups</Typography>
              <Typography variant="h3" style={styles.statValue}>25</Typography>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.statItem}>
              <Typography variant="bodyMedium" color={theme.colors.textSecondary} style={styles.statLabel}>Events</Typography>
              <Typography variant="h3" style={styles.statValue}>43</Typography>
            </View>
          </View>

          {/* Tabs */}
          <View style={[styles.tabsContainer, { borderBottomColor: theme.colors.border }]}>
            <TouchableOpacity 
              style={[
                styles.tabItem, 
                activeTab === 'posts' && { ...styles.activeTabItem, borderBottomColor: theme.colors.primary }
              ]}
              onPress={() => handleTabChange('posts')}
            >
              <Typography 
                variant="bodyMedium"
                color={activeTab === 'posts' ? theme.colors.primary : theme.colors.textSecondary}
              >
                Posts
              </Typography>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.tabItem, 
                activeTab === 'media' && { ...styles.activeTabItem, borderBottomColor: theme.colors.primary }
              ]}
              onPress={() => handleTabChange('media')}
            >
              <Typography 
                variant="bodyMedium"
                color={activeTab === 'media' ? theme.colors.primary : theme.colors.textSecondary}
              >
                Media
              </Typography>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.tabItem, 
                activeTab === 'about' && { ...styles.activeTabItem, borderBottomColor: theme.colors.primary }
              ]}
              onPress={() => handleTabChange('about')}
            >
              <Typography 
                variant="bodyMedium"
                color={activeTab === 'about' ? theme.colors.primary : theme.colors.textSecondary}
              >
                About
              </Typography>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Tab Content */}
        {renderTabContent()}
      </ScrollView>

      {/* Menu Dropdown - positioned absolutely like MyBusinessScreen */}
      {isMenuDropdownOpen && (
        <View style={styles.menuDropdown}>
          {menuOptions.map((option, index) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.menuOption,
                index === menuOptions.length - 1 && styles.lastMenuOption,
              ]}
              onPress={() => handleMenuOptionSelect(option)}
            >
              <Ionicons 
                name={option.icon} 
                size={20} 
                color={theme.colors.textSecondary} 
                style={styles.menuOptionIcon}
              />
              <Typography variant="bodyMedium">
                {option.label}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
};
