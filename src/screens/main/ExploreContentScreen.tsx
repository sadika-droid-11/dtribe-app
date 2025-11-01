import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  FlatList,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Animated,
  Image,
  TextInput,
  RefreshControl,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { Typography, ResponsiveIcon, BottomSheet, CardGridSkeleton, HorizontalSkeletonList } from '@/components';
import { DrawerActions, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { MainStackParamList } from '@/types/navigation';
import { StackNavigationProp } from '@react-navigation/stack';
import { 
  useGlobalSectionList, 
  useGlobalCategoryList, 
  CategoryItem,
  useUserPostedList,
  useRefreshGlobalQueries
} from '@/hooks';
import { SectionItem, DistanceType } from '@/services';
import { colors } from '@/constants/color';
import { useNetworkErrorToast } from '@/utils/networkErrorToast';
import { useNetworkErrorNavigation } from '@/utils/networkErrorHandler';

type ExploreContentScreenNavigationProp = StackNavigationProp<MainStackParamList>;

type ExploreContentScreenRouteProp = RouteProp<
  MainStackParamList,
  'ExploreContent'
>;

interface Props {
  navigation: ExploreContentScreenNavigationProp;
}

export const ExploreContentScreen: React.FC<Props> = ({ navigation }) => {

  const { t } = useTranslation();
  const { theme, activeTab: globalActiveTab, setActiveTab: setGlobalActiveTab } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<ExploreContentScreenRouteProp>();
  const { 
    initialDistanceType,
    initialCityId,
    listType,
    initialSectionId
  } = route.params || {};

  // State
  const [showSectionDropdown, setShowSectionDropdown] = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState<string>(initialSectionId || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeCityId, setActiveCityId] = useState<string>(initialCityId || '');
  const [contentType, setContentType] = useState<'discovery' | 'social'>(listType ?? 'discovery');

  // Tabs
  const locationTabs = [
    { id: DistanceType.NEARBY, label: t('common.nearby'), icon: 'location' },
    { id: DistanceType.NATIONWIDE, label: t('common.nationwide'), icon: 'globe' },
    { id: DistanceType.CITYWIDE, label: t('common.citywide'), icon: 'business' },
  ];

  // Convert initialDistanceType string to enum if provided
  const getInitialDistanceType = (): DistanceType => {
    if (!initialDistanceType) return DistanceType.NEARBY;
    switch (initialDistanceType) {
      case 'nearby':
        return DistanceType.NEARBY;
      case 'nationwide':
        return DistanceType.NATIONWIDE;
      case 'citywide':
        return DistanceType.CITYWIDE;
      default:
        return DistanceType.NEARBY;
    }
  };
  const [activeTab, setActiveTab] = useState<DistanceType>(getInitialDistanceType());

  // Sync with theme context
  useEffect(() => {
    if (globalActiveTab) {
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

  // Update state from route params
  useEffect(() => {
    if (initialDistanceType) {
      setActiveTab(getInitialDistanceType());
    }
    if (initialCityId) {
      setActiveCityId(initialCityId);
    }
    if (listType) {
      setContentType(listType);
    }
    if (initialSectionId) {
      setSelectedSectionId(initialSectionId);
    }
  }, [initialDistanceType, initialCityId, listType, initialSectionId]);


  // Data hooks
  const { refreshAllGlobalQueries } = useRefreshGlobalQueries();
  const { data: sections = [], isLoading: sectionsLoading, error: sectionsError } = useGlobalSectionList();
  // Always fetch categories based on the current selectedSectionId
  const { data: categories = [], isLoading: categoriesLoading, error: categoriesError } = useGlobalCategoryList({ sectionId: selectedSectionId });
  const { data: userPostedLists, isLoading: userPostedListsLoading, error: userPostedListsError } = useUserPostedList({
    distanceType: activeTab,
    sectionId: selectedSectionId,
    cityId: activeTab === DistanceType.CITYWIDE ? activeCityId : undefined,
  });

    // Show network error toast globally
  useNetworkErrorToast(sectionsError);
  useNetworkErrorToast(categoriesError);
  useNetworkErrorToast(userPostedListsError);
  
  // Navigate to network error screen if there's a network error
  useNetworkErrorNavigation(sectionsError);
  useNetworkErrorNavigation(categoriesError);
  useNetworkErrorNavigation(userPostedListsError);
  
  // Handle errors silently
  useEffect(() => {
    // Error handling done by useNetworkErrorToast and useNetworkErrorNavigation
  }, [sectionsError, categoriesError, userPostedListsError]);  // Section name
  // Ensure selectedSectionId is always valid (default to first section if not set)
  useEffect(() => {
    if (
      Array.isArray(sections) &&
      ((!selectedSectionId || !sections.some(s => s.sectionID === selectedSectionId)) && sections.length > 0)
    ) {
      setSelectedSectionId(sections[0].sectionID);
    }
  }, [sections, selectedSectionId]);

  const selectedSection = Array.isArray(sections) ? sections.find(s => s.sectionID === selectedSectionId) : undefined;
  // Render category tag for FlatList
  const renderCategoryTag = ({ item }: { item: CategoryItem }) => {
    const isSelected = selectedCategories.includes(item.categoryID);
    return (
      <TouchableOpacity
        style={[
          styles.categoryTag,
          isSelected && styles.selectedCategoryTag
        ]}
        onPress={() => handleToggleCategory(item.categoryID)}
        accessibilityLabel={item.categoryName}
        accessibilityRole="button"
      >
        <Text style={[styles.categoryTagText, isSelected && styles.selectedCategoryTagText]}>
          {item.categoryName}
        </Text>
        {isSelected && (
          <ResponsiveIcon
            name="close-circle"
            size={16}
            type="icon"
            color={theme.colors.background}
            style={styles.categoryTagIcon}
          />
        )}
      </TouchableOpacity>
    );
  };
  const selectedSectionName = selectedSection?.sectionName || t('common.chooseSection');

  // Content items
  const getRelevantContent = () => {
    if (!userPostedLists) return [];
    if (contentType === 'discovery') {
      return userPostedLists.discoveryCategories || [];
    } else {
      return userPostedLists.socialCategories || [];
    }
  };
  const contentItems = getRelevantContent();

  // Handle refreshing
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAllGlobalQueries();
    } catch (error) {
    } finally {
      setRefreshing(false);
    }
  };


  // Toggle the dropdown
  const toggleSectionDropdown = () => {
    setShowSectionDropdown(!showSectionDropdown);
  };

  // Select a section
  const handleSelectSection = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    setSelectedCategories([]); // Reset category selection when section changes
    setShowSectionDropdown(false);
  };

  // Toggle category selection
  const handleToggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  // Open drawer
  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  // Go back to previous screen
  const goBack = () => {
    // Set global state before going back
    if (selectedSectionId) {
      setGlobalActiveTab(activeTab.toString().toLowerCase());
    }
    navigation.goBack();
  };

  // Render section item in dropdown
  const renderSectionItem = ({ item }: { item: SectionItem }) => {
    const isSelected = selectedSectionId === item.sectionID;
    return (
      <TouchableOpacity
        style={[
          styles.sectionItem,
          isSelected && styles.selectedSectionItem
        ]}
        onPress={() => handleSelectSection(item.sectionID)}
        accessibilityLabel={item.sectionName}
        accessibilityRole="button"
      >
        <View style={styles.sectionItemContent}>
          <Typography 
            variant="bodyMedium" 
            style={[
              styles.sectionItemText,
              isSelected && styles.selectedSectionItemText
            ]}
            numberOfLines={1}
          >
            {item.sectionName}
          </Typography>
          {isSelected && (
            <ResponsiveIcon
              name="checkmark-circle"
              size={20}
              type="icon"
              color={theme.colors.primary}
              style={{ marginLeft: 8 }}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.primary,
    },
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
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
    sectionDropdownButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      marginLeft: theme.spacing.sm,
      borderWidth: selectedSectionId ? 1 : 0,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    sectionDropdown: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      marginLeft: theme.spacing.md,
    },
    sectionDropdownText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSizes.md,
      marginRight: theme.spacing.xs,
      maxWidth: 150,
    },
    activeSectionDropdown: {
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.7)',
    },
    activeSectionText: {
      fontWeight: theme.typography.fontWeights.bold as any,
    },
    iconButton: {
      padding: theme.spacing.xs,
      marginLeft: theme.spacing.xs,
      justifyContent: 'center',
      alignItems: 'center',
      height: 40,
      width: 40,
    },
    dropdownIcon: {
      marginLeft: theme.spacing.xs,
    },
    title: {
      flex: 1,
      marginLeft: theme.spacing.sm,
      color: theme.colors.background,
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.semiBold as any,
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
    contentContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingTop: theme.spacing.md,
    },
    searchBarContainer: {
      paddingHorizontal: theme.spacing.md,
      marginBottom: theme.spacing.md,
    },
    content: {
      flex: 1,
      padding: theme.spacing.md,
    },
    sectionContainer: {
      marginTop: theme.spacing.lg,
    },
    sectionHeading: {
      marginBottom: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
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
    sectionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      marginBottom: theme.spacing.md,
    },
    categoriesContainer: {
      flex: 1,
      paddingHorizontal: theme.spacing.md,
    },
    categoryTagsContainer: {
      flexDirection: 'row',
      marginBottom: theme.spacing.md,
      minHeight: 44,
      alignItems: 'center',
    },
    categoryTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.full,
      marginRight: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    selectedCategoryTag: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    categoryTagText: {
      color: theme.colors.text,
      fontSize: theme.typography.fontSizes.sm,
    },
    selectedCategoryTagText: {
      color: theme.colors.background,
    },
    categoryTagIcon: {
      marginLeft: theme.spacing.xs,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.lg,
      minHeight: 200,
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.lg,
      minHeight: 200,
    },
    errorText: {
      textAlign: 'center',
      marginTop: theme.spacing.md,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.lg,
      minHeight: 200,
    },
    emptyText: {
      textAlign: 'center',
      marginTop: theme.spacing.md,
      color: theme.colors.textSecondary,
    },
    emptyDataContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.lg,
      minHeight: 200,
    },
    emptyDataTitle: {
      textAlign: 'center',
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.sm,
    },
    emptyDataDescription: {
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
    },
    retryButton: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      marginTop: theme.spacing.md,
    },
    bottomSheetContent: {
      padding: theme.spacing.md,
    },
    sectionItem: {
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    selectedSectionItem: {
      backgroundColor: theme.colors.primary + '20', // 20% opacity
    },
    sectionItemContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionItemText: {
      color: theme.colors.text,
    },
    selectedSectionItemText: {
      color: theme.colors.primary,
      fontWeight: theme.typography.fontWeights.bold as any,
    },
    resultsContainer: {
      flex: 1,
      marginTop: theme.spacing.lg,
    },
    resultsTitle: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      marginBottom: theme.spacing.md,
    },
    resultItem: {
      flexDirection: 'row',
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginHorizontal: theme.spacing.md,
    },
    resultImage: {
      width: 80,
      height: 80,
      borderRadius: theme.borderRadius.sm,
      marginRight: theme.spacing.md,
    },
    resultContent: {
      flex: 1,
    },
    resultTitle: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      marginBottom: theme.spacing.xs,
    },
    resultDescription: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.sm,
    },
    resultFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    resultCategory: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.primary,
    },
    resultDate: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.textSecondary,
    },
  });

  // Render empty state (pattern from MyBusinessScreen)
  const renderEmptyState = (loading: boolean, error: any, refetch: () => void, noDataIcon: string, noDataTitle: string, noDataMessage: string) => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.emptyDataContainer}>
          <ResponsiveIcon name="alert-circle-outline" size={64} color={theme.colors.error} type="icon" />
          <Typography variant="bodyLarge" style={styles.emptyDataTitle} color={theme.colors.error}>
            {t('common.errorLoading', 'Error loading data')}
          </Typography>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={refetch}
          >
            <Typography variant="labelMedium" color={theme.colors.primary}>
              {t('common.retry')}
            </Typography>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.emptyDataContainer}>
        <ResponsiveIcon name={noDataIcon} size={64} color={theme.colors.textSecondary} type="icon" />
        <Typography variant="bodyLarge" style={styles.emptyDataTitle}>
          {noDataTitle}
        </Typography>
        <Typography
          variant="bodyMedium"
          color={theme.colors.textSecondary}
          style={styles.emptyDataDescription}
        >
          {noDataMessage}
        </Typography>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.primary}
      />

      <View style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.menuButton} onPress={goBack}>
            <ResponsiveIcon 
              name="arrow-back"
              type="icon"
              size={24}
              color={theme.colors.background}
              accessibilityLabel="Go back"
            />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.sectionDropdownButton,
              selectedSectionId ? styles.activeSectionDropdown : null
            ]}
            onPress={toggleSectionDropdown}
          >
            <Text 
              style={[
                styles.sectionDropdownText,
                selectedSectionId ? styles.activeSectionText : null
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
              testID="section-dropdown-text"
            >
              {selectedSectionName}
            </Text>
            <ResponsiveIcon 
              name={showSectionDropdown ? "chevron-up" : "chevron-down"}
              size={16}
              type="icon"
              color={theme.colors.background}
              style={styles.dropdownIcon}
            />
          </TouchableOpacity>
          
          <View style={{ flex: 1 }} />
          
          <TouchableOpacity style={styles.iconButton}>
            <ResponsiveIcon 
              name="search"
              size={22}
              type="icon"
              color={theme.colors.background}
              accessibilityLabel="Search"
            />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.iconButton}>
            <ResponsiveIcon 
              name="bookmark-outline"
              size={22}
              type="icon"
              color={theme.colors.background}
              accessibilityLabel="Bookmarks"
            />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.iconButton}   onPress={() => navigation.navigate('Settings')}
  accessibilityLabel={t('common.settings')}
  accessibilityRole="button">
            <ResponsiveIcon 
              name="settings-outline"
              size={22}
              type="icon"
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
                onRefresh={handleRefresh}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
                title={t('common.refreshing')}
                titleColor={theme.colors.textSecondary}
              />
            }
          >
            {/* Categories section */}
            <View style={styles.sectionContainer}>
              <Typography variant="h4" style={styles.sectionHeading}>
                {t('explore.categories')}
              </Typography>
              
              <View style={styles.categoriesContainer}>
                {categoriesLoading || categoriesError || !categories || categories.length === 0 ? (
                  renderEmptyState(
                    categoriesLoading,
                    categoriesError,
                    handleRefresh,
                    'folder-open',
                    selectedSectionId 
                      ? t('categorySelection.noCategories', 'No Categories Available')
                      : t('sectionSelection.title', 'Select a Section'),
                    t('categorySelection.noDataMessage', 'No categories available for the selected section.')
                  )
                ) : (
                  <View style={styles.categoryTagsContainer}>
                    <FlatList
                      data={categories}
                      renderItem={renderCategoryTag}
                      keyExtractor={(item) => item.categoryID}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ minHeight: 44, alignItems: 'center' }}
                    />
                  </View>
                )}
              </View>
            </View>
            
            {/* Results section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeader}>
                <Typography variant="h4" style={styles.sectionHeadingText}>
                  {selectedSectionName}{' '}
                  <Typography
                    variant="bodyMedium"
                    color={theme.colors.textSecondary}
                    style={styles.sectionSubheading}
                  >
                    {selectedCategories.length > 0 
                      ? `${selectedCategories.length} ${t('explore.categoriesSelected')}`
                      : t(`common.${activeTab}`)}
                  </Typography>
                </Typography>
              </View>
              
              {userPostedListsLoading || userPostedListsError || !contentItems || contentItems.length === 0 ? (
                renderEmptyState(
                  userPostedListsLoading,
                  userPostedListsError,
                  handleRefresh,
                  'folder-open',
                  t('home.noDataTitle', 'No Content Found'),
                  t('home.noDataMessage', 'No content available for the selected filters.')
                )
              ) : (
                <View>
                  {contentItems.slice(0, 5).map((item: any, index: number) => (
                    <TouchableOpacity 
                      key={index} 
                      style={styles.resultItem}
                      onPress={() => {
                        // Navigate to detail screen when implemented
                        // Example: navigation.navigate('ContentDetail', { contentId: item.id });
                      }}
                    >
                      <Image
                        source={
                          item.thumbnailImageURL 
                            ? { uri: item.thumbnailImageURL } 
                            : require('@/assets/images/placeholder.png')
                        }
                        style={styles.resultImage}
                      />
                      <View style={styles.resultContent}>
                        <Text style={styles.resultTitle}>{item.title || `Item ${index + 1}`}</Text>
                        <Text style={styles.resultDescription}>
                          {item.description || t('home.dummyText')}
                        </Text>
                        <View style={styles.resultFooter}>
                          <Text style={styles.resultCategory}>{item.categoryName || 'Category'}</Text>
                          <Text style={styles.resultDate}>{item.lastUpdated}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            
            {/* Add padding at the bottom */}
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>
      </View>
      
      {/* Section dropdown bottom sheet */}
            <BottomSheet
        isVisible={showSectionDropdown}
        onClose={() => setShowSectionDropdown(false)}
        height={400}
        title={t('sectionSelection.title', 'Select a Section')}
      >
        <View style={styles.bottomSheetContent}>
          {sectionsLoading || sectionsError || !sections || sections.length === 0 ? (
            sectionsLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
              </View>
            ) : sectionsError ? (
              <View style={styles.emptyDataContainer}>
                <ResponsiveIcon name="alert-circle-outline" size={64} color={theme.colors.error} type="icon" />
                <Typography variant="bodyLarge" style={styles.emptyDataTitle} color={theme.colors.error}>
                  {t('common.errorLoading', 'Error loading data')}
                </Typography>
                <TouchableOpacity 
                  style={styles.retryButton} 
                  onPress={handleRefresh}
                >
                  <Typography variant="labelMedium" color={theme.colors.primary}>
                    {t('common.retry')}
                  </Typography>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.emptyDataContainer}>
                <ResponsiveIcon 
                  name="folder-open" 
                  size={64} 
                  color={theme.colors.textSecondary} 
                  type="icon" 
                />
                <Typography variant="bodyLarge" style={styles.emptyDataTitle}>
                  {t('sectionSelection.noSections', 'No Sections Available')}
                </Typography>
                <Typography
                  variant="bodyMedium"
                  color={theme.colors.textSecondary}
                  style={styles.emptyDataDescription}
                >
                  {t('sectionSelection.noDataMessage', 'No sections available.')}
                </Typography>
              </View>
            )
          ) : (
            <FlatList
              data={sections}
              renderItem={renderSectionItem}
              keyExtractor={(item) => item.sectionID}
              showsHorizontalScrollIndicator={false}
            />
          )}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
};
