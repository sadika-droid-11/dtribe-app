import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Animated,
  Image,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { useSafeArea } from '@/utils';
import { ResponsiveIcon, Header, BottomSheet, MenuListItem, SkeletonLoader } from '@/components';
import { AskStackParamList } from '@/types';
import { SortOption, Question, defaultSortOptions, askService } from '@/services';
import { useAllQuestions, useMyQuestions, useRefreshAskQueries } from '@/hooks';
import { StackNavigationProp } from '@react-navigation/stack';
import { DrawerActions, useFocusEffect } from '@react-navigation/native';
import { useCurrentLocationAddress, useLayout } from '@/hooks';
import { useAuth } from '@/context';
import { useNetworkErrorToast } from '@/utils/networkErrorToast';
import { useNetworkErrorNavigation } from '@/utils/networkErrorHandler';
import { showToast } from '@/utils/toast';
import { API_BASE_URL } from '@/constants/config';

type AskScreenNavigationProp = StackNavigationProp<AskStackParamList, 'AskMain'>;

interface Props {
  navigation: AskScreenNavigationProp;
}

export const AskScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();
  const layout = useLayout();
  const { state } = useAuth();
  const {
    address: currentAddress,
    loading: currentLoading,
    error: currentError,
    getCurrentLocation,
  } = useCurrentLocationAddress();
  // Delete the debug console.log statement entirely
  const tabs = ['All Questions', 'My Questions'];
  
  const filterOptions: SortOption[] = [
    {
      id: 'all',
      label: t('ask.filter.all', 'All'),
      value: 'All',
      icon: 'list' as const
    },
    { 
      id: 'unanswered', 
      label: t('ask.filter.unanswered'), 
      value: 'Unanswered',
      icon: 'help-circle' as const
    },
    { 
      id: 'answered', 
      label: t('ask.filter.answered'), 
      value: 'Answered',
      icon: 'checkmark-circle' as const
    }
  ];

  // State management
  const [activeTab, setActiveTab] = useState('All Questions');
  const [selectedSortBy, setSelectedSortBy] = useState<SortOption>(filterOptions[0]);
  const [showSortBottomSheet, setShowSortBottomSheet] = useState(false);

  // React Query hooks for API calls
  const { 
    data: allQuestions = [], 
    isLoading: isLoadingAllQuestions, 
    error: allQuestionsError,
    refetch: refetchAllQuestions 
  } = useAllQuestions(
    { unAnswered: selectedSortBy.id === 'unanswered' ? true : 
                  selectedSortBy.id === 'answered' ? false : 
                  undefined }, // Pass undefined for 'all' to get both answered and unanswered
    { enabled: activeTab === 'All Questions' }
  );

  const { 
    data: myQuestions = [], 
    isLoading: isLoadingMyQuestions, 
    error: myQuestionsError,
    refetch: refetchMyQuestions 
  } = useMyQuestions(
    { enabled: activeTab === 'My Questions' }
  );

  // Utility hooks
  const { refreshAllQuestions, refreshMyQuestions } = useRefreshAskQueries();

  // Handle network errors for location service
  useNetworkErrorNavigation(currentError);

  // Derived state
  const currentQuestions = activeTab === 'All Questions' ? allQuestions : myQuestions;
  const isLoading = activeTab === 'All Questions' ? isLoadingAllQuestions : isLoadingMyQuestions;
  const error = activeTab === 'All Questions' ? allQuestionsError : myQuestionsError;
  useNetworkErrorToast(error);
  useNetworkErrorNavigation(error);

  // Navigation handlers
  const handleQuestionPress = (questionId: string) => {
    // Navigate to question details
    navigation.navigate('AskDetails', { questionId });
  };

  const handleCreatePress = () => {
    // Navigate to create post screen
    navigation.navigate('CreateAsk');
  };

  // Menu and settings handlers
  const handleMenuPress = () => {
    // Navigate to menu or open drawer
    openDrawer();
  };

  const handleSettingsPress = () => {
    // Navigate to settings screen
    // Navigate to the Settings screen in the MainStack navigator
    navigation.getParent()?.navigate('MainTabs', {
      screen: 'Settings'
    });
  };

  // Tab change handler
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  // Auto-fetch location on component mount
  useEffect(() => {
    if (!currentAddress && !currentLoading && !currentError) {
      getCurrentLocation();
    }
  }, []);

  // Set status bar color when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle(theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content');
      StatusBar.setBackgroundColor(theme.colors.primary, true);
      
      // Get current location when screen is focused
      if (!currentAddress && !currentLoading && !currentError) {
        getCurrentLocation();
      }
    }, [theme.colors.background, theme.colors.primary, currentAddress, currentLoading, currentError, getCurrentLocation])
  );

  // Update status bar when bottom sheet visibility changes
  useEffect(() => {
    // No need to manually handle status bar here
    // The BottomSheet component will now handle this internally
  }, [showSortBottomSheet, theme.colors.background, theme.colors.primary]);

  // Filter questions based on selected sort option (only applies to All Questions tab)
  const filteredQuestions = activeTab === 'All Questions' 
    ? currentQuestions.filter((question: Question) => {
        switch (selectedSortBy.id) {
          case 'unanswered':
            return question.replies === 0;
          case 'answered':
            return question.replies > 0;
          case 'all':
            // Return all questions for the 'all' filter
            return true;
          case 'myReplies':
            // TODO: Filter by user's replied questions
            return false; // Placeholder
          default:
            return true;
        }
      })
    : currentQuestions; // For My Questions tab, don't apply filter

  // Helper function to check if we should show default icon
  const shouldShowDefaultIcon = (imageURL: string | undefined | null) => {
    return !imageURL || imageURL === `${API_BASE_URL}Storage/GetFile/` || imageURL.trim() === '';
  };

  // Component for rendering user avatar with fallback icon
  const UserAvatar = ({ imageURL, size = 40, style }: { imageURL?: string | null, size?: number, style?: any }) => {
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
        source={{ uri: imageURL || '' }}
        style={[{
          width: size,
          height: size,
          borderRadius: size / 2,
        }, style]}
      />
    );
  };

  // Handle deleting a question
  const handleDeleteQuestion = (questionId: string) => {
    // Confirm with the user before deleting
    Alert.alert(
      t('ask.confirmDeleteQuestionTitle', 'Delete Question'),
      t('ask.confirmDeleteQuestionMessage', 'Are you sure you want to delete this question? This action cannot be undone.'),
      [
        {
          text: t('common.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('common.delete', 'Delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              // Call the API to delete the question
              await askService.deleteQuestion(questionId);
              
              // Refresh the questions list to update the UI
              if (activeTab === 'All Questions') {
                refetchAllQuestions();
              } else {
                refetchMyQuestions();
              }
              
              // Show success message
              showToast({
                type: 'success',
                message: t('ask.questionDeleted', 'Question deleted successfully'),
              });
            } catch (error) {
              showToast({
                type: 'error',
                message: error instanceof Error 
                  ? error.message 
                  : t('ask.deleteQuestionError', 'Failed to delete the question. Please try again.')
              });
            }
          },
        },
      ]
    );
  };

  // Reusable animated card component for a question
  const QuestionCard = ({ item }: { item: Question }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    // Check if this question belongs to the current user
    const isCurrentUserQuestion = state.user && state.user.id === item.userId;

    useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }, []);

    return (
      <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
        <TouchableOpacity 
          activeOpacity={0.8} 
          onPress={() => handleQuestionPress(item.questionId)}
        >
          <View style={styles.cardTopRow}>
            <Text style={styles.title}>{item.title || 'Untitled Question'}</Text>
            <View style={styles.cardActions}>
              <Text style={styles.replyCount}>{item.replies} Replies</Text>
              {isCurrentUserQuestion && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleDeleteQuestion(item.questionId);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <ResponsiveIcon name="trash" size={18} color={theme.colors.error} type="icon" />
                </TouchableOpacity>
              )}
            </View>
          </View>
          <View style={styles.cardHeader}>
            <UserAvatar 
              imageURL={item.userImageURL} 
              size={40}
              style={styles.avatar}
            />
            <View style={styles.questionContent}>
              <Text
                style={styles.description}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {item.question}
              </Text>
              <Text style={styles.meta}>{item.postedTime}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderQuestion = ({ item }: any) => <QuestionCard item={item} />;

  const EmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <ResponsiveIcon 
        name="help-circle-outline" 
        size={64} 
        color={theme.colors.textSecondary} 
      />
      <Text style={styles.emptyTitle}>
        {selectedSortBy.id === 'unanswered' ? t('ask.empty.noUnanswered') :
         selectedSortBy.id === 'answered' ? t('ask.empty.noAnswered') :
         selectedSortBy.id === 'all' ? t('ask.empty.noQuestions') :
         selectedSortBy.id === 'myReplies' ? t('ask.empty.noMyReplies') :
         t('ask.empty.noQuestions')}
      </Text>
      <Text style={styles.emptyDescription}>
        {selectedSortBy.id === 'unanswered' ? t('ask.empty.noUnansweredDesc') :
         selectedSortBy.id === 'answered' ? t('ask.empty.noAnsweredDesc') :
         selectedSortBy.id === 'all' ? t('ask.empty.noQuestionsDesc') :
         selectedSortBy.id === 'myReplies' ? t('ask.empty.noMyRepliesDesc') :
         t('ask.empty.noQuestionsDesc')}
      </Text>
      <TouchableOpacity 
        style={styles.emptyButton} 
        onPress={handleAskQuestion}
      >
        <ResponsiveIcon name="add" size={20} color={theme.colors.background} />
        <Text style={styles.emptyButtonText}>{t('ask.empty.askFirst')}</Text>
      </TouchableOpacity>
    </View>
  );

  const ListHeaderComponent = () => (
    <View>
      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, activeTab === tab && styles.activeTab]}
            onPress={() => handleTabChange(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Location */}
      <TouchableOpacity style={styles.dropdownRow} onPress={() => getCurrentLocation()}>
        <View style={styles.locationLeft}>
          <ResponsiveIcon
            name="location-outline"
            size={16}
            type='icon'
            color={theme.colors.text}
          />
          {currentLoading ? (
            <Text style={[styles.locationText, { color: theme.colors.textSecondary }]}>
              Getting location...
            </Text>
          ) : currentError ? (
            <Text style={[styles.locationText, { color: theme.colors.error }]}>
              Location error - Tap to retry
            </Text>
          ) : currentAddress?.formattedAddress ? (
            <Text style={styles.locationText}>{currentAddress.formattedAddress}</Text>
          ) : (
            <Text style={[styles.locationText, { color: theme.colors.textSecondary }]}>
              Tap to get current location
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Dropdown */}
      <TouchableOpacity style={styles.dropdownRow} onPress={handleSortByPress}>
        <View style={styles.dropdown}>
          <ResponsiveIcon name="filter" size={16} color={theme.colors.primary} />
          <Text style={styles.dropdownText}>{selectedSortBy.label}</Text>
        </View>
        <View style={styles.sortRight}>
          <Text style={styles.sortText}>{t('ask.sortBy')}</Text>
          <ResponsiveIcon name="chevron-down" size={16} color={theme.colors.textSecondary} />
        </View>
      </TouchableOpacity>
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    tabs: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      backgroundColor: theme.colors.background,
    },
    tabButton: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.full,
      backgroundColor: theme.colors.surface,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 2,
    },
    activeTab: {
      backgroundColor: theme.colors.primary,
    },
    tabText: {
      color: theme.colors.textSecondary,
      fontWeight: '500',
      fontSize: theme.typography.fontSizes.sm,
    },
    activeTabText: {
      color: theme.colors.text,
      fontWeight: theme.typography.fontWeights.semiBold as any,
    },
    locationText: {
      marginLeft: theme.spacing.xs,
      color: theme.colors.text,
      fontSize: theme.typography.fontSizes.sm,
    },
    dropdownRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderRadius: theme.borderRadius.sm,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    dropdown: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.xs,
    },
    dropdownText: {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium as any,
      marginLeft: theme.spacing.xs,
      color: theme.colors.text,
    },
    sortText: {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.regular as any,
      color: theme.colors.text,
      marginRight: theme.spacing.xs,
    },
    sortRight: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    listContainer: {
      paddingBottom: 140, // Space for FAB + tab bar + safe area
      flexGrow: 1, // Allows empty component to take available space
    },
    card: {
      backgroundColor: theme.colors.card,
      padding: theme.spacing.lg,
      borderRadius: theme.borderRadius.lg,
      marginBottom: theme.spacing.md,
      marginHorizontal: theme.spacing.lg,
      elevation: 2,
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.sm,
    },
    cardActions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    title: {
      fontWeight: theme.typography.fontWeights.bold as any,
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      flex: 1,
    },
    replyCount: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginRight: theme.spacing.md,
    },
    deleteButton: {
      padding: theme.spacing.xs,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: theme.borderRadius.full,
    },
    questionContent: {
      flex: 1,
      marginLeft: theme.spacing.sm,
    },
    description: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      lineHeight: 20,
      marginBottom: theme.spacing.xs,
    },
    meta: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.textSecondary,
    },
    askButton: {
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
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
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
    bottomSheetContent: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
    },
    selectedMenuListItem: {
      backgroundColor: theme.colors.primary + '20', // 20% opacity
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.xl,
      paddingVertical: theme.spacing.xl * 2,
      marginTop: theme.spacing.xl,
    },
    emptyTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      textAlign: 'center',
      marginTop: theme.spacing.lg,
      marginBottom: theme.spacing.sm,
    },
    emptyDescription: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: theme.spacing.xl,
    },
    emptyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.full,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 2,
    },
    emptyButtonText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      marginLeft: theme.spacing.sm,
    },
  });

  const handleSearchPress = () => {
    // TODO: Navigate to search screen
  };

  const handleAskQuestion = () => {
    navigation.navigate('CreateAsk');
  };

  const handleSortByPress = () => {
    setShowSortBottomSheet(true);
  };

  const handleBottomSheetClose = () => {
    setShowSortBottomSheet(false);
    // BottomSheet component now handles status bar
  };

    const handleSortOptionSelect = (option: SortOption) => {
    setSelectedSortBy(option);
    setShowSortBottomSheet(false);
    // BottomSheet component now handles status bar
    // TODO: Apply filter to questions list
  };


    const openDrawer = () => {
      navigation.dispatch(DrawerActions.openDrawer());
    };

  // Create ask list skeleton
  const AskListSkeleton = () => (
    <View style={styles.listContainer}>
      {[...Array(5)].map((_, index) => (
        <View key={index} style={[styles.card, { padding: theme.spacing.md, marginBottom: theme.spacing.md }]}>
          <SkeletonLoader
            width='70%'
            height={20}
            style={{ marginBottom: theme.spacing.sm }}
          />
          <SkeletonLoader
            width='90%'
            height={40}
            style={{ marginBottom: theme.spacing.sm }}
          />
          <SkeletonLoader
            width='50%'
            height={16}
          />
        </View>
      ))}
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar 
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
        translucent={false}
      />
      
      <Header
        title={t('ask.title')}
        subtitle={t('ask.subtitle')}
        centerAlign
        leftIcon="menu"
        leftIconType="image"
        rightIcon="settings-outline"
        rightIconType="icon"
        onLeftPress={handleMenuPress}
        onRightPress={handleSettingsPress}
      />

      {/* Questions List with Header Components */}
      {isLoading ? (
        <AskListSkeleton />
      ) : (
        <FlatList
          data={filteredQuestions}
          keyExtractor={(item) => item.questionId}
          renderItem={({ item }) => (
            <QuestionCard item={item} />
          )}
          ListHeaderComponent={ListHeaderComponent}
          ListEmptyComponent={EmptyComponent}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={[]}
        />
      )}

      {/* Floating Action Button */}
      {filteredQuestions.length > 0 && (
        <TouchableOpacity style={styles.askButton} onPress={handleAskQuestion}>
          <ResponsiveIcon name="add" size={24} color={theme.colors.background} />
        </TouchableOpacity>
      )}

      {/* Sort By Bottom Sheet */}
      <BottomSheet
        isVisible={showSortBottomSheet}
        onClose={handleBottomSheetClose}
        height={300}
        title={t('ask.selectFilter')}
        enableSwipeDown={true}
      >
        <View style={styles.bottomSheetContent}>
          {filterOptions.map((option: SortOption) => (
            <MenuListItem
              key={option.id}
              icon={option.icon}
              title={option.label}
              showArrow={false}
              variant={selectedSortBy.value === option.value ? 'success' : 'default'}
              iconColor={selectedSortBy.value === option.value ? theme.colors.primary : theme.colors.textSecondary}
              rightElement={
                selectedSortBy.value === option.value ? (
                  <ResponsiveIcon name="selected" size={20} color={theme.colors.success} />
                ) : null
              }
              onPress={() => handleSortOptionSelect(option)}
              style={[
                selectedSortBy.value === option.value && styles.selectedMenuListItem
              ]}
            />
          ))}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
};
