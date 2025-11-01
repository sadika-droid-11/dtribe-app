import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  ImageBackground,
  Image,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, ResponsiveIcon, Button, ScreenHeader, CardGridSkeleton } from '@/components';
import { useTheme } from '@/theme';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useGlobalCategoryList, CategoryItem } from '@/hooks';
import { useNetworkErrorToast } from '@/utils/networkErrorToast';
import { useNetworkErrorNavigation } from '@/utils/networkErrorHandler';

type CategorySelectionScreenNavigationProp = StackNavigationProp<
  MainStackParamList,
  'CategorySelection'
>;

type CategorySelectionScreenRouteProp = RouteProp<
  MainStackParamList, 
  'CategorySelection'
>;

interface Props {
  navigation: CategorySelectionScreenNavigationProp;
}

// Gradient backgrounds for fallback
const CATEGORY_GRADIENTS = [
  ['#667eea', '#764ba2'], // Purple to Blue
  ['#f093fb', '#f5576c'], // Pink to Red
  ['#4facfe', '#00f2fe'], // Blue to Cyan
  ['#43e97b', '#38f9d7'], // Green to Mint
  ['#fa709a', '#fee140'], // Pink to Yellow
  ['#a8edea', '#fed6e3'], // Mint to Pink
  ['#ff9a9e', '#fecfef'], // Coral to Light Pink
  ['#667eea', '#764ba2'], // Purple to Blue (repeat)
  ['#ffecd2', '#fcb69f'], // Cream to Peach
  ['#a8edea', '#fed6e3'], // Mint to Pink (repeat)
];

// Light colors for category cards
const CATEGORY_COLORS = [
  '#FFF8E1', // Light Amber
  '#E1F5FE', // Light Blue
  '#F3E5F5', // Light Purple
  '#E8F5E9', // Light Green
  '#FFF3E0', // Light Orange
  '#E0F7FA', // Light Cyan
  '#F1F8E9', // Light Light Green
  '#FBE9E7', // Light Deep Orange
  '#E0F2F1', // Light Teal
  '#F5F5F5', // Light Grey
];

export const CategorySelectionScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme, isDark } = useTheme();
  const route = useRoute<CategorySelectionScreenRouteProp>();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  
  // Get the section ID from route params
  const { sectionId } = route.params || {};

  // Fetch categories using the custom hook
  const { 
    data: categories = [], 
    isLoading: categoriesLoading, 
    error: categoriesError 
  } = useGlobalCategoryList({ sectionId });
  useNetworkErrorToast(categoriesError);
  useNetworkErrorNavigation(categoriesError);

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  const handleContinue = () => {
    if (selectedCategoryId) {
      // Navigate to the CreateSocial screen with the selected section and category IDs
      navigation.navigate('CreateSocial', { 
        sectionId: sectionId || '',
        categoryId: selectedCategoryId 
      });
    } else {
      // You could show an alert or toast here to prompt user to select a category
      Alert.alert(t('common.notice'), t('categorySelection.pleaseSelectCategory', 'Please select a category to continue'));
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const renderCategoryCard = ({ item, index }: { item: CategoryItem; index: number }) => {
    const isSelected = selectedCategoryId === item.categoryID;
    const defaultImage = require('@/assets/images/placeholder.png');
    const gradientIndex = index % CATEGORY_GRADIENTS.length;
    const [startColor, endColor] = CATEGORY_GRADIENTS[gradientIndex];
    
    return (
      <TouchableOpacity 
        style={[
          styles.categoryCard,
          isSelected && styles.categoryCardSelected
        ]}
        onPress={() => handleSelectCategory(item.categoryID)}
        activeOpacity={0.8}
      >
        {/* Background Image or Gradient */}
        <ImageBackground 
          source={item.thumbnailImageURL ? { uri: item.thumbnailImageURL } : defaultImage}
          style={styles.categoryImage}
          resizeMode="cover"
        >
          {/* Dark overlay for text readability */}
          <View style={styles.imageOverlay} />
          
          {/* Content Container */}
          <View style={styles.contentContainer}>
            {/* Title at the top */}
            <View style={styles.titleSection}>
              <Typography 
                variant="h4" 
                style={styles.categoryTitle}
                numberOfLines={2}
              >
                {item.categoryName}
              </Typography>
            </View>
            
            {/* Category label at the bottom */}
            <View style={styles.bottomSection}>
              <Typography 
                variant="caption" 
                style={styles.categoryLabel}
              >
                CATEGORY
              </Typography>
            </View>
          </View>
        </ImageBackground>

        {/* Selection indicator */}
        {isSelected && (
          <View style={styles.selectedCheckmark}>
            <ResponsiveIcon 
              name="checkmark-circle" 
              size={24} 
              type="icon" 
              color={theme.colors.primary} 
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    container: {
      flex: 1,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.background,
    },
    categoryListContainer: {
      flex: 1,
    },
    categoriesList: {
      padding: theme.spacing.xs,
    },
    categoryCard: {
      width: '47%',
      aspectRatio: 0.9, // Increased height by reducing aspect ratio
      borderRadius: theme.borderRadius.lg,
      marginBottom: theme.spacing.lg,
      marginHorizontal: '1.5%',
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 6,
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: '#FFFFFF',
    },
    categoryCardSelected: {
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 10,
      transform: [{ scale: 1.02 }],
      borderWidth: 3,
      borderColor: theme.colors.primary,
    },
    categoryImage: {
      width: '100%',
      height: '100%',
      flex: 1,
    },
    imageOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.1)', // Dark overlay for text readability
    },
    contentContainer: {
      ...StyleSheet.absoluteFillObject,
      padding: theme.spacing.lg,
      justifyContent: 'space-between',
      flexDirection: 'column',
    },
    titleSection: {
      flex: 1,
      justifyContent: 'flex-start',
      paddingTop: theme.spacing.sm,
    },
    categoryTitle: {
      fontSize: theme.typography.fontSizes.xl,
      fontWeight: '700',
      color: '#FFFFFF',
      textAlign: 'left',
      lineHeight: theme.typography.fontSizes.xl * 1.2,
      textShadowColor: 'rgba(0, 0, 0, 0.5)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
    },
    bottomSection: {
      justifyContent: 'flex-end',
      paddingBottom: theme.spacing.sm,
    },
    categoryLabel: {
      fontSize: theme.typography.fontSizes.xs,
      fontWeight: '600',
      color: '#FFFFFF',
      textTransform: 'uppercase',
      letterSpacing: 1,
      textShadowColor: 'rgba(0, 0, 0, 0.5)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 1,
    },
    selectedCheckmark: {
      position: 'absolute',
      top: theme.spacing.sm,
      right: theme.spacing.sm,
      backgroundColor: theme.colors.background,
      borderRadius: 12,
      overflow: 'hidden',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.lg,
    },
    errorText: {
      textAlign: 'center',
      marginTop: theme.spacing.md,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.xl,
    },
    emptyTitle: {
      marginTop: theme.spacing.lg,
      textAlign: 'center',
      fontWeight: '600',
    },
    emptyText: {
      marginTop: theme.spacing.sm,
      textAlign: 'center',
      opacity: 0.8,
    },
    footer: {
      paddingHorizontal: theme.spacing.lg,
    },
    continueButton: {
      width: '100%',
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title={t('categorySelection.title', 'Select a Category')}
        showBackButton
        onBackPress={handleBack}
        backgroundColor={theme.colors.primary}
        textColor={theme.colors.background}
        statusBarStyle="light-content"
      />

      <View style={styles.container}>
        {categoriesLoading ? (
          <View style={styles.categoryListContainer}>
            <CardGridSkeleton
              numColumns={2}
              numItems={6}
              itemWidth="47%"
              itemHeight={160}
              itemBorderRadius={theme.borderRadius.md}
            />
          </View>
        ) : categoriesError ? (
          <View style={styles.errorContainer}>
            <ResponsiveIcon
              name="alert-circle"
              size={64}
              type="icon"
              color={theme.colors.error}
            />
            <Typography variant="bodyLarge" color={theme.colors.error} style={styles.errorText}>
              {t('common.errorLoading')}
            </Typography>
          </View>
        ) : categories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ResponsiveIcon
              name="folder-open"
              size={80}
              type="icon"
              color={theme.colors.primary}
            />
            <Typography variant="h3" style={styles.emptyTitle}>
              {t('categorySelection.noCategories', 'No Categories Available')}
            </Typography>
            <Typography variant="bodyMedium" style={styles.emptyText}>
              {t('categorySelection.noCategoriesDesc', 'There are no categories for this section yet.')}
            </Typography>
          </View>
        ) : (
          <View style={styles.categoryListContainer}>
            <FlatList
              data={categories as CategoryItem[]}
              renderItem={renderCategoryCard}
              keyExtractor={(item) => item.categoryID}
              numColumns={2}
              contentContainerStyle={styles.categoriesList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Button 
          title={t('common.continue')}
          variant="primary"
          size="medium"
          fullWidth
          onPress={handleContinue}
          disabled={!selectedCategoryId}
          style={styles.continueButton}
        />
      </View>
    </SafeAreaView>
  );
};
