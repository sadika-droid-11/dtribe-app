import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
  Switch,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { showToast } from '../../utils/toast';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useTheme } from '@/theme';
import { Header, Button, RichTextEditor, UserAvatar, Typography } from '@/components';
import type { StackScreenProps } from '@react-navigation/stack';
import { getSafeAreaContainerStyles, useSafeArea, createTypographyStyles } from '@/utils';
import { useAuth } from '@/context';
import { useAddQuestion } from '@/hooks/useAsk';
import { useCurrentLocationAddress, useTypography } from '@/hooks';
import { useNetworkErrorNavigation } from '@/utils/networkErrorHandler';

const { width } = Dimensions.get('window');
const MAX_IMAGES = 5;
const MAX_VIDEO_SIZE = 2 * 1024 * 1024; // 2MB in bytes
const MAX_CONTENT_LENGTH = 300;

interface MediaItem {
  id: string;
  uri: string;
  type: 'image' | 'video';
  size?: number;
  uploading?: boolean;
  uploadProgress?: number;
  uploadedUrl?: string;
}

type Props = StackScreenProps<any, 'CreateAsk'>;

export const CreateAskScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();
  const { state: authState } = useAuth();
  const addQuestionMutation = useAddQuestion();
  const typography = useTypography();
  const { 
    address, 
    getCurrentLocation, 
    loading: locationLoading,
    error: locationError 
  } = useCurrentLocationAddress();
  
  // Handle network errors
  useNetworkErrorNavigation(addQuestionMutation.error);
  useNetworkErrorNavigation(locationError);
  
  const [question, setQuestion] = useState('');
  const [content, setContent] = useState('');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    keyboardAvoidingContainer: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      padding: theme.spacing.lg,
      paddingBottom: theme.spacing.xl * 5, // Extra padding to avoid content being hidden behind fixed buttons
    },
    section: {
      marginBottom: theme.spacing.xl,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    questionInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
      minHeight: 50,
    },
    contentInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
      minHeight: 120,
      textAlignVertical: 'top',
    },
    characterCount: {
      alignSelf: 'flex-end',
      marginTop: theme.spacing.sm,
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
    },
    characterCountWarning: {
      color: theme.colors.warning,
    },
    characterCountError: {
      color: theme.colors.error,
    },
    mediaSection: {
      marginBottom: theme.spacing.lg,
    },
    mediaGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: theme.spacing.md,
    },
    mediaItem: {
      width: (width - theme.spacing.lg * 2 - theme.spacing.md * 2) / 3,
      height: 100,
      marginRight: theme.spacing.md,
      marginBottom: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      overflow: 'hidden',
      position: 'relative',
    },
    mediaImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    mediaVideo: {
      width: '100%',
      height: '100%',
    },
    removeMediaButton: {
      position: 'absolute',
      top: 5,
      right: 5,
      backgroundColor: theme.colors.error,
      borderRadius: 12,
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    addMediaButton: {
      width: (width - theme.spacing.lg * 2 - theme.spacing.md * 2) / 3,
      height: 100,
      borderWidth: 2,
      borderColor: theme.colors.border,
      borderStyle: 'dashed',
      borderRadius: theme.borderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
      marginBottom: theme.spacing.md,
    },
    addMediaText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: theme.spacing.sm,
    },
    mediaCounter: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.sm,
    },
    uploadOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: theme.borderRadius.md,
    },
    uploadProgressText: {
      color: 'white',
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.bold as any,
      marginTop: theme.spacing.xs,
    },
    formattingToolbar: {
      flexDirection: 'row',
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      marginBottom: theme.spacing.md,
    },
    formattingButton: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginRight: theme.spacing.sm,
      borderRadius: theme.borderRadius.sm,
      backgroundColor: theme.colors.background,
    },
    formattingButtonActive: {
      backgroundColor: theme.colors.primary,
    },
    formattingButtonText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
    formattingButtonTextActive: {
      color: '#FFFFFF',
    },
    submitButton: {
      marginBottom: 0,
    },
    videoOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    userInfoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.tertiary,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: theme.colors.secondary,
    },
    userDetails: {
      marginLeft: theme.spacing.md,
      flex: 1,
    },
    userName: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      color: theme.colors.text,
    },
    userHandle: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
    },
    anonymousContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.xl,
      marginTop: theme.spacing.md,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    anonymousText: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      color: theme.colors.text,
    },
    anonymousDescription: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
      maxWidth: width - theme.spacing.xl * 4,
    },
    fixedBottomContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: insets.bottom ? insets.bottom : theme.spacing.lg,
    },
    loadingContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 999,
    },
    loadingText: {
      color: 'white',
      marginTop: theme.spacing.md,
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
  });

  useEffect(() => {
    // Get current location when component mounts
    getCurrentLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaLibraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaLibraryStatus !== 'granted') {
      showToast({
        type: 'error',
        message: t('createAsk.permissionMessage'),
      });
      return false;
    }
    return true;
  };

  const pickMedia = useCallback(async (type: 'image' | 'video') => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    if (type === 'image' && mediaItems.filter(item => item.type === 'image').length >= MAX_IMAGES) {
      showToast({
        type: 'warning',
        message: t('createAsk.maxImagesMessage', { count: MAX_IMAGES }),
      });
      return;
    }

    if (type === 'video' && mediaItems.some(item => item.type === 'video')) {
      showToast({
        type: 'warning',
        message: t('createAsk.maxVideoMessage'),
      });
      return;
    }

    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: type === 'image' ? ImagePicker.MediaTypeOptions.Images : ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: type === 'image' ? 0.8 : 1,
      aspect: type === 'image' ? [4, 3] : undefined,
    };

    const result = await ImagePicker.launchImageLibraryAsync(options);

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      
      // Check video size
      if (type === 'video' && asset.fileSize && asset.fileSize > MAX_VIDEO_SIZE) {
        showToast({
          type: 'error',
          message: t('createAsk.videoSizeMessage'),
        });
        return;
      }

      const newMediaItem: MediaItem = {
        id: Date.now().toString(),
        uri: asset.uri,
        type,
        size: asset.fileSize,
      };

      setMediaItems(prev => [...prev, newMediaItem]);
    }
  }, [mediaItems, t]);

  const removeMedia = useCallback((id: string) => {
    setMediaItems(prev => prev.filter(item => item.id !== id));
  }, []);

  // This is a mock function for uploading media
  // In a real implementation, you'd use something like FormData with fetch or axios
  const uploadMedia = async (mediaItem: MediaItem): Promise<string> => {
    // Update the media item to show it's uploading
    setMediaItems(prev => 
      prev.map(item => 
        item.id === mediaItem.id 
          ? { ...item, uploading: true, uploadProgress: 0 } 
          : item
      )
    );
    
    // Simulate a file upload with progress
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 0.1;
        
        // Update progress in the UI
        setMediaItems(prev => 
          prev.map(item => 
            item.id === mediaItem.id 
              ? { ...item, uploadProgress: Math.min(progress, 1) } 
              : item
          )
        );
        
        if (progress >= 1) {
          clearInterval(interval);
          
          // In a real implementation, this would be the URL returned from your server
          const fakeUploadedUrl = `https://api.example.com/media/${Date.now()}_${mediaItem.id}.${mediaItem.type === 'image' ? 'jpg' : 'mp4'}`;
          
          // Mark the media as uploaded
          setMediaItems(prev => 
            prev.map(item => 
              item.id === mediaItem.id 
                ? { ...item, uploading: false, uploadedUrl: fakeUploadedUrl } 
                : item
            )
          );
          
          resolve(fakeUploadedUrl);
        }
      }, 100);
    });
  };

  const uploadAllMedia = async (): Promise<string[]> => {
    if (mediaItems.length === 0) {
      return [];
    }
    
    setUploadingMedia(true);
    
    try {
      // Upload all media in parallel
      const uploadPromises = mediaItems.map(item => uploadMedia(item));
      const uploadedUrls = await Promise.all(uploadPromises);
      
      return uploadedUrls;
    } catch (error) {
      throw error;
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSubmit = async () => {
    if (!question.trim()) {
      showToast({
        type: 'error',
        message: t('createAsk.questionRequired'),
      });
      return;
    }

    if (content.length > MAX_CONTENT_LENGTH) {
      showToast({
        type: 'error',
        message: t('createAsk.contentTooLong'),
      });
      return;
    }

    // Make sure we have location coordinates
    if (!address) {
      try {
        await getCurrentLocation();
      } catch (error) {
        showToast({
          type: 'error',
          message: t('createAsk.locationErrorMessage'),
        });
        return;
      }
    }

    setIsLoading(true);
    try {
      // Try to get current location if not already available
      if (!address) {
        await getCurrentLocation();
      }
      
      // Extract coordinates - use some default values if still not available
      let latitude = 0;
      let longitude = 0;
      
      // Try to get coordinates from expo location API directly if needed
      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });
        latitude = location.coords.latitude;
        longitude = location.coords.longitude;
      } catch (error) {
        // Use default coordinates (handled above)
      }
      
      // Upload media if needed
      let mediaUrls: string[] = [];
      if (mediaItems.length > 0) {
        try {
          mediaUrls = await uploadAllMedia();
        } catch (error) {
          showToast({
            type: 'error',
            message: t('createAsk.mediaUploadErrorMessage'),
          });
          setIsLoading(false);
          return;
        }
      }
      
      // Call the mutation to add the question
      await addQuestionMutation.mutateAsync({
        title: question,
        question: content,
        latitude,
        longitude, 
        askAnonymous: isAnonymous,
        mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined
      });
      
      showToast({
        type: 'success',
        message: t('createAsk.successMessage'),
      });
      
      // Navigate back after success
      navigation.goBack();
    } catch (error) {
      showToast({
        type: 'error',
        message: t('createAsk.errorMessage'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getCharacterCountStyle = () => {
    const baseStyle = { 
      alignSelf: 'flex-end' as const, 
      marginTop: theme.spacing.sm 
    };
    
    if (content.length > MAX_CONTENT_LENGTH) {
      return { ...baseStyle, color: theme.colors.error };
    }
    if (content.length > MAX_CONTENT_LENGTH * 0.8) {
      return { ...baseStyle, color: theme.colors.warning };
    }
    return { ...baseStyle, color: theme.colors.textSecondary };
  };

  const canAddMedia = mediaItems.filter(item => item.type === 'image').length < MAX_IMAGES || 
                     !mediaItems.some(item => item.type === 'video');

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]} edges={['top', 'left', 'right', 'bottom']}>
      <Header
        title={t('createAsk.title')}
        subtitle={t('createAsk.subtitle')}
        centerAlign
        leftIconType='icon'
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <View style={{ flex: 1 }}>
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* User Info Section */}
            <View style={styles.userInfoContainer}>
              <UserAvatar 
                imageUri={authState.user?.avatar} 
                name={authState.user?.name || 'User'}
                size="small" 
              />
              <View style={styles.userDetails}>
                <Typography variant="h4">{authState.user?.name || 'User'}</Typography>
                <Typography variant="caption">@{authState.user?.id || 'username'}</Typography>
              </View>
            </View>

            {/* Question Section */}
            <View style={styles.section}>
              <Typography variant="h3">{t('createAsk.questionTitle')}</Typography>
              <TextInput
                style={styles.questionInput}
                placeholder={t('createAsk.questionPlaceholder')}
                placeholderTextColor={theme.colors.textSecondary}
                value={question}
                onChangeText={setQuestion}
                multiline
                maxLength={100}
              />
            </View>

            {/* Content Section */}
            <View style={styles.section}>
              <Typography variant="h3">{t('createAsk.contentTitle')}</Typography>
              
              <RichTextEditor
                value={content}
                onChangeText={setContent}
                placeholder={t('createAsk.contentPlaceholder')}
                maxLength={MAX_CONTENT_LENGTH + 50}
                minHeight={120}
              />
              
              <Typography variant="caption" style={getCharacterCountStyle()}>
                {content.length}/{MAX_CONTENT_LENGTH}
              </Typography>
            </View>

            {/* Media Section */}
            <View style={styles.mediaSection}>
              <Typography variant="h3">{t('createAsk.mediaTitle')}</Typography>
              <Typography variant="bodySmall" style={styles.mediaCounter}>
                {t('createAsk.mediaCounter', {
                  images: mediaItems.filter(item => item.type === 'image').length,
                  maxImages: MAX_IMAGES,
                  videos: mediaItems.filter(item => item.type === 'video').length,
                  maxVideos: 1,
                })}
              </Typography>
              
              <View style={styles.mediaGrid}>
                {mediaItems.map((item) => (
                  <View key={item.id} style={styles.mediaItem}>
                    {item.type === 'image' ? (
                      <Image source={{ uri: item.uri }} style={styles.mediaImage} />
                    ) : (
                      <View>
                        <VideoView
                          style={styles.mediaVideo}
                          player={useVideoPlayer({ uri: item.uri })}
                          nativeControls={false}
                          contentFit="cover"
                        />
                        <View style={styles.videoOverlay}>
                          <Ionicons name="play-circle" size={32} color="white" />
                        </View>
                      </View>
                    )}
                    
                    {/* Upload overlay for media that's currently uploading */}
                    {item.uploading && (
                      <View style={styles.uploadOverlay}>
                        <ActivityIndicator size="small" color="white" />
                        <Typography variant="caption" style={styles.uploadProgressText}>
                          {Math.round((item.uploadProgress || 0) * 100)}%
                        </Typography>
                      </View>
                    )}
                    
                    {/* Only show remove button if not currently uploading */}
                    {!item.uploading && (
                      <TouchableOpacity
                        style={styles.removeMediaButton}
                        onPress={() => removeMedia(item.id)}
                      >
                        <Ionicons name="close" size={16} color="white" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
                
                {canAddMedia && (
                  <TouchableOpacity
                    style={styles.addMediaButton}
                    onPress={() => {
                      // For media selection, we'll directly show the options for simplicity
                      showToast({
                        type: 'info',
                        message: t('createAsk.selectMediaMessage'),
                        duration: 3000,
                      });
                      
                      // After showing the toast, we'll open the image picker directly
                      setTimeout(() => {
                        pickMedia('image');
                      }, 500);
                    }}
                    disabled={uploadingMedia}
                  >
                    <Ionicons name="add" size={32} color={theme.colors.textSecondary} />
                    <Typography variant="caption" style={styles.addMediaText}>{t('createAsk.addMedia')}</Typography>
                  </TouchableOpacity>
                )}
              </View>
            </View>
            
            {/* Anonymous Toggle */}
            <View style={styles.anonymousContainer}>
              <View style={{ flex: 1 }}>
                <Typography variant="labelLarge">{t('createAsk.askAnonymously')}</Typography>
                <Typography variant="bodySmall" style={styles.anonymousDescription}>{t('createAsk.askAnonymouslyDesc')}</Typography>
              </View>
              <Switch
                value={isAnonymous}
                onValueChange={setIsAnonymous}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={Platform.OS === 'ios' ? undefined : (isAnonymous ? theme.colors.primary : theme.colors.background)}
                ios_backgroundColor={theme.colors.border}
              />
            </View>
            
            {/* Extra space at the bottom for scrolling above the fixed buttons */}
                        <Button
              title={t('createAsk.submitButton')}
              onPress={handleSubmit}
              loading={isLoading || uploadingMedia}
              style={styles.submitButton}
              disabled={isLoading || uploadingMedia || !question.trim()}
            />
          </ScrollView>
          
          {/* Global loading overlay */}
          {(isLoading || uploadingMedia) && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="white" />
              <Typography 
                variant="labelLarge" 
                color="white"
                style={styles.loadingText}
              >
                {uploadingMedia 
                  ? t('createAsk.uploadingMedia') 
                  : t('createAsk.submittingQuestion')}
              </Typography>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
