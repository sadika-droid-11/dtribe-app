import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  FlatList,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Typography, 
  ResponsiveIcon, 
  ScreenHeader, 
  Button,
  PictureUploader,
  UserAvatar,
  BottomSheet,
  Input,
} from '@/components';
import { useTheme } from '@/theme';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';
import { useAuth } from '@/context';
import { useCurrentLocationAddress } from '@/hooks/useReverseGeocode';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { socialService, AddSocialPostRequest } from '@/services';
import { useGlobalCategoryList, CategoryItem } from '@/hooks/useGlobal';

type CreateSocialScreenRouteProp = RouteProp<MainStackParamList, 'CreateSocial'>;
type CreateSocialScreenNavigationProp = StackNavigationProp<MainStackParamList, 'CreateSocial'>;

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MediaItem {
  uri: string;
  type: 'image' | 'video';
}

export const CreateSocialScreen: React.FC = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const route = useRoute<CreateSocialScreenRouteProp>();
  const navigation = useNavigation<CreateSocialScreenNavigationProp>();
  const { state: authState } = useAuth();
  
  // Get the section ID from route params
  const { sectionId, categoryId: routeCategoryId } = route.params;
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState('');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [coordinates, setCoordinates] = useState<{latitude: number, longitude: number}>({
    latitude: 0,
    longitude: 0
  });
  
  // Form validation errors
  const [titleError, setTitleError] = useState<string>('');
  const [categoryError, setCategoryError] = useState<string>('');
  const [tagError, setTagError] = useState<string>('');
  
  // Category state
  const [categoryId, setCategoryId] = useState<string>(routeCategoryId || '');
  const [selectedCategoryName, setSelectedCategoryName] = useState<string>('');
  const [isCategoryBottomSheetVisible, setIsCategoryBottomSheetVisible] = useState<boolean>(false);
  
  // Fetch categories using the custom hook
  const { 
    data: categories = [], 
    isLoading: categoriesLoading, 
    error: categoriesError 
  } = useGlobalCategoryList({ sectionId, enabled: true });
  
  // Location state
  const {
    address: locationAddress,
    loading: locationLoading,
    getCurrentLocation,
  } = useCurrentLocationAddress();
  
  // Custom getCurrentLocation wrapper to also store coordinates
  const handleGetCurrentLocation = async () => {
    try {
      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Store coordinates
      setCoordinates({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      // Call the original getCurrentLocation to get address
      getCurrentLocation();
    } catch (error) {
      Alert.alert(
        t('common.error', 'Error'),
        t('createSocial.locationError', 'Failed to get your location.')
      );
    }
  };
  
  // Get current location on component mount
  useEffect(() => {
    handleGetCurrentLocation();
  }, []);

  // Handle back button press
  const handleBack = () => {
    navigation.goBack();
  };

  // Category selection handlers
  const handleOpenCategoryBottomSheet = () => {
    setIsCategoryBottomSheetVisible(true);
  };

  const handleCloseCategoryBottomSheet = () => {
    setIsCategoryBottomSheetVisible(false);
  };

  const handleSelectCategory = (category: CategoryItem) => {
    setCategoryId(category.categoryID);
    setSelectedCategoryName(category.categoryName);
    setCategoryError(''); // Clear any category error
    handleCloseCategoryBottomSheet();
  };

  // Find category name when categoryId is available from route params
  useEffect(() => {
    if (routeCategoryId && categories.length > 0) {
      const category = categories.find(cat => cat.categoryID === routeCategoryId);
      if (category) {
        setSelectedCategoryName(category.categoryName);
      }
    }
  }, [routeCategoryId, categories]);

  // Add a tag
  const handleAddTag = () => {
    if (!currentTag.trim()) {
      setTagError(t('createSocial.errorEmptyTag', 'Tag cannot be empty'));
      return;
    }
    
    if (tags.includes(currentTag.trim())) {
      setTagError(t('createSocial.errorDuplicateTag', 'Tag already exists'));
      return;
    }
    
    setTagError('');
    setTags([...tags, currentTag.trim()]);
    setCurrentTag('');
  };

  // Remove a tag
  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // Add media (image or video)
  const handleAddMedia = async (type: 'image' | 'video') => {
    try {
      let mediaType = type === 'image' 
        ? ImagePicker.MediaTypeOptions.Images 
        : ImagePicker.MediaTypeOptions.Videos;
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: mediaType,
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newMedia: MediaItem = {
          uri: result.assets[0].uri,
          type: type
        };
        setMedia([...media, newMedia]);
      }
    } catch (error) {
      Alert.alert(
        t('common.error', 'Error'),
        t('common.errorLoading', 'Failed to load media. Please try again.')
      );
    }
  };

  // Remove media
  const handleRemoveMedia = (index: number) => {
    const updatedMedia = [...media];
    updatedMedia.splice(index, 1);
    setMedia(updatedMedia);
  };

  // State for submission loading
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle post submission
  const handleSubmit = async () => {
    // Clear previous errors
    setTitleError('');
    setCategoryError('');
    
    // Validate inputs
    let isValid = true;
    
    if (!title.trim()) {
      setTitleError(t('createSocial.errorNoTitle', 'Please enter a title for your post'));
      isValid = false;
    }

    if (!categoryId) {
      setCategoryError(t('createSocial.errorNoCategory', 'Please select a category'));
      isValid = false;
    }
    
    if (!isValid) {
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Use stored coordinates
      const { latitude, longitude } = coordinates;
      
      // Convert tags array to comma-separated string
      const hasTags = tags.join(',');

      // Prepare API request data
      const requestData: AddSocialPostRequest = {
        categoryId: categoryId,
        title: title.trim(),
        description: content.trim(),
        latitude: latitude,
        longitude: longitude,
        hasTags: hasTags,
      };
      // Make API call
      const response = await socialService.createPost(requestData);
            
      // Show success message
      Alert.alert(
        t('common.success', 'Success'),
        t('createSocial.successMessage', 'Your post has been created successfully!'),
        [
          {
            text: t('common.ok', 'OK'),
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      Alert.alert(
        t('common.error', 'Error'),
        error instanceof Error 
          ? error.message 
          : 'Failed to create post. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      padding: theme.spacing.md,
      paddingBottom: theme.spacing.xl * 2,
    },
    section: {
      marginBottom: theme.spacing.lg,
      backgroundColor: 'white',
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 2,
    },
    sectionTitle: {
      marginBottom: theme.spacing.md,
      fontSize: theme.typography.fontSizes.md,
      fontWeight: '600',
      flex: 1,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    username: {
      fontWeight: '600',
      marginLeft: theme.spacing.md,
      fontSize: theme.typography.fontSizes.sm,
    },
    contentInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      minHeight: 120,
      padding: theme.spacing.md,
      fontSize: theme.typography.fontSizes.md,
      textAlignVertical: 'top',
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      height: 44,

    },
    lastInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
    },
    infoIcon: {
      marginRight: theme.spacing.md,
    },
    infoText: {
      flex: 1,
      color: theme.colors.textSecondary,
    },
    infoAction: {
      marginLeft: theme.spacing.sm,
    },
    mediaSection: {
      marginBottom: theme.spacing.lg,
    },
    mediaButtons: {
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    mediaButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primary,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      width: '100%',
    },
    mediaButtonText: {
      color: theme.colors.background,
      marginLeft: theme.spacing.xs,
    },
    mediaPreviewContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: theme.spacing.md,
    },
    mediaPreview: {
      width: 90,
      height: 90,
      borderRadius: theme.borderRadius.sm,
      margin: theme.spacing.xs,
    },
    mediaOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.3)',
      borderRadius: theme.borderRadius.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },
    removeMediaButton: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: 'rgba(0,0,0,0.6)',
      borderRadius: 12,
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    tagContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: theme.spacing.sm,
    },
    tagInput: {
      marginBottom: theme.spacing.md,
    },
    tagInputField: {
      flex: 1,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    tagAddButton: {
      backgroundColor: theme.colors.primary,
      width: 30,
      height: 30,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'absolute',
      right: 10,
      top: 5,
    },
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      marginRight: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    tagText: {
      marginRight: theme.spacing.xs,
      fontSize: theme.typography.fontSizes.sm,
    },
    categoryItemContainer: {
      padding: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      marginHorizontal: theme.spacing.md,
    },
    selectedCategoryItem: {
      backgroundColor: theme.colors.surface,
    },
    categoryName: {
      marginLeft: theme.spacing.md,
      flex: 1,
    },
    categoryBottomSheetContent: {
      flex: 1,
    },
    categoryBottomSheetTitle: {
      textAlign: 'center',
      fontWeight: '600',
      fontSize: theme.typography.fontSizes.lg,
      marginBottom: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.xl,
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
    submitButton: {
      //marginTop: theme.spacing.md,
      //marginBottom: theme.spacing.md,
    },
    videoIndicator: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      marginLeft: -15,
      marginTop: -15,
      backgroundColor: 'rgba(0,0,0,0.5)',
      borderRadius: 15,
      width: 30,
      height: 30,
      justifyContent: 'center',
      alignItems: 'center',
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.sm,
      marginTop: -theme.spacing.sm,
      marginBottom: theme.spacing.sm,
    },
    actionButtonText: {
      color: theme.colors.primary,
      marginRight: theme.spacing.xs,
      fontSize: theme.typography.fontSizes.sm,
    },
    uploadButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    uploadButtonContainer: {
      position: 'relative',
      width: '100%',
    },
    uploadButtonIcon: {
      position: 'absolute',
      left: theme.spacing.md,
      zIndex: 1,
    },
    inputRightIcon: {
      position: 'absolute', 
      right: 16, 
      top: 35,
      height: 44,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 10,
    },
    inputActionIcon: {
      position: 'absolute', 
      right: 16, 
      top: 35,
      height: 44,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 10,
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title={t('createSocial.title', 'Create Post')}
        showBackButton
        onBackPress={handleBack}
        backgroundColor={theme.colors.primary}
        textColor={theme.colors.background}
        statusBarStyle="dark-content"
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* User Info (Pre-populated) */}
          <View style={styles.section}>
            <View style={styles.userInfo}>
              <UserAvatar size="small" name={authState.user?.name || 'Unknown User'} />
              <Typography variant="bodyMedium" style={styles.username}>
                {authState.user?.name || t('common.unknown', 'Unknown User')}
              </Typography>
            </View>

            {/* Post Title */}
              <Input
                label={t('createSocial.titleLabel', 'Post Title')}
                placeholder={t('createSocial.titlePlaceholder', 'Enter your post title')}
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (text.trim()) setTitleError('');
                }}
                leftIcon="document-text"
                showClearIcon={true}
                error={titleError}
              />            
              
              {/* Description */}
              <Input
                label={t('createSocial.contentLabel', 'Content')}
                placeholder={t('createSocial.contentPlaceholder', 'Write your post here...')}
                multiline
                numberOfLines={5}
                value={content}
                onChangeText={setContent}
                leftIcon="create"
                showClearIcon={true}
              />
          </View>

          {/* Media Attachments */}
          {/* <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Typography variant="bodyMedium" style={styles.sectionTitle}>
                Add Image or Video
              </Typography>
              <ResponsiveIcon name="camera" size={20} color={theme.colors.primary} />
            </View>
            
            <View style={styles.mediaButtons}>
              <Button
                title="Upload Media"
                variant="primary"
                size="medium"
                onPress={() => handleAddMedia('image')}
                fullWidth
              />
            </View>

            {media.length > 0 && (
              <View style={styles.mediaPreviewContainer}>
                {media.map((item, index) => (
                  <View key={index} style={{ position: 'relative' }}>
                    <Image source={{ uri: item.uri }} style={styles.mediaPreview} />
                    {item.type === 'video' && (
                      <View style={styles.videoIndicator}>
                        <ResponsiveIcon name="play-circle" size={24} color="#ffffff" />
                      </View>
                    )}
                    <TouchableOpacity 
                      style={styles.removeMediaButton}
                      onPress={() => handleRemoveMedia(index)}
                    >
                      <ResponsiveIcon name="close" size={14} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View> */}

          {/* Location */}
          <View style={styles.section}>
            <View style={{ position: 'relative', marginBottom: theme.spacing.md }}>
              <TouchableOpacity 
                activeOpacity={0.7}
                onPress={handleGetCurrentLocation}
                style={{ width: '100%' }}
              >
                <Input
                  label={t('createSocial.locationLabel', 'Location')}
                  placeholder={t('createSocial.noLocation', 'Add your location')}
                  value={locationLoading 
                    ? t('common.loading', 'Finding location...') 
                    : locationAddress?.formattedAddress || ""}
                  editable={false}
                  leftIcon="location"
                  showClearIcon={false}
                />
                <View style={styles.inputRightIcon}>
                  <ResponsiveIcon name="refresh" type='icon' size={20} color={theme.colors.primary} />
                </View>
              </TouchableOpacity>
            </View>

            <View style={{ position: 'relative', marginBottom: theme.spacing.md }}>
              <TouchableOpacity 
                activeOpacity={0.7}
                onPress={handleOpenCategoryBottomSheet}
                style={{ width: '100%' }}
              >
                <Input
                  label={t('createSocial.categoryLabel', 'Category')}
                  placeholder={t('createSocial.selectCategory', 'Select a category')}
                  value={selectedCategoryName}
                  editable={false}
                  leftIcon="grid-outline"
                  showClearIcon={false}
                  error={categoryError}
                />
                <View style={styles.inputRightIcon}>
                  <ResponsiveIcon name="chevron-forward" type='icon' size={20} color={theme.colors.primary} />
                </View>
              </TouchableOpacity>
            </View>

            <View style={{ position: 'relative', marginBottom: theme.spacing.md }}>
              <Input
                label={t('createSocial.tagsLabel', 'Tags')}
                placeholder={t('createSocial.tagsPlaceholder', 'Add tags (press + to add)')}
                value={currentTag}
                onChangeText={(text) => {
                  setCurrentTag(text);
                  setTagError('');
                }}
                onSubmitEditing={handleAddTag}
                leftIcon="pricetag"
                showClearIcon={true}
                error={tagError}
              />
          <TouchableOpacity 
                style={styles.inputActionIcon}
                onPress={handleAddTag}
                disabled={!currentTag.trim()}
              >
                <ResponsiveIcon 
                  name="add-circle" 
                  type='icon' 
                  size={20} 
                  color={!currentTag.trim() ? theme.colors.textSecondary : theme.colors.primary} 
                />
              </TouchableOpacity>
            </View>

            <View style={styles.tagContainer}>
              {tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Typography style={styles.tagText}>#{tag}</Typography>
                  <TouchableOpacity onPress={() => handleRemoveTag(tag)}>
                    <ResponsiveIcon name="close-circle" type='icon' size={12} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              ))}
              {tags.length === 0 && (
                <Typography variant="bodySmall" color={theme.colors.textSecondary}>
                  {t('createSocial.noTags', 'No tags added yet')}
                </Typography>
              )}
            </View>
          </View>
          {/* Submit Button */}
          <Button
            title={isSubmitting ? t('common.submitting', 'Submitting...') : t('createSocial.submit', 'Create Post')}
            onPress={handleSubmit}
            variant="primary"
            size="medium"
            fullWidth
            style={styles.submitButton}
            disabled={isSubmitting}
            loading={isSubmitting}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Category Bottom Sheet */}
      <BottomSheet
        isVisible={isCategoryBottomSheetVisible}
        onClose={handleCloseCategoryBottomSheet}
        title={t('categorySelection.title', 'Select a Category')}
        height={SCREEN_HEIGHT * 0.7}
        showHandle={true}
        enableSwipeDown={true}
      >
        <View style={styles.categoryBottomSheetContent}>
          {categoriesLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Typography variant="bodyMedium" style={{ marginTop: theme.spacing.md }}>
                {t('common.loading', 'Loading categories...')}
              </Typography>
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
                {t('common.errorLoading', 'Error loading categories')}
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
            <FlatList
              data={categories}
              keyExtractor={(item) => item.categoryID}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryItemContainer,
                    categoryId === item.categoryID && styles.selectedCategoryItem
                  ]}
                  onPress={() => handleSelectCategory(item)}
                >
                  {item.thumbnailImageURL ? (
                    <Image 
                      source={{ uri: item.thumbnailImageURL }} 
                      style={{ width: 40, height: 40, borderRadius: 20 }} 
                    />
                  ) : (
                    <ResponsiveIcon
                      name="folder"
                      size={20}
                      type="icon"
                      color={theme.colors.primary}
                    />
                  )}
                  <Typography variant="bodyMedium" style={styles.categoryName}>
                    {item.categoryName}
                  </Typography>
                  {categoryId === item.categoryID && (
                    <ResponsiveIcon
                      name="checkmark-circle"
                      size={24}
                      type="icon"
                      color={theme.colors.primary}
                    />
                  )}
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
};
