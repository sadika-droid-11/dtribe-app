import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { DrawerParamList } from '@/types';
import { Header, ResponsiveIcon, ScreenHeader } from '@/components';
import { useSafeArea, getSafeAreaContainerStyles, getFontFamily } from '@/utils';
import { globalService, SectionItem } from '@/services/global';

type PointsScreenNavigationProp = DrawerNavigationProp<DrawerParamList, 'Points'>;

interface PointsScreenProps {
  navigation: PointsScreenNavigationProp;
}

interface SectionCardProps {
  title: string;
  subtitle: string;
  backgroundImage: any;
  onPress: () => void;
}

const SectionCard: React.FC<SectionCardProps> = ({ title, subtitle, backgroundImage, onPress }) => {
  const { theme } = useTheme();

  const cardStyles = StyleSheet.create({
    card: {
      width: '48%',
      height: 150,
      borderRadius: theme.borderRadius.lg,
      overflow: 'hidden',
      marginBottom: theme.spacing.md,
    },
    background: {
      flex: 1,
      justifyContent: 'space-between',
      padding: theme.spacing.md,
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    title: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: '#FFFFFF',
      fontFamily: getFontFamily('primary', 'bold'),
      marginBottom: theme.spacing.xs,
    },
    subtitle: {
      fontSize: theme.typography.fontSizes.sm,
      color: '#FFFFFF',
      fontFamily: getFontFamily('primary', 'medium'),
    },
    pointsBadge: {
      backgroundColor: theme.colors.warning,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderRadius: theme.borderRadius.full,
      alignSelf: 'flex-start',
    },
    pointsText: {
      color: '#000000',
      fontSize: theme.typography.fontSizes.xs,
      fontWeight: theme.typography.fontWeights.bold as any,
      fontFamily: getFontFamily('primary', 'bold'),
      marginLeft: 4,
    },
  });

  return (
    <TouchableOpacity style={cardStyles.card} onPress={onPress}>
      <ImageBackground source={backgroundImage} style={cardStyles.background}>
        <View style={cardStyles.overlay} />
        <View style={cardStyles.pointsBadge}>
          <Ionicons name="star" size={12} color="#000000" />
          <Text style={cardStyles.pointsText}>10 x 2</Text>
        </View>
        <View>
          <Text style={cardStyles.title}>{title}</Text>
          <Text style={cardStyles.subtitle}>{subtitle}</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
};

export const PointsScreen: React.FC<PointsScreenProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme, isDark } = useTheme();
  const insets = useSafeArea();
  
  // State for sections
  const [sections, setSections] = useState<SectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch sections on component mount
  useEffect(() => {
    const fetchSections = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await globalService.getSectionList();
        
        if (response.status === 0 && response.data) {
          setSections(response.data);
        } else {
          setError('Failed to load sections');
          console.error('API returned error:', response);
        }
      } catch (err) {
        console.error('Error fetching sections:', err);
        setError('Failed to load sections');
        // Optionally, you could set fallback sections here
        // setSections(getFallbackSections());
      } finally {
        setLoading(false);
      }
    };

    fetchSections();
  }, []);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
    },
    rewardsSection: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      marginVertical: theme.spacing.lg,
    },
    rewardsTitle: {
      fontSize: theme.typography.fontSizes.xl,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      fontFamily: getFontFamily('primary', 'bold'),
      marginBottom: theme.spacing.lg,
    },
    pointsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
      ...theme.shadows.small,
    },
    pointsCircle: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: theme.colors.warning,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    pointsIcon: {
      fontSize: 24,
    },
    pointsInfo: {
      flex: 1,
    },
    yourPointsText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      fontFamily: getFontFamily('primary', 'regular'),
      marginBottom: 2,
    },
    pointsValue: {
      fontSize: theme.typography.fontSizes.xxl,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      fontFamily: getFontFamily('primary', 'bold'),
    },
    pointsTotal: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.textSecondary,
      fontFamily: getFontFamily('primary', 'regular'),
    },
    arrowIcon: {
      marginLeft: theme.spacing.sm,
    },
    actionButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.md,
    },
    actionButton: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      marginHorizontal: theme.spacing.xs,
    },
    actionIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    historyIcon: {
      backgroundColor: '#E8F5F3',
    },
    exploreIcon: {
      backgroundColor: '#E3F2FD',
    },
    rewardsIcon: {
      backgroundColor: '#FFF3E0',
    },
    actionText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      fontFamily: getFontFamily('primary', 'medium'),
      textAlign: 'center',
    },
    sectionsTitle: {
      fontSize: theme.typography.fontSizes.xl,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      fontFamily: getFontFamily('primary', 'bold'),
      marginBottom: theme.spacing.lg,
      marginTop: theme.spacing.md,
    },
    sectionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    loadingContainer: {
      alignItems: 'center',
      marginTop: theme.spacing.lg,
      paddingVertical: theme.spacing.xl,
    },
    errorContainer: {
      alignItems: 'center',
      marginTop: theme.spacing.lg,
      paddingVertical: theme.spacing.xl,
    },
    errorText: {
      color: theme.colors.error,
      fontSize: theme.typography.fontSizes.md,
      fontFamily: getFontFamily('primary', 'medium'),
      marginBottom: theme.spacing.md,
    },
    retryButton: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
    },
    retryButtonText: {
      color: '#FFFFFF',
      fontSize: theme.typography.fontSizes.sm,
      fontFamily: getFontFamily('primary', 'medium'),
    },
    headerRightContent: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: theme.spacing.sm,
    },
  });

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handlePointsPress = () => {
    // Handle points details
  };

  const handleActionPress = (action: string) => {
  };

  const handleSectionPress = (section: string) => {
  };

  const handleRetry = () => {
    // Re-trigger the useEffect by calling fetchSections again
    const fetchSections = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await globalService.getSectionList();
        
        if (response.status === 0 && response.data) {
          setSections(response.data);
        } else {
          setError('Failed to load sections');
          console.error('API returned error:', response);
        }
      } catch (err) {
        console.error('Error fetching sections:', err);
        setError('Failed to load sections');
      } finally {
        setLoading(false);
      }
    };

    fetchSections();
  };

  // Helper function to get background image for sections
  const getBackgroundImage = (index: number) => {
    const images = [
      require('@/assets/images/onboarding-1.png'),
      require('@/assets/images/onboarding-2.png'),
      require('@/assets/images/onboarding-3.png'),
    ];
    return images[index % images.length];
  };

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]}>
      <Header
        title={t('points.title')}
        centerAlign
        leftIcon="arrow-back"
        leftIconType='icon'
        onLeftPress={handleGoBack}
        rightIcon="help-circle-outline"
        rightIconType='icon'
        onRightPress={() => console.log('Help pressed')}
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Rewards Club Section */}
        <View style={styles.rewardsSection}>
          <Text style={styles.rewardsTitle}>{t('points.rewardsClub')}</Text>
          
          <TouchableOpacity style={styles.pointsContainer} onPress={handlePointsPress}>
            <View style={styles.pointsCircle}>
              <Text style={styles.pointsIcon}>⭐</Text>
            </View>
            <View style={styles.pointsInfo}>
              <Text style={styles.yourPointsText}>{t('points.yourPoints')}</Text>
              <Text style={styles.pointsValue}>
                80<Text style={styles.pointsTotal}>/500</Text>
              </Text>
            </View>
            <ResponsiveIcon 
              name="chevron-forward-outline" 
              size="sm" 
              type='icon'
              color={theme.colors.textSecondary}
              style={styles.arrowIcon}
            />
          </TouchableOpacity>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleActionPress('history')}
            >
              <View style={[styles.actionIcon, styles.historyIcon]}>
                <ResponsiveIcon type='icon' name="time-outline" size="sm" color="#00796B" />
              </View>
              <Text style={styles.actionText}>{t('points.history')}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleActionPress('explore')}
            >
              <View style={[styles.actionIcon, styles.exploreIcon]}>
                <ResponsiveIcon type='icon' name="compass-outline" size="sm" color="#1976D2" />
              </View>
              <Text style={styles.actionText}>{t('points.exploreRewards')}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleActionPress('rewards')}
            >
              <View style={[styles.actionIcon, styles.rewardsIcon]}>
                <ResponsiveIcon type='icon' name="gift-outline" size="sm" color="#F57C00" />
              </View>
              <Text style={styles.actionText}>{t('points.yourRewards')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sections */}
        <Text style={styles.sectionsTitle}>{t('points.sections.title')}</Text>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ color: theme.colors.textSecondary, marginTop: theme.spacing.sm }}>
              Loading sections...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.sectionsGrid}>
            {sections.map((section, index) => (
              <SectionCard
                key={section.sectionID}
                title={section.sectionName}
                subtitle={section.description}
                backgroundImage={section.thumbnailImageURL ? { uri: section.thumbnailImageURL } : getBackgroundImage(index)}
                onPress={() => handleSectionPress(section.sectionName)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};