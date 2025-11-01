import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, ResponsiveIcon, Button, ScreenHeader, CardGridSkeleton } from '@/components';
import { useTheme } from '@/theme';
import { useGlobalSectionList } from '@/hooks';
import { useNetworkErrorToast } from '@/utils/networkErrorToast';
import { useNetworkErrorNavigation } from '@/utils/networkErrorHandler';
import { SectionItem } from '@/services';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '@/types/navigation';
import { API_BASE_URL } from '@/constants/config';

type SectionSelectionScreenNavigationProp = StackNavigationProp<
  MainStackParamList,
  'SectionSelection'
>;

interface Props {
  navigation: SectionSelectionScreenNavigationProp;
}

export const SectionSelectionScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme, isDark } = useTheme();
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');

  // Fetch sections data from the API - same hook used in HomeScreen
  const { 
    data: sections, 
    isLoading: sectionsLoading, 
    error: sectionsError 
  } = useGlobalSectionList();
  useNetworkErrorToast(sectionsError);
  useNetworkErrorNavigation(sectionsError);

  // Function to safely convert any value to a URI string
  const safeUriString = (value: any): string => {
    if (value === null || value === undefined) return '';
    return typeof value === 'string' ? value : String(value);
  };

  // Function to check if we should show default icon
  const shouldShowDefaultIcon = (imageURL: string | undefined | null) => {
    // First handle nullish values
    if (imageURL === null || imageURL === undefined) return true;
    
    // Check if it's a non-string type
    if (typeof imageURL !== 'string') {
      return true;
    }
    
    // Check string-specific conditions
    return imageURL === `${API_BASE_URL}Storage/GetFile/`  || imageURL.trim() === '';
  };

  const handleSelectSection = (sectionId: string) => {
    setSelectedSectionId(sectionId);
  };

  const handleContinue = () => {
    if (selectedSectionId) {
      // Find the selected section
      const selectedSection = sections?.find(section => section.sectionID === selectedSectionId);
      
      // Check if the section is a social section by checking the section name and description
      const isSocialSection = selectedSection && 
        (selectedSection.sectionName.toLowerCase().includes('social') || 
         selectedSection.description.toLowerCase().includes('social'));
      
      if (isSocialSection) {
        // Navigate to CreateSocial screen for social sections
        navigation.navigate('CreateSocial', { sectionId: selectedSectionId });
      } else {
        // Navigate to the category selection screen for non-social sections
        navigation.navigate('CategorySelection', { sectionId: selectedSectionId });
      }
    } else {
      // You could show an alert or toast here to prompt user to select a section
      Alert.alert(t('common.notice'), t('sectionSelection.pleaseSelectSection', 'Please select a section to continue'));
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const renderSectionCard = ({ item }: { item: SectionItem }) => {
    const isSelected = selectedSectionId === item.sectionID;
    
    return (
      <TouchableOpacity 
        style={[
          styles.sectionCard, 
          { 
            borderColor: isSelected ? theme.colors.primary : theme.colors.border,
            borderWidth: isSelected ? 2 : 1,
          }
        ]}
        onPress={() => handleSelectSection(item.sectionID)}
      >
        <Image
          source={
            shouldShowDefaultIcon(item.thumbnailImageURL) 
              ? require('@/assets/images/placeholder.png') 
              : { uri: safeUriString(item.thumbnailImageURL) }
          }
          style={styles.sectionImage}
        />
        <View style={styles.sectionOverlay}>
          <Typography variant="bodySmall" style={styles.sectionSubtitle}>
            {item.description}
          </Typography>
          <Typography variant="labelLarge" style={styles.sectionTitle}>
            {item.sectionName}
          </Typography>
          {isSelected && (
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

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    container: {
      flex: 1,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.background,
    },
    sectionContainer: {
      flex: 1,
    },
    sectionsList: {
      padding: theme.spacing.xs,
    },
    sectionCard: {
      width: '100%',
      height: 140,
      borderRadius: theme.borderRadius.md,
      overflow: 'hidden',
      marginVertical: theme.spacing.sm,
      borderWidth: 1,
    },
    sectionImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    sectionOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      justifyContent: 'flex-end',
      padding: theme.spacing.md,
    },
    sectionSubtitle: {
      color: theme.colors.background,
      marginBottom: theme.spacing.xs,
      fontSize: theme.typography.fontSizes.sm,
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
    },
    sectionTitle: {
      color: theme.colors.background,
      fontWeight: '600',
      fontSize: theme.typography.fontSizes.lg,
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
    },
    selectedCheckmark: {
      position: 'absolute',
      top: theme.spacing.md,
      right: theme.spacing.md,
      backgroundColor: theme.colors.background,
      borderRadius: 14,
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
    footer: {
      paddingHorizontal: theme.spacing.lg,
      //paddingBottom: theme.spacing.xl,
    },
    continueButton: {
      // We only need to keep minimal styling since Button component has its own styles
      width: '100%',
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title={t('sectionSelection.title', 'Select a Section')}
        showBackButton
        onBackPress={handleBack}
        backgroundColor={theme.colors.primary}
        textColor={theme.colors.background}
        statusBarStyle="light-content"
      />

      <View style={styles.container}>
        {sectionsLoading ? (
          <View style={styles.sectionContainer}>
            <CardGridSkeleton
              numColumns={2}
              numItems={6}
              itemWidth='47%'
              itemHeight={120}
              itemBorderRadius={theme.borderRadius.md}
            />
          </View>
        ) : sectionsError ? (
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
        ) : (
          <View style={styles.sectionContainer}>
            <FlatList
              data={sections || []}
              renderItem={renderSectionCard}
              keyExtractor={(item) => item.sectionID}
              contentContainerStyle={styles.sectionsList}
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
          disabled={!selectedSectionId}
          style={styles.continueButton}
        />
      </View>
    </SafeAreaView>
  );
};
