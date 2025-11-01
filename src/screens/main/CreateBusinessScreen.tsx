import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Image,
  TextInput,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, Header, Input, Button } from '@/components';
import { useTheme } from '@/theme';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';
import { getSafeAreaContainerStyles, useSafeArea } from '@/utils';
import * as ImagePicker from 'expo-image-picker';

type CreateBusinessScreenNavigationProp = StackNavigationProp<MainStackParamList, 'CreateBusiness'>;

interface Props {
  navigation: CreateBusinessScreenNavigationProp;
}

export const CreateBusinessScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();
  
  // Form state
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!businessName.trim()) {
      newErrors.businessName = t('createBusiness.validation.nameRequired');
    } else if (businessName.trim().length < 2) {
      newErrors.businessName = t('createBusiness.validation.nameMinLength');
    }

    if (!description.trim()) {
      newErrors.description = t('createBusiness.validation.descriptionRequired');
    } else if (description.trim().length < 10) {
      newErrors.description = t('createBusiness.validation.descriptionMinLength');
    }

    if (!category) {
      newErrors.category = t('createBusiness.validation.categoryRequired');
    }

    if (!phone.trim()) {
      newErrors.phone = t('createBusiness.validation.phoneRequired');
    } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(phone.trim())) {
      newErrors.phone = t('createBusiness.validation.phoneInvalid');
    }

    if (email.trim() && !/\S+@\S+\.\S+/.test(email.trim())) {
      newErrors.email = t('createBusiness.validation.emailInvalid');
    }

    if (website.trim() && !/^https?:\/\/.+\..+/.test(website.trim())) {
      newErrors.website = t('createBusiness.validation.websiteInvalid');
    }

    if (!address.trim()) {
      newErrors.address = t('createBusiness.validation.addressRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleAddImages = async () => {
    try {
      // Request permission to access media library
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert(
          t('createBusiness.permission.title'),
          t('createBusiness.permission.message')
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        aspect: [16, 9],
        selectionLimit: 10,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map(asset => asset.uri);
        setSelectedImages(prev => [...prev, ...newImages]);
      }
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('createBusiness.imagePickerError')
      );
    }
  };

  const handleCameraPress = async () => {
    try {
      // Request permission to access camera
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert(
          t('createBusiness.permission.title'),
          t('createBusiness.permission.cameraMessage')
        );
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        aspect: [16, 9],
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setSelectedImages(prev => [...prev, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('createBusiness.cameraError')
      );
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleContinue = () => {
    if (validateForm()) {
      handleCreateBusiness();
    }
  };

  const handleCreateBusiness = async () => {
    try {
      setLoading(true);
      
      // Here you would typically call your API to create the business
      // const businessData = {
      //   name: businessName,
      //   description,
      //   category,
      //   phone,
      //   email,
      //   website,
      //   address,
      //   images: selectedImages
      // };
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        t('createBusiness.success.title'),
        t('createBusiness.success.message'),
        [
          {
            text: t('createBusiness.success.ok'),
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      Alert.alert(
        t('createBusiness.error.title'),
        t('createBusiness.error.createFailed')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    // TODO: Navigate to next step without images
    Alert.alert(
      t('createBusiness.skip.title'),
      t('createBusiness.skip.message')
    );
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
      elevation: 4,
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    contentContainer: {
      flex: 1,
      padding: theme.spacing.lg,
    },
    imageUploadContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.xl,
      marginTop: theme.spacing.xl,
      marginBottom: theme.spacing.xl,
      paddingVertical: theme.spacing.xl * 2,
      paddingHorizontal: theme.spacing.lg,
      borderWidth: 2,
      borderColor: theme.colors.border,
      borderStyle: 'dashed',
      minHeight: 400,
    },
    cloudIconContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.colors.background,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
      elevation: 2,
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    addImagesText: {
      marginBottom: theme.spacing.md,
      fontWeight: '600',
      textAlign: 'center',
      fontSize: theme.typography.fontSizes.lg,
      color: theme.colors.text,
    },
    instructionText: {
      textAlign: 'center',
      marginBottom: theme.spacing.xl,
      lineHeight: 20,
      color: theme.colors.textSecondary,
    },
    actionButtonsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: theme.spacing.md,
      marginTop: theme.spacing.lg,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.background,
      minWidth: 100,
      justifyContent: 'center',
    },
    actionButtonText: {
      marginLeft: theme.spacing.xs,
      color: theme.colors.primary,
      fontWeight: '500',
    },
    bottomContainer: {
      paddingTop: theme.spacing.lg,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    continueButton: {
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    continueButtonDisabled: {
      backgroundColor: theme.colors.surface,
    },
    continueButtonText: {
      color: theme.colors.background,
      fontWeight: '600',
    },
    skipButton: {
      paddingVertical: theme.spacing.sm,
      alignItems: 'center',
    },
    skipButtonText: {
      color: theme.colors.textSecondary,
    },
    selectedImagesContainer: {
      marginTop: theme.spacing.lg,
      marginBottom: theme.spacing.md,
    },
    selectedImagesTitle: {
      marginBottom: theme.spacing.md,
      fontWeight: '600',
    },
    selectedImagesList: {
      paddingBottom: theme.spacing.md,
    },
    selectedImagesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      paddingBottom: theme.spacing.md,
    },
    selectedImageContainer: {
      position: 'relative',
      marginRight: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
    },
    selectedImage: {
      width: 80,
      height: 80,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.surface,
    },
    removeImageButton: {
      position: 'absolute',
      top: -8,
      right: -8,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.colors.error,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 2,
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
    },
    imagesWithContentContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.xl,
      padding: theme.spacing.lg,
      marginTop: theme.spacing.xl,
      marginBottom: theme.spacing.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    addMoreButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.borderRadius.md,
      borderWidth: 2,
      borderColor: theme.colors.primary,
      borderStyle: 'dashed',
      backgroundColor: theme.colors.background,
      marginTop: theme.spacing.md,
    },
    addMoreButtonText: {
      marginLeft: theme.spacing.sm,
      color: theme.colors.primary,
      fontWeight: '500',
    },
    formContainer: {
      padding: theme.spacing.md,
    },
    sectionTitle: {
      marginBottom: theme.spacing.lg,
      marginTop: theme.spacing.lg,
      fontWeight: '600',
      color: theme.colors.text,
    },
    inputContainer: {
      marginBottom: theme.spacing.md,
    },
    inputLabel: {
      marginBottom: theme.spacing.xs,
      fontWeight: '500',
      color: theme.colors.text,
    },
    textInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      fontSize: 16,
      backgroundColor: theme.colors.background,
      color: theme.colors.text,
    },
    textArea: {
      minHeight: 100,
      textAlignVertical: 'top',
    },
    inputError: {
      borderColor: theme.colors.error,
    },
    errorText: {
      marginTop: theme.spacing.xs,
      color: theme.colors.error,
    },
    dropdownInput: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dropdownText: {
      flex: 1,
    },
    createButton: {
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      alignItems: 'center',
      marginTop: theme.spacing.lg,
    },
    createButtonDisabled: {
      backgroundColor: theme.colors.surface,
    },
    createButtonText: {
      color: theme.colors.background,
      fontWeight: '600',
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
  });

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]} edges={['bottom', 'top']}>
      <StatusBar 
        barStyle="dark-content"
        backgroundColor={theme.colors.primary}
        translucent={false}
      />
      
      <View style={styles.headerContainer}>
        <Header
          title={t('createBusiness.title')}
          subtitle={t('createBusiness.subtitle')}
          centerAlign
          leftIcon="arrow-back"
          leftIconType="icon"
          onLeftPress={handleBackPress}
          leftIconColor={theme.colors.background}
          titleColor={theme.colors.background}
          subtitleColor={theme.colors.background}
        />
      </View>

      <ScrollView 
        style={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Business Information Form */}
        <View style={styles.formContainer}>
          <Typography variant="h2" style={styles.sectionTitle}>
            {t('createBusiness.businessInfo')}
          </Typography>

          {/* Business Name */}
          <View style={styles.inputContainer}>
            <Typography variant="labelMedium" style={styles.inputLabel}>
              {t('createBusiness.businessName')} *
            </Typography>
            <TextInput
              style={[
                styles.textInput,
                errors.businessName && styles.inputError
              ]}
              placeholder={t('createBusiness.businessNamePlaceholder')}
              value={businessName}
              onChangeText={setBusinessName}
              autoCapitalize="words"
              returnKeyType="next"
            />
            {errors.businessName && (
              <Typography variant="bodySmall" style={styles.errorText}>
                {errors.businessName}
              </Typography>
            )}
          </View>

          {/* Description */}
          <View style={styles.inputContainer}>
            <Typography variant="labelMedium" style={styles.inputLabel}>
              {t('createBusiness.description')} *
            </Typography>
            <TextInput
              style={[
                styles.textInput,
                styles.textArea,
                errors.description && styles.inputError
              ]}
              placeholder={t('createBusiness.descriptionPlaceholder')}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            {errors.description && (
              <Typography variant="bodySmall" style={styles.errorText}>
                {errors.description}
              </Typography>
            )}
          </View>

          {/* Category */}
          <View style={styles.inputContainer}>
            <Typography variant="labelMedium" style={styles.inputLabel}>
              {t('createBusiness.category')} *
            </Typography>
            <TouchableOpacity
              style={[
                styles.textInput,
                styles.dropdownInput,
                errors.category && styles.inputError
              ]}
              onPress={() => {
                // TODO: Implement category picker
                Alert.alert('Category', 'Category picker will be implemented');
              }}
            >
              <Typography 
                variant="bodyMedium" 
                style={[
                  styles.dropdownText,
                  !category && { color: theme.colors.textSecondary }
                ]}
              >
                {category || t('createBusiness.categoryPlaceholder')}
              </Typography>
              <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
            {errors.category && (
              <Typography variant="bodySmall" style={styles.errorText}>
                {errors.category}
              </Typography>
            )}
          </View>

          {/* Contact Information */}
          <Typography variant="h3" style={styles.sectionTitle}>
            {t('createBusiness.contactInfo')}
          </Typography>

          {/* Phone */}
          <View style={styles.inputContainer}>
            <Typography variant="labelMedium" style={styles.inputLabel}>
              {t('createBusiness.phone')} *
            </Typography>
            <TextInput
              style={[
                styles.textInput,
                errors.phone && styles.inputError
              ]}
              placeholder={t('createBusiness.phonePlaceholder')}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              returnKeyType="next"
            />
            {errors.phone && (
              <Typography variant="bodySmall" style={styles.errorText}>
                {errors.phone}
              </Typography>
            )}
          </View>

          {/* Email */}
          <View style={styles.inputContainer}>
            <Typography variant="labelMedium" style={styles.inputLabel}>
              {t('createBusiness.email')}
            </Typography>
            <TextInput
              style={[
                styles.textInput,
                errors.email && styles.inputError
              ]}
              placeholder={t('createBusiness.emailPlaceholder')}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
            />
            {errors.email && (
              <Typography variant="bodySmall" style={styles.errorText}>
                {errors.email}
              </Typography>
            )}
          </View>

          {/* Website */}
          <View style={styles.inputContainer}>
            <Typography variant="labelMedium" style={styles.inputLabel}>
              {t('createBusiness.website')}
            </Typography>
            <TextInput
              style={[
                styles.textInput,
                errors.website && styles.inputError
              ]}
              placeholder={t('createBusiness.websitePlaceholder')}
              value={website}
              onChangeText={setWebsite}
              keyboardType="url"
              autoCapitalize="none"
              returnKeyType="next"
            />
            {errors.website && (
              <Typography variant="bodySmall" style={styles.errorText}>
                {errors.website}
              </Typography>
            )}
          </View>

          {/* Address */}
          <View style={styles.inputContainer}>
            <Typography variant="labelMedium" style={styles.inputLabel}>
              {t('createBusiness.address')} *
            </Typography>
            <TextInput
              style={[
                styles.textInput,
                errors.address && styles.inputError
              ]}
              placeholder={t('createBusiness.addressPlaceholder')}
              value={address}
              onChangeText={setAddress}
              autoCapitalize="words"
              returnKeyType="done"
            />
            {errors.address && (
              <Typography variant="bodySmall" style={styles.errorText}>
                {errors.address}
              </Typography>
            )}
          </View>

          {/* Business Images Section */}
          <Typography variant="h3" style={styles.sectionTitle}>
            {t('createBusiness.images')}
          </Typography>

          {selectedImages.length === 0 ? (
            // Empty state - show upload area
            <View style={styles.imageUploadContainer}>
              <View style={styles.cloudIconContainer}>
                <Ionicons 
                  name="cloud-upload-outline" 
                  size={40} 
                  color={theme.colors.primary} 
                />
              </View>
              
              <Typography variant="h4" style={styles.addImagesText}>
                {t('createBusiness.addImages')}
              </Typography>
              
              <Typography variant="bodyMedium" style={styles.instructionText}>
                {t('createBusiness.addImagesInstruction')}
              </Typography>

              <View style={styles.actionButtonsContainer}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={handleAddImages}
                  accessibilityRole="button"
                  accessibilityLabel={t('createBusiness.selectFromGallery')}
                >
                  <Ionicons name="images-outline" size={20} color={theme.colors.primary} />
                  <Typography variant="labelMedium" style={styles.actionButtonText}>
                    {t('createBusiness.gallery')}
                  </Typography>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={handleCameraPress}
                  accessibilityRole="button"
                  accessibilityLabel={t('createBusiness.takePhoto')}
                >
                  <Ionicons name="camera-outline" size={20} color={theme.colors.primary} />
                  <Typography variant="labelMedium" style={styles.actionButtonText}>
                    {t('createBusiness.camera')}
                  </Typography>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            // Show selected images
            <View style={styles.imagesWithContentContainer}>
              <Typography variant="h4" style={styles.selectedImagesTitle}>
                {t('createBusiness.selectedImages', { count: selectedImages.length })}
              </Typography>
              
              <View style={styles.selectedImagesGrid}>
                {selectedImages.map((imageUri, index) => (
                  <View 
                    key={`${imageUri}-${index}`} 
                    style={styles.selectedImageContainer}
                  >
                    <Image source={{ uri: imageUri }} style={styles.selectedImage} />
                    <TouchableOpacity 
                      style={styles.removeImageButton}
                      onPress={() => handleRemoveImage(index)}
                      accessibilityRole="button"
                      accessibilityLabel={t('createBusiness.removeImage')}
                    >
                      <Ionicons name="close" size={16} color={theme.colors.background} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              <TouchableOpacity 
                style={styles.addMoreButton}
                onPress={handleAddImages}
                accessibilityRole="button"
                accessibilityLabel={t('createBusiness.addMoreImages')}
              >
                <Ionicons name="add" size={20} color={theme.colors.primary} />
                <Typography variant="labelMedium" style={styles.addMoreButtonText}>
                  {t('createBusiness.addMore')}
                </Typography>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Create Business Button */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity 
            style={[
              styles.createButton,
              loading && styles.createButtonDisabled
            ]}
            onPress={handleContinue}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel={t('createBusiness.createButton')}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <Typography variant="labelLarge" style={styles.createButtonText}>
                  {t('createBusiness.creating')}
                </Typography>
              </View>
            ) : (
              <Typography variant="labelLarge" style={styles.createButtonText}>
                {t('createBusiness.createButton')}
              </Typography>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};