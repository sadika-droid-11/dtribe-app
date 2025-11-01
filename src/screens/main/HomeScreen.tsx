import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  FlatList,
  Image,
  Text,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Typography, ResponsiveIcon, HorizontalSkeletonList } from '@/components';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { MainTabParamList } from '@/types';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { DrawerActions, CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';
import { useGlobalSectionList, useGlobalCityList, useUserPostedList, useRefreshGlobalQueries } from '@/hooks';
import { SectionItem, DiscoveryCategory, SocialCategory, DistanceType, CityItem } from '@/services';
import { colors } from '@/constants/color';
import { useNetworkErrorToast } from '@/utils/networkErrorToast';
import { useNetworkErrorNavigation } from '@/utils/networkErrorHandler';
import { API_BASE_URL } from '@/constants/config';
import { safeImageLoader, isValidImageSource } from '@/utils/imageLoader';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  StackNavigationProp<MainStackParamList>
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme, activeTab: globalActiveTab, setActiveTab: setGlobalActiveTab } = useTheme();
  const { state } = useAuth();
  const insets = useSafeAreaInsets();
  const [searchText, setSearchText] = useState('');
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [activeCityId, setActiveCityId] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);

  // Get refresh functions from the hook
  const { refreshAllGlobalQueries } = useRefreshGlobalQueries();

  // Location tabs
  const locationTabs = [
    { id: DistanceType.NEARBY, label: t('common.nearby'), icon: 'location' },
    { id: DistanceType.NATIONWIDE, label: t('common.nationwide'), icon: 'globe' },
    { id: DistanceType.CITYWIDE, label: t('common.citywide'), icon: 'business' },
  ];
  const [activeTab, setActiveTab] = useState<DistanceType>(DistanceType.NEARBY);

  // Fetch sections data from the API
  const { data: sections, isLoading: sectionsLoading, error: sectionsError } = useGlobalSectionList();

  // Fetch cities data from the API - only enabled when citywide tab is selected
  const { data: cities, isLoading: citiesLoading, error: citiesError } = useGlobalCityList({
    enabled: activeTab === DistanceType.CITYWIDE
  });

  // Initialize the active tab from the theme context
  useEffect(() => {
    if (globalActiveTab) {
      // Convert string to enum value
      switch (globalActiveTab) {
        case 'nearby':
          setActiveTab(DistanceType.NEARBY);
          break;
        case 'nationwide':
          setActiveTab(DistanceType.NATIONWIDE);
          break;
        case 'citywide':
          setActiveTab(DistanceType.CITYWIDE);
          break;
        default:
          setActiveTab(DistanceType.NEARBY);
      }
    }
  }, [globalActiveTab]);

  // Fetch user posted lists data based on the selected tab
  const {
    data: userPostedLists,
    isLoading: userPostedListsLoading,
    error: userPostedListsError
  } = useUserPostedList({
    distanceType: activeTab,
    sectionId: activeSectionId,
    cityId: activeTab === DistanceType.CITYWIDE ? activeCityId : undefined,
  });

  // Show toast for network error
  useEffect(() => {
    // Handle errors silently
  }, [sectionsError, citiesError, userPostedListsError]);

  // Use the common network error toast hook
  useNetworkErrorToast(sectionsError);
  useNetworkErrorToast(citiesError);
  useNetworkErrorToast(userPostedListsError);
  
  // Navigate to network error screen if there's a network error
  useNetworkErrorNavigation(sectionsError);
  useNetworkErrorNavigation(citiesError);
  useNetworkErrorNavigation(userPostedListsError);

  // Helper function to safely convert any value to a URI string
  const safeUriString = (value: any): string => {
    // Handle null/undefined case
    if (value === null || value === undefined) return '';
    
    // Convert non-string values to string
    const urlStr = typeof value === 'string' ? value : String(value);
    
    // Trim the string
    const trimmedUrl = urlStr.trim();
    
    // If empty after trimming, return empty string
    if (trimmedUrl === '') return '';
    
    // Force HTTPS if the URL starts with HTTP
    if (trimmedUrl.toLowerCase().startsWith('http:')) {
      return trimmedUrl.replace(/^http:/i, 'https:');
    }
    
    // Ensure URL has a protocol
    if (!trimmedUrl.includes('://')) {
      return `https://${trimmedUrl}`;
    }
    
    return trimmedUrl;
  };

  // Helper function to check if we should show default icon
  const shouldShowDefaultIcon = (imageURL: string | undefined | null) => {
    return !isValidImageSource(imageURL) || 
           (typeof imageURL === 'string' && imageURL.trim() === `${API_BASE_URL}Storage/GetFile/`);
  };

  // Component for rendering user avatar with fallback icon
  const UserAvatar = ({ imageURL, size = 40, style }: { imageURL?: string | null, size?: number, style?: any }) => {
    const [hasError, setHasError] = useState(false);
    
    // Show default icon if URL is invalid or if loading failed
    if (shouldShowDefaultIcon(imageURL) || hasError) {
      return (
        <View style={[{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
        }, style]}>
          <ResponsiveIcon
            name="user"
            size={size * 0.6}
            color={theme.colors.background}
          />
        </View>
      );
    }

    return (
      <Image
        source={{ 
          uri: safeUriString(imageURL),
          cache: 'force-cache', // Use cache to improve performance
        }}
        onError={() => setHasError(true)}
        style={[{
          width: size,
          height: size,
          borderRadius: size / 2,
        }, style]}
      />
    );
  };

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const handleCreate = () => {
    // Navigate to the section selection screen
    navigation.navigate('SectionSelection');
  };

  // Handle refresh when pulling down
  const onRefresh = async () => {
    setRefreshing(true);

    try {
      // Reset active section ID to ensure we get all data without filters
      setActiveSectionId('');
      // Reset active city ID to ensure we get all data without city filter
      setActiveCityId('');
      // Reset to nearby tab
      setActiveTab(DistanceType.NEARBY);
      // Also update the global active tab
      setGlobalActiveTab(DistanceType.NEARBY);
      await refreshAllGlobalQueries();
    } catch (error) {
      // Handle error silently
    } finally {
      setRefreshing(false);
    }
  };


  // Render empty state (pattern from MyBusinessScreen)
  const renderEmptyState = () => {
    if (userPostedListsLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      );
    }

    if (userPostedListsError) {
      return (
        <View style={styles.emptyDataContainer}>
          <ResponsiveIcon
            name="alert-circle-outline"
            size={64}
            color={theme.colors.error}
            type="icon"
          />
          {/* <Typography variant="bodyLarge" style={styles.emptyDataTitle} color={theme.colors.error}>
            {t('common.errorLoading', 'Error loading data')}
          </Typography> */}
          <TouchableOpacity
            style={styles.retryButton}
            onPress={onRefresh}
          >
            <Typography variant="labelMedium" color={theme.colors.primary}>
              {t('common.retry')}
            </Typography>
          </TouchableOpacity>
        </View>
      );
    }

    if (!userPostedLists || (!userPostedLists.discoveryCategories && !userPostedLists.socialCategories)) {
      return (
        <View style={styles.emptyDataContainer}>
          <ResponsiveIcon name="information-circle-outline" size={64} color={theme.colors.textSecondary} type="icon" />
          <Typography variant="bodyLarge" style={styles.emptyDataTitle}>
            {t('home.noDataTitle', 'No Data Available')}
          </Typography>
          <Typography
            variant="bodyMedium"
            color={theme.colors.textSecondary}
            style={styles.emptyDataDescription}
          >
            {t('home.noDataMessage', 'No content found for your selection.')}
          </Typography>
        </View>
      );
    }

    return null;
  };

  const renderSectionCard = ({ item }: { item: SectionItem }) => {
    const isActive = activeSectionId === item.sectionID;

    return (
      <TouchableOpacity
        style={[
          styles.categoryCard,
          {
            borderColor: isActive ? theme.colors.primary : theme.colors.border,
            borderWidth: isActive ? 2 : 1,
          }
        ]}
        onPress={() => {
          // Update the active section ID when a section is selected
          setActiveSectionId(item.sectionID);
          // When a section is selected, navigate to the category selection screen
          navigation.navigate('CategorySelection', { sectionId: item.sectionID });
        }}
      >
        <Image
          source={{ 
            uri: safeUriString(item.thumbnailImageURL),
            cache: 'force-cache', // Use cache to improve performance
          }}
          onError={(e) => {
            console.warn('Section image load error:', e.nativeEvent.error);
          }}
          defaultSource={require('@/assets/images/placeholder.png')} // Fallback while loading
          style={styles.categoryImage}
        />
        <View style={styles.categoryOverlay}>
          <Typography variant="bodySmall" style={styles.sectionSubtitle}>
            {item.description}
          </Typography>
          <Typography variant="labelLarge" style={styles.sectionTitle}>
            {item.sectionName}
          </Typography>
          {isActive && (
            <View style={styles.selectedCheckmark}>
              <ResponsiveIcon
                name="checkmark-circle"
                size={28}
                type="icon"
                color={theme.colors.primary}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // City backgrounds mapping - using images from the screenshot
  const cityBackgrounds: { [key: string]: any } = {
    // Commented out actual city image imports until actual images are added
    // 'Mumbai': require('@/assets/images/cities/mumbai.jpg'),
    // 'Delhi': require('@/assets/images/cities/delhi.jpg'),
    // 'Hyderabad': require('@/assets/images/cities/hyderabad.jpg'),
    // 'Chennai': require('@/assets/images/cities/chennai.jpg'),
    // 'Bengaluru': require('@/assets/images/cities/bangalore.jpg'),
    // 'Kolkata': require('@/assets/images/cities/kolkata.jpg'),
    // 'Pune': require('@/assets/images/cities/pune.jpg'),
    // 'Ahmedabad': require('@/assets/images/cities/ahmedabad.jpg'),
    // 'Jaipur': require('@/assets/images/cities/jaipur.jpg'),
    // 'Surat': require('@/assets/images/cities/surat.jpg'),
  };

  const renderCityCard = ({ item }: { item: CityItem }) => {
    const isActive = activeCityId === item.cityId;
    // Temporarily use a placeholder image for all cities until actual images are added
    const backgroundImage = require('@/assets/images/default-city.jpg');

    return (
      <TouchableOpacity
        style={[
          styles.cityCard,
          {
            borderColor: isActive ? theme.colors.primary : theme.colors.border,
            borderWidth: isActive ? 2 : 1,
          }
        ]}
        onPress={() => setActiveCityId(isActive ? '' : item.cityId)}
      >
        <Image
          source={backgroundImage}
          style={styles.cityImage}
        />
        <View style={styles.cityOverlay}>
          <Typography variant="labelLarge" style={styles.cityName}>
            {item.cityName}
          </Typography>
          {isActive && (
            <View style={styles.selectedCheckmark}>
              <ResponsiveIcon
                name="checkmark-circle"
                size={28}
                type="icon"
                color={theme.colors.primary}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderDiscoveryCard = ({ item }: { item: DiscoveryCategory }) => (
    <View
      style={[
        styles.postCard,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          ...theme.shadows.small,
        },
      ]}
    >
      <View style={styles.postHeader}>
        <View style={styles.postUser}>
          <UserAvatar
            imageURL={item.userImageURL}
            size={40}
            style={styles.userAvatar}
          />
          <View style={styles.postInfo}>
            <Typography variant="labelLarge" style={styles.userName} numberOfLines={1}>
              {item.postedby || t('common.unknown')}
            </Typography>
            <View style={styles.postMeta}>
              <Typography
                variant="bodySmall"
                color={theme.colors.textSecondary}
                style={styles.postCategory}
                numberOfLines={1}
              >
                {t('home.postedIn')} {item.categoryName}
              </Typography>
            </View>
          </View>
        </View>
        <View style={styles.postTime}>
          <ResponsiveIcon name="time" size={14} color={theme.colors.textSecondary} />
          <Typography variant="bodySmall" color={theme.colors.textSecondary} style={styles.timeText}>
            {item.lastUpdated}
          </Typography>
        </View>
      </View>

      <Image
        source={
          shouldShowDefaultIcon(item.thumbnailImageURL)
            ? require('@/assets/images/placeholder.png')
            : { 
                uri: safeUriString(item.thumbnailImageURL),
                cache: 'force-cache', // Use cache to improve performance
              }
        }
        onError={(e) => {
          console.warn('Image load error:', e.nativeEvent.error);
          // The component will re-render with the placeholder since error occurred
        }}
        style={styles.postImage}
        defaultSource={require('@/assets/images/placeholder.png')} // Fallback while loading
      />


      <View style={styles.postContent}>
        <Typography variant="labelLarge" style={styles.postTitle} numberOfLines={1}>
          {item.title}
        </Typography>
        <Typography
          variant="bodySmall"
          color={theme.colors.textSecondary}
          style={styles.postDescription}
          numberOfLines={2}
        >
          {item.description || t('home.dummyText')}
        </Typography>

        <View style={styles.postFooter}>
          <View style={styles.ratingContainer}>
            <Typography variant="labelLarge" style={styles.ratingValue}>
              {item.rating}
            </Typography>
            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Text
                  key={star}
                  style={[styles.starIcon, { color: theme.colors.warning }]}
                >
                  {star <= Math.floor(item.rating)
                    ? '★'
                    : star - 0.5 <= item.rating
                      ? '★'
                      : '☆'}
                </Text>
              ))}
            </View>
            {item.distanceInKm !== null && (
              <>
                <Typography variant="bodyMedium" style={styles.dotSeparator}>
                  •
                </Typography>
                <View style={styles.distanceContainer}>
                  <ResponsiveIcon name="location" size={14} color={theme.colors.text} type='icon' />
                  <Typography variant="bodyMedium" style={styles.distanceText}>
                    {item.distanceInKm} km
                  </Typography>
                </View>
              </>
            )}
          </View>

          <View style={styles.postActions}>
            <TouchableOpacity style={styles.actionButton}>
              <ResponsiveIcon name="share" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <ResponsiveIcon
                name={item.isbookmark ? "bookmark" : "bookmark-outline"}
                size={20}
                type='icon'
                color={item.isbookmark ? theme.colors.primary : theme.colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSocialCard = ({ item }: { item: SocialCategory }) => (
    <View
      style={[
        styles.postCard,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          ...theme.shadows.small,
        },
      ]}
    >
      <View style={styles.postHeader}>
        <View style={styles.postUser}>
          <UserAvatar
            imageURL={item.userImageURL}
            size={40}
            style={styles.userAvatar}
          />
          <View style={styles.postInfo}>
            <Typography variant="labelLarge" style={styles.userName} numberOfLines={1}>
              {item.postedby || t('common.unknown')}
            </Typography>
            <View style={styles.postMeta}>
              <Typography
                variant="bodySmall"
                color={theme.colors.textSecondary}
                style={styles.postCategory}
                numberOfLines={1}
              >
                {t('home.postedIn')} {item.categoryName}
              </Typography>
            </View>
          </View>
        </View>
        <View style={styles.postTime}>
          <ResponsiveIcon name="time" size={14} color={theme.colors.textSecondary} />
          <Typography variant="bodySmall" color={theme.colors.textSecondary} style={styles.timeText}>
            {item.lastUpdated}
          </Typography>
        </View>
      </View>

      <Image
        source={
          shouldShowDefaultIcon(item.thumbnailImageURL)
            ? require('@/assets/images/placeholder.png')
            : { 
                uri: safeUriString(item.thumbnailImageURL),
                cache: 'force-cache', // Use cache to improve performance
              }
        }
        onError={(e) => {
          console.warn('Image load error:', e.nativeEvent.error);
          // The component will re-render with the placeholder since error occurred
        }}
        defaultSource={require('@/assets/images/placeholder.png')} // Fallback while loading
        resizeMode='cover'
        style={styles.postImage}
      />

      <View style={styles.postContent}>
        <Typography variant="labelLarge" style={styles.postTitle} numberOfLines={1}>
          {item.title}
        </Typography>
        <Typography
          variant="bodySmall"
          color={theme.colors.textSecondary}
          style={styles.postDescription}
          numberOfLines={2}
        >
          {item.description || t('home.dummyText')}
        </Typography>

        <View style={styles.postFooter}>
          <View style={styles.distanceContainer}>
            <ResponsiveIcon name="location" size={14} color={theme.colors.text} type='icon' />
            <Typography variant="bodyMedium" style={styles.distanceText} numberOfLines={1}>
              {t('common.posted')} {item.lastUpdated}
            </Typography>
          </View>

          <View style={styles.postActions}>
            <TouchableOpacity style={styles.actionButton}>
              <ResponsiveIcon name="share" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.primary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: theme.colors.primary,
      minHeight: 60,
    },
    menuButton: {
      padding: theme.spacing.xs,
      marginRight: theme.spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
      height: 40,
      width: 40,
    },
    searchContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.full,
      paddingHorizontal: theme.spacing.md,
      height: 40,
      marginRight: theme.spacing.sm,
    },
    searchIcon: {
      marginRight: theme.spacing.xs,
    },
    searchInput: {
      flex: 1,
      height: 40,
      color: theme.colors.text,
      fontSize: theme.typography.fontSizes.md,
    },
    micButton: {
      padding: theme.spacing.xs,
    },
    iconButton: {
      padding: theme.spacing.xs,
      marginLeft: theme.spacing.xs,
    },
    tabsContainer: {
      flexDirection: 'row',
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.sm,
    },
    tab: {
      flex: 1,
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.sm,
      position: 'relative',
    },
    tabContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeTab: {
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
      borderRadius: theme.borderRadius.sm,
    },
    tabIndicator: {
      position: 'absolute',
      bottom: 0,
      left: '0%',
      right: '0%',
      height: 3,
      backgroundColor: theme.colors.background,
      borderRadius: 1.5,
    },
    tabText: {
      marginLeft: theme.spacing.xs,
      color: theme.colors.background,
    },
    scrollContent: {
      paddingTop: theme.spacing.md,
    },
    contentContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    sectionContainer: {
      marginTop: theme.spacing.lg,
    },
    sectionHeading: {
      marginBottom: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
    },
    categoriesList: {
      paddingHorizontal: theme.spacing.xs,
    },
    horizontalListContainer: {
      paddingHorizontal: theme.spacing.md,
      paddingBottom: theme.spacing.md,
    },
    categoryCard: {
      width: 160,
      height: 180,
      borderRadius: theme.borderRadius.md,
      overflow: 'hidden',
      marginHorizontal: theme.spacing.xs,
      borderWidth: 1,
    },
    categoryImage: {
      width: '100%',
      height: '100%',
    },
    categoryOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      justifyContent: 'flex-end',
      padding: theme.spacing.md,
    },
    // City card styles
    cityCard: {
      width: 160,
      height: 180,
      borderRadius: theme.borderRadius.md,
      overflow: 'hidden',
      marginHorizontal: theme.spacing.xs,
      borderWidth: 1,
    },
    cityImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    cityOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      justifyContent: 'flex-end',
      padding: theme.spacing.md,
    },
    cityName: {
      color: colors.background,
      fontWeight: 'bold',
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
      padding: theme.spacing.md,
      justifyContent: 'flex-start',
    },
    selectedCheckmark: {
      position: 'absolute',
      top: theme.spacing.md,
      right: theme.spacing.md,
      backgroundColor: colors.background,
      borderRadius: 14,
      overflow: 'hidden',
    },
    sectionSubtitle: {
      color: colors.background,
      marginBottom: theme.spacing.xs,
      fontSize: theme.typography.fontSizes.sm,
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
    },
    sectionTitle: {
      color: colors.background,
      fontWeight: '600',
      fontSize: theme.typography.fontSizes.lg,
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      marginBottom: theme.spacing.md,
    },
    sectionHeadingText: {},
    sectionSubheading: {
      fontWeight: '400',
    },
    seeAllText: {
      color: theme.colors.primary,
    },
    postCard: {
      borderRadius: theme.borderRadius.md,
      marginRight: theme.spacing.md,
      marginBottom: theme.spacing.md,
      overflow: 'hidden',
      borderWidth: 1,
      width: 300, // Fixed width for horizontal scrolling
    },
    postHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.md,
    },
    postUser: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    userAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginRight: theme.spacing.md,
    },
    postInfo: {
      flex: 1,
    },
    userName: {},
    postMeta: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    postCategory: {},
    postTime: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: theme.spacing.xs,
    },
    timeText: {
      marginLeft: theme.spacing.xs,
    },
    moreButton: {
      padding: theme.spacing.xs,
    },
    postImage: {
      width: '100%',
      height: 200,
      resizeMode: 'cover',
      backgroundColor: theme.colors.surface,
    },
    postContent: {
      padding: theme.spacing.md,
    },
    postTitle: {
      marginBottom: theme.spacing.xs,
      fontWeight: '600',
    },
    postDescription: {
      marginBottom: theme.spacing.md,
    },
    postFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingValue: {
      marginRight: theme.spacing.xs,
    },
    starContainer: {
      flexDirection: 'row',
    },
    starIcon: {
      fontSize: theme.typography.fontSizes.md,
      marginRight: 1,
    },
    dotSeparator: {
      fontSize: theme.typography.fontSizes.md,
      marginHorizontal: theme.spacing.xs,
    },
    distanceContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    distanceText: {
      marginLeft: theme.spacing.xs,
    },
    postActions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    actionButton: {
      padding: theme.spacing.xs,
      marginLeft: theme.spacing.xs,
    },
    loadingContainer: {
      height: 180,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
    },
    errorContainer: {
      height: 180,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
    },
    retryButton: {
      marginTop: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.borderRadius.sm,
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    emptyDataContainer: {
      height: 250,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      marginHorizontal: theme.spacing.md,
      marginVertical: theme.spacing.md,
      ...theme.shadows.small,
    },
    emptyDataTitle: {
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      textAlign: 'center',
    },
    emptyDataDescription: {
      textAlign: 'center',
    },
    fab: {
      position: 'absolute',
      bottom: theme.spacing.xl + insets.bottom + 60, // Adding 60px for tab bar height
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
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 2,
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.primary}
      />

      <View style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.menuButton} onPress={openDrawer}>
            <ResponsiveIcon
              name="menu"
              type="image"
              size={24}
              tintColor={theme.colors.background}
              accessibilityLabel="Open menu"
            />
          </TouchableOpacity>

          <View style={styles.searchContainer}>
            <ResponsiveIcon
              name="search"
              size={14}
              type='icon'
              color={theme.colors.textSecondary}
              style={styles.searchIcon}
              accessibilityLabel="Search"
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search places, events..."
              placeholderTextColor={theme.colors.textSecondary}
              value={searchText}
              onChangeText={setSearchText}
            />
            <TouchableOpacity style={styles.micButton}>
              <ResponsiveIcon
                name="mic"
                size={18}
                color={theme.colors.textSecondary}
                accessibilityLabel="Voice search"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.iconButton}>
            <ResponsiveIcon
              name="bookmark-outline"
              size={24}
              type='icon'
              color={theme.colors.background}
              accessibilityLabel="Bookmarks"
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Settings')}
  accessibilityLabel={t('common.settings')}
  accessibilityRole="button">
            <ResponsiveIcon
              name="settings-outline"
              size={24}
              type='icon'
              color={theme.colors.background}
    accessibilityLabel={t('common.settings')}
            />
          </TouchableOpacity>
        </View>

        {/* Location Tabs */}
        <View style={styles.tabsContainer}>
          {locationTabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.activeTab]}
              onPress={() => {
                const selectedDistanceType = tab.id as DistanceType;

                setActiveTab(selectedDistanceType);
                // Update the theme context's active tab
                setGlobalActiveTab(tab.id);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === tab.id }}
            >
              <View style={styles.tabContent}>
                <ResponsiveIcon
                  name={tab.icon}
                  size={18}
                  type='icon'
                  color={theme.colors.background}
                  accessibilityLabel={tab.label}
                />
                <Typography variant="bodyMedium" style={styles.tabText}>
                  {tab.label}
                </Typography>
              </View>
              {activeTab === tab.id && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.contentContainer}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            style={styles.scrollContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
                title={t('common.refreshing')}
                titleColor={theme.colors.textSecondary}
              />
            }
          >
            {/* Sections or Cities */}
            <View style={styles.sectionContainer}>
              <Typography variant="h4" style={styles.sectionHeading}>
                {activeTab === DistanceType.CITYWIDE
                  ? t('home.pickCity')
                  : t('home.chooseSection')}
              </Typography>

              {activeTab === DistanceType.CITYWIDE ? (
                citiesLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                  </View>
                ) : citiesError ? (
                  <View style={styles.emptyDataContainer}>
                    <ResponsiveIcon
                      name="alert-circle-outline"
                      size={64}
                      color={theme.colors.error}
                      type="icon"
                    />
                    <Typography variant="bodyLarge" style={styles.emptyDataTitle} color={theme.colors.error}>
                      {t('common.errorLoading')}
                    </Typography>
                    <TouchableOpacity
                      style={styles.retryButton}
                      onPress={() => {
                        // Refetch user posted lists only
                        setRefreshing(true);
                        refreshAllGlobalQueries().finally(() => setRefreshing(false));
                      }}
                    >
                      <Typography variant="labelMedium" color={theme.colors.primary}>
                        {t('common.tryAgain')}
                      </Typography>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <FlatList
                    data={cities || []}
                    renderItem={renderCityCard}
                    keyExtractor={(item) => item.cityId}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesList}
                  />
                )
              ) : (
                // Regular sections
                sectionsLoading ? (
                  <HorizontalSkeletonList
                    itemCount={5}
                    itemWidth={120}
                    itemHeight={40}
                    itemBorderRadius={theme.borderRadius.md}
                  />
                ) : sectionsError ? (
                  <View style={styles.emptyDataContainer}>
                    <ResponsiveIcon
                      name="alert-circle-outline"
                      size={64}
                      color={theme.colors.error}
                      type="icon"
                    />
                    <Typography variant="bodyLarge" style={styles.emptyDataTitle} color={theme.colors.error}>
                      {t('common.errorLoading', 'Error loading data')}
                    </Typography>
                    <TouchableOpacity
                      style={styles.retryButton}
                      onPress={onRefresh}
                    >
                      <Typography variant="labelMedium" color={theme.colors.primary}>
                        {t('common.retry')}
                      </Typography>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <FlatList
                    data={sections || []}
                    renderItem={renderSectionCard}
                    keyExtractor={(item) => item.sectionID}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesList}
                  />
                )
              )}
            </View>

            {/* Discovery Categories */}
            {!userPostedListsLoading && !userPostedListsError && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Typography variant="h4" style={styles.sectionHeadingText}>
                    {t('home.discover')}{' '}
                    <Typography
                      variant="bodyMedium"
                      color={theme.colors.textSecondary}
                      style={styles.sectionSubheading}
                    >
                      {t(`common.${activeTab}`)}
                    </Typography>
                  </Typography>
                  {userPostedLists?.discoveryCategories && userPostedLists.discoveryCategories.length > 0 && (
                    <TouchableOpacity onPress={() => {
                      // Find the discovery section (adjust the condition as needed)
                      const discoverySection = sections?.find(
                        (section) => section.sectionName.toLowerCase() === 'discover'
                      );
                      const discoverySectionId = discoverySection?.sectionID || '';
                      navigation.navigate('ExploreContent', {
                        initialDistanceType: activeTab,
                        initialCityId: activeCityId,
                        listType: 'discovery',
                        initialSectionId: discoverySectionId,
                      });
                    }}>
                      <Typography variant="bodySmall" style={styles.seeAllText}>
                        {t('common.seeAll')} &gt;
                      </Typography>
                    </TouchableOpacity>
                  )}
                </View>

                {userPostedListsLoading ? (
                  <HorizontalSkeletonList
                    itemCount={3}
                    itemWidth={300}
                    itemHeight={320}
                    itemBorderRadius={theme.borderRadius.md}
                  />
                ) : userPostedListsError ? (
                  <View style={styles.emptyDataContainer}>
                    <ResponsiveIcon
                      name="alert-circle-outline"
                      size={64}
                      color={theme.colors.error}
                      type="icon"
                    />
                    <Typography variant="bodyLarge" style={styles.emptyDataTitle} color={theme.colors.error}>
                      {t('common.errorLoading')}
                    </Typography>
                    <TouchableOpacity
                      style={styles.retryButton}
                      onPress={() => {
                        // Refetch user posted lists only
                        setRefreshing(true);
                        refreshAllGlobalQueries().finally(() => setRefreshing(false));
                      }}
                    >
                      <Typography variant="labelMedium" color={theme.colors.primary}>
                        {t('common.tryAgain')}
                      </Typography>
                    </TouchableOpacity>
                  </View>
                ) : activeSectionId && (!userPostedLists?.discoveryCategories || userPostedLists.discoveryCategories.length === 0) ? (
                  renderEmptyState()
                ) : userPostedLists?.discoveryCategories && userPostedLists.discoveryCategories.length > 0 ? (
                  <FlatList
                    data={userPostedLists.discoveryCategories}
                    renderItem={renderDiscoveryCard}
                    keyExtractor={(item) => item.discoverId}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalListContainer}
                  />
                ) : null}
              </View>
            )}

            {/* Social Categories */}
            {!userPostedListsLoading && !userPostedListsError && (
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Typography variant="h4" style={styles.sectionHeadingText}>
                    {t('home.social')}{' '}
                    <Typography
                      variant="bodyMedium"
                      color={theme.colors.textSecondary}
                      style={styles.sectionSubheading}
                    >
                      {t(`common.${activeTab}`)}
                    </Typography>
                  </Typography>
                  {userPostedLists?.socialCategories && userPostedLists.socialCategories.length > 0 && (
                    <TouchableOpacity onPress={() => {
                      // Find the discovery section (adjust the condition as needed)
                      const socialSection = sections?.find(
                        (section) => section.sectionName.toLowerCase() === 'social'
                      );
                      const socialSectionId = socialSection?.sectionID || '';
                      navigation.navigate('ExploreContent', {
                        initialDistanceType: activeTab,
                        initialCityId: activeCityId,
                        listType: 'social',
                        initialSectionId: socialSectionId,
                      });
                    }}>
                      <Typography variant="bodySmall" style={styles.seeAllText}>
                        {t('common.seeAll')} &gt;
                      </Typography>
                    </TouchableOpacity>
                  )}
                </View>

                {userPostedListsLoading ? (
                  <HorizontalSkeletonList
                    itemCount={3}
                    itemWidth={300}
                    itemHeight={320}
                    itemBorderRadius={theme.borderRadius.md}
                  />
                ) : userPostedListsError ? (
                  <View style={styles.emptyDataContainer}>
                    <ResponsiveIcon name="alert-circle-outline" size={64} color={theme.colors.error} type="icon" />
                    <Typography variant="bodyLarge" style={styles.emptyDataTitle} color={theme.colors.error}>
                      {t('common.errorLoading')}
                    </Typography>
                    <TouchableOpacity
                      style={styles.retryButton}
                      onPress={() => {
                        setRefreshing(true);
                        refreshAllGlobalQueries().finally(() => setRefreshing(false));
                      }}
                    >
                      <Typography variant="labelMedium" color={theme.colors.primary}>
                        {t('common.tryAgain')}
                      </Typography>
                    </TouchableOpacity>
                  </View>
                ) : activeSectionId && (!userPostedLists?.socialCategories || userPostedLists.socialCategories.length === 0) ? (
                  renderEmptyState()
                ) : userPostedLists?.socialCategories && userPostedLists.socialCategories.length > 0 ? (
                  <FlatList
                    data={userPostedLists.socialCategories}
                    renderItem={renderSocialCard}
                    keyExtractor={(item) => item.socialId}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalListContainer}
                  />
                ) : null}
              </View>
            )}

            {/* Add padding at the bottom for FAB */}
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>

        {/* Floating Action Button */}
        <TouchableOpacity style={styles.fab} onPress={handleCreate}>
          <ResponsiveIcon
            name="add"
            size={24}
            color={theme.colors.background}
            accessibilityLabel="Create new"
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
