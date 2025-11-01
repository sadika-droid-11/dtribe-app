import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, Header, ResponsiveIcon, SkeletonLoader, CardGridSkeleton } from '@/components';
import { useTheme } from '@/theme';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { DrawerParamList } from '@/types';
import { useMyBusinessList } from '@/hooks';
import { BusinessItem } from '@/services';
import { API_BASE_URL } from '@/constants/config';
import { DrawerActions, CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';

type MyBusinessScreenNavigationProp = CompositeNavigationProp<
  DrawerNavigationProp<DrawerParamList, 'MyBusiness'>,
  StackNavigationProp<MainStackParamList>
>;

interface Props {
  navigation: MyBusinessScreenNavigationProp;
}

// Sort options
type SortOption = 'newest' | 'oldest';

export const MyBusinessScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch business data
  const { 
    data: businessList, 
    isLoading, 
    error, 
    refetch 
  } = useMyBusinessList();

  // Sorted business list
  const sortedBusinessList = useMemo(() => {
    if (!businessList) return [];
    
    return [...businessList].sort((a, b) => {
      const dateA = new Date(a.createdDate).getTime();
      const dateB = new Date(b.createdDate).getTime();
      
      if (sortOption === 'newest') {
        return dateB - dateA; // Newest first
      } else {
        return dateA - dateB; // Oldest first
      }
    });
  }, [businessList, sortOption]);

  // Handle refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Toggle sort dropdown
  const toggleSortDropdown = () => {
    setIsSortDropdownOpen(!isSortDropdownOpen);
  };

  // Change sort option
  const changeSortOption = (option: SortOption) => {
    setSortOption(option);
    setIsSortDropdownOpen(false);
  };

  const handleMenuPress = () => {
    // Check if we can go back to the Tab Navigator
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // If we can't go back, navigate to the TabNavigator
      navigation.navigate('TabNavigator');
    }
  };

  const handleSettingsPress = () => {
    // Navigate to settings screen
    // Navigate to the Settings screen in the MainStack navigator
    navigation.getParent()?.navigate('MainTabs', {
      screen: 'Settings'
    });
  };

  // Convert API business item to the format used by renderPostCard
  const convertBusinessToPost = (business: BusinessItem) => {
    // Helper function to validate image URLs
    const isValidImageURL = (url: string | null | undefined): boolean => {
      if (!url) return false;
      return url !== '' && url !== `${API_BASE_URL}Storage/GetFile/` && url.trim() !== '';
    };
    
    return {
      id: business.discoverId,
      user: {
        name: business.postedby,
        avatar: business.userImageURL || '',
      },
      category: business.categoryName,
      timeAgo: business.lastUpdated,
      image: isValidImageURL(business.thumbnailImageURL) ? business.thumbnailImageURL : require('@/assets/images/placeholder.png'),
      title: business.title,
      description: business.description,
      rating: business.rating || 0,
      distance: `${business.distanceInKm} km`,
      // Additional business-specific fields
      email: business.emailId,
      phone: business.phoneNumber,
      website: business.website,
      tags: business.hasTags,
    };
  };

  // Render a business post card (similar to HomeScreen's renderPostCard)
  const renderBusinessCard = (business: BusinessItem) => {
    const post = convertBusinessToPost(business);
    
    return (
      <View
        style={[
          styles.postCard,
          { 
            backgroundColor: theme.colors.card, 
            borderColor: theme.colors.border,
            ...theme.shadows.small,
          },
        ]}
        key={post.id}
      >
        <View style={styles.postHeader}>
          <View style={styles.postUser}>
            <UserAvatar 
              imageURL={post.user.avatar} 
              size={40}
              style={styles.userAvatar}
            />
            <View style={styles.postInfo}>
              <Typography variant="labelLarge" style={styles.userName}>
                {post.user.name}
              </Typography>
              <View style={styles.postMeta}>
                <Typography
                  variant="bodySmall"
                  color={theme.colors.textSecondary}
                  style={styles.postCategory}
                >
                  {t('myBusiness.postedIn')} {post.category}
                </Typography>
              </View>
            </View>
          </View>
          <View style={styles.postTime}>
            <Ionicons name="time-outline" size={14} color={theme.colors.textSecondary} />
            <Typography variant="bodySmall" color={theme.colors.textSecondary} style={styles.timeText}>
              {post.timeAgo}
            </Typography>
          </View>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={20} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.imageContainer}>
          <Image 
            source={typeof post.image === 'string' && post.image !== '' ? 
              { uri: typeof post.image === 'string' ? post.image : String(post.image) } : 
              post.image} 
            style={styles.postImage} 
            defaultSource={require('@/assets/images/placeholder.png')}
            resizeMode="cover"
          />
        </View>

        <View style={styles.postContent}>
          <Typography variant="labelLarge" style={styles.postTitle}>
            {post.title}
          </Typography>
          <Typography
            variant="bodySmall"
            color={theme.colors.textSecondary}
            style={styles.postDescription}
          >
            {post.description}
          </Typography>

          <View style={styles.postFooter}>
            <View style={styles.ratingContainer}>
              <Typography variant="labelLarge" style={styles.ratingValue}>
                {post.rating}
              </Typography>
              <View style={styles.starContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Typography
                    key={star}
                    variant="bodyLarge"
                    style={[styles.starIcon, { color: theme.colors.warning }]}
                  >
                    {star <= Math.floor(post.rating)
                      ? '★'
                      : star - 0.5 <= post.rating
                        ? '★'
                        : '☆'}
                  </Typography>
                ))}
              </View>
              <Typography variant="bodyMedium" style={styles.dotSeparator}>
                •
              </Typography>
              <View style={styles.distanceContainer}>
                <ResponsiveIcon name="location" size={14} color={theme.colors.text} />
                <Typography variant="bodyMedium" style={styles.distanceText}>
                  {post.distance}
                </Typography>
              </View>
            </View>

            <View style={styles.postActions}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="share-outline" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="bookmark-outline" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Component for rendering user avatar with fallback icon
  const UserAvatar = ({ imageURL, size = 40, style }: { imageURL?: string | null, size?: number, style?: any }) => {
    const shouldShowDefaultIcon = (url: string | undefined | null) => {
      const defaultStorageUrl = `${API_BASE_URL}Storage/GetFile/`;
      return !url || url === defaultStorageUrl || url.trim() === '' || url.includes('null');
    };

    if (shouldShowDefaultIcon(imageURL)) {
      return (
        <View style={[{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
        }, style]}>
          <Ionicons 
            name="person" 
            size={size * 0.6} 
            color={theme.colors.background} 
          />
        </View>
      );
    }
    
    return (
      <Image
        source={{ uri: typeof imageURL === 'string' ? imageURL : String(imageURL || '') }}
        defaultSource={require('@/assets/images/placeholder.png')}
        style={[{
          width: size,
          height: size,
          borderRadius: size / 2,
        }, style]}
        resizeMode="cover"
      />
    );
  };

  // Profile skeleton component
  const ProfileSkeleton = () => (
    <View style={styles.profileContainer}>
      <SkeletonLoader
        width={80}
        height={80}
        borderRadius={40}
        style={{ marginBottom: theme.spacing.md }}
      />
      <SkeletonLoader
        width={150}
        height={20}
        style={{ marginBottom: theme.spacing.sm }}
      />
      <SkeletonLoader
        width={120}
        height={16}
      />
    </View>
  );

  // Render empty state
  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.container}>
          <ProfileSkeleton />
          <CardGridSkeleton
            numColumns={2}
            numItems={4}
            itemWidth='47%'
            itemHeight={180}
            itemBorderRadius={theme.borderRadius.md}
          />
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.emptyStateContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={theme.colors.error} />
          <Typography variant="bodyLarge" style={styles.emptyStateText}>
            {t('myBusiness.errorLoading')}
          </Typography>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={() => refetch()}
          >
            <Typography variant="labelMedium" color={theme.colors.background}>
              {t('common.retry')}
            </Typography>
          </TouchableOpacity>
        </View>
      );
    }

    if (!businessList || businessList.length === 0) {
      return (
        <View style={styles.emptyStateContainer}>
          <Ionicons name="business-outline" size={64} color={theme.colors.textSecondary} />
          <Typography variant="bodyLarge" style={styles.emptyStateText}>
            {t('myBusiness.noBusinesses')}
          </Typography>
          <TouchableOpacity 
            style={styles.addButton} 
            onPress={handleAddBusiness}
          >
            <Typography variant="labelMedium" color={theme.colors.background}>
              {t('myBusiness.addBusiness')}
            </Typography>
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  // Handle add business button press
  const handleAddBusiness = () => {
    // Navigate to Create Business screen
    console.log('Navigating to CreateBusiness...');
    navigation.navigate('CreateBusiness');
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    headerContainer: {
      backgroundColor: theme.colors.primary,
      paddingBottom: theme.spacing.md,
      borderBottomRightRadius: theme.borderRadius.lg,
      borderBottomLeftRadius: theme.borderRadius.lg,
      ...theme.shadows.small,
    },
    floatingAddButton: {
      position: 'absolute',
      bottom: theme.spacing.xl,
      right: theme.spacing.lg,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      ...theme.shadows.medium,
      elevation: 4,
      zIndex: 10,
    },
    sortContainer: {
      position: 'relative',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      zIndex: 10,
    },
    sortButton: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.sm,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    sortText: {
      marginRight: theme.spacing.xs,
    },
    sortDropdown: {
      position: 'absolute',
      top: 46,
      right: 16,
      width: 160,
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...theme.shadows.medium,
      zIndex: 10,
    },
    sortOption: {
      padding: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    selectedOption: {
      backgroundColor: theme.colors.surface,
    },
    lastOption: {
      borderBottomWidth: 0,
    },
    contentContainer: {
      flex: 1,
    },
    businessList: {
      padding: theme.spacing.md,
    },
    emptyStateContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.xl,
    },
    emptyStateText: {
      marginTop: theme.spacing.lg,
      textAlign: 'center',
      color: theme.colors.textSecondary,
    },
    retryButton: {
      marginTop: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.md,
    },
    addButton: {
      marginTop: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.md,
    },
    // Post card styles (copied from HomeScreen)
    postCard: {
      borderRadius: theme.borderRadius.md,
      marginBottom: theme.spacing.md,
      overflow: 'hidden',
      borderWidth: 1,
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
    profileContainer: {
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
      padding: theme.spacing.md,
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
    imageContainer: {
      width: '100%',
      height: 200,
      backgroundColor: theme.colors.surface,
      overflow: 'hidden',
    },
    postImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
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
      marginRight: 1,
    },
    dotSeparator: {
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
  });

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'top']}>
      <StatusBar 
        barStyle="dark-content"
        backgroundColor={theme.colors.primary}
        translucent={false}
      />
      
      <View style={styles.headerContainer}>
        <Header
          title={t('myBusiness.title')}
          subtitle={t('myBusiness.subtitle')}
          centerAlign
          leftIcon="arrow-back"
          leftIconType='icon'
          rightIconType='icon'
          rightIcon="settings-outline"
          onLeftPress={handleMenuPress}
          onRightPress={handleSettingsPress}
          leftIconColor="#FFFFFF"
          rightIconColor="#FFFFFF"
          titleColor="#FFFFFF"
          subtitleColor="#FFFFFF"
        />
      </View>

      {/* Sort options */}
      <View style={styles.sortContainer}>
        <TouchableOpacity style={styles.sortButton} onPress={toggleSortDropdown}>
          <Typography variant="bodySmall" style={styles.sortText}>
            {t(`myBusiness.sortBy.${sortOption}`)}
          </Typography>
          <Ionicons
            name={isSortDropdownOpen ? "chevron-up" : "chevron-down"}
            size={16}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        
        {isSortDropdownOpen && (
          <View style={styles.sortDropdown}>
            <TouchableOpacity
              style={[
                styles.sortOption,
                sortOption === 'newest' && styles.selectedOption,
              ]}
              onPress={() => changeSortOption('newest')}
            >
              <Typography variant="bodyMedium">
                {t('myBusiness.sortBy.newest')}
              </Typography>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.sortOption,
                styles.lastOption,
                sortOption === 'oldest' && styles.selectedOption,
              ]}
              onPress={() => changeSortOption('oldest')}
            >
              <Typography variant="bodyMedium">
                {t('myBusiness.sortBy.oldest')}
              </Typography>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.contentContainer}>
        {/* Empty state */}
        {renderEmptyState()}

        {/* Business list */}
        {businessList && businessList.length > 0 && (
          <FlatList
            data={sortedBusinessList}
            renderItem={({ item }) => renderBusinessCard(item)}
            keyExtractor={(item) => item.discoverId}
            contentContainerStyle={styles.businessList}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      </View>

      {/* Floating Add Button */}
      <TouchableOpacity 
        style={styles.floatingAddButton}
        onPress={handleAddBusiness}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};
