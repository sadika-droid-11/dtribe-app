import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  Image,
  ImageStyle,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { BottomSheet, Button, MenuListItem, ResponsiveIcon } from '@/components';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { AuthStackParamList, OnboardingSlide } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import { getCurrentLanguage, getLanguageDisplayName, changeLanguage } from '@/localization';

type OnboardingScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Onboarding'>;

interface Props {
  navigation: OnboardingScreenNavigationProp;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const { markOnboardingCompleted } = useAuth();
  
  const languages = [
    { name: 'English', code: 'en' },
    { name: 'हिन्दी', code: 'hi' },
    { name: 'தமிழ்', code: 'ta' },
    { name: 'తెలుగు', code: 'te' },
  ];

  type Language = {
    name: string;
    code: string;
  };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState(0);
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(getCurrentLanguage());
  const [localSelectedLanguage, setLocalSelectedLanguage] = useState(
    languages.find(lang => lang.code === getCurrentLanguage()) || languages[0]
  );
  const insets = useSafeArea();
  const carouselRef = useRef<ICarouselInstance>(null);

  // Listen to language changes
  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      setSelectedLanguage(lng);
      const lang = languages.find(l => l.code === lng) || languages[0];
      setLocalSelectedLanguage(lang);
    };

    i18n.on('languageChanged', handleLanguageChange);
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n]);

  const slides: OnboardingSlide[] = [
    {
      id: '1',
      title: t('onboarding.slide1.title'),
      description: t('onboarding.slide1.description'),
      image: require('@/assets/images/onboarding-1.png'),
      backgroundColor: theme.colors.primary,
    },
    {
      id: '2',
      title: t('onboarding.slide2.title'),
      description: t('onboarding.slide2.description'),
      image: require('@/assets/images/onboarding-2.png'),
      backgroundColor: theme.colors.primary,
    },
    {
      id: '3',
      title: t('onboarding.slide3.title'),
      description: t('onboarding.slide3.description'),
      image: require('@/assets/images/onboarding-3.png'),
      backgroundColor: theme.colors.primary,
    },
  ];

  const dotOpacityAnimations = useRef(slides.map((_, index) => new Animated.Value(index === 0 ? 1 : 0.4))).current;
  const dotWidthAnimations = useRef(slides.map((_, index) => new Animated.Value(index === 0 ? 24 : 8))).current;

  // Animate dots when currentIndex changes
  useEffect(() => {
    // Animate all dots to their target state
    slides.forEach((_, index) => {
      const isActive = index === currentIndex;
      
      Animated.parallel([
        Animated.timing(dotWidthAnimations[index], {
          toValue: isActive ? 24 : 8, // Active: 24px, Inactive: 8px
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(dotOpacityAnimations[index], {
          toValue: isActive ? 1 : 0.4, // Active: fully opaque, Inactive: 40% opacity
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    });
  }, [currentIndex, dotOpacityAnimations, dotWidthAnimations]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    containerBlurred: {
      flex: 1,
      backgroundColor: theme.colors.background,
      zIndex: -1,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
    },
    languageButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 20,
      backgroundColor: theme.colors.background,
            shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 2,
    },
    languageButtonText: {
      fontSize: theme.typography.fontSizes.sm,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      marginLeft: theme.spacing.xs,
    },
    carouselContainer: {
      height: screenHeight * 0.7,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1,
    },
    carouselContainerBlurred: {
      height: screenHeight * 0.7,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: -1,
      opacity: 0.3,
    },
    slide: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      width: screenWidth,
    },
    imageContainer: {
      width: 280,
      height: 400,
      marginBottom: theme.spacing.xl,
      justifyContent: 'center',
      alignItems: 'center',
    },  
    titleContainer: {
      alignItems: 'center',
      marginBottom: theme.spacing.xl,
    },
    title: {
      fontSize: theme.typography.fontSizes.xl + theme.spacing.xs, // 28px
      fontWeight: theme.typography.fontWeights.bold as any,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: theme.spacing.md,
      lineHeight: 34,
    },
    description: {
      fontSize: theme.typography.fontSizes.md,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      paddingHorizontal: theme.spacing.lg,
    },
    bottomContainer: {
      paddingHorizontal: theme.spacing.xl,
      paddingBottom: insets.bottom + theme.spacing.lg,
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: theme.spacing.xl,
      gap: theme.spacing.sm,
    },
    dotContainer: {
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.xs,
    },
    dot: {
      height: 8,
      borderRadius: theme.spacing.xs,
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    skipButton: {
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: theme.colors.border, 
      backgroundColor: theme.colors.card,
      minWidth: 100,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 2,
    },
    skipText: {
      fontSize: theme.typography.fontSizes.md,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
    nextButton: {
      flex: 1,
      backgroundColor: theme.colors.primary,
      borderRadius: 25,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.xl,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: theme.spacing.md,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 2,
    },
    nextButtonText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSizes.md,
      fontFamily: theme.typography.fontFamilies.primary,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      marginRight: theme.spacing.sm,
    },
    decorativeElements: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: -1,
    },
    circleElements: {
      position: 'absolute',
      opacity: 0.1,
    },
    languageOption: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    languageText: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: '500' as any,
      color: theme.colors.text,
      fontFamily: theme.typography.fontFamilies.primary,
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
    },
    radioButtonSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primary,
    },
    radioButtonInner: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.background,
    },
    sheetContent: {
      paddingVertical: theme.spacing.lg,
    },
    bottomSheetOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 9999,
    },
  });

  const imageStyles = StyleSheet.create({
    logo: {
      width: 80,
      height: 32,
      resizeMode: 'contain',
    } as ImageStyle,
    onboardingImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'contain',
    } as ImageStyle,
  });

  const handleLanguageButtonPress = () => {
    setLocalSelectedLanguage(languages.find(lang => lang.code === selectedLanguage) || languages[0]);
    setBottomSheetVisible(true);
  };

  const handleLanguageSelect = (language: Language) => {
    setLocalSelectedLanguage(language);
  };

  const handleCloseLanguageModal = () => {
    setBottomSheetVisible(false);
  };

  const handleSubmit = async () => {
    try {
      if (localSelectedLanguage.code !== selectedLanguage) {
        await changeLanguage(localSelectedLanguage.code);
        setSelectedLanguage(localSelectedLanguage.code);
      }
      setBottomSheetVisible(false);
    } catch (error) {
      // Close bottom sheet even if language change fails
      setBottomSheetVisible(false);
    }
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => (
    <View style={styles.slide}>
      {/* Onboarding Image */}
      <View style={styles.imageContainer}>
        <Image 
          source={item.image} 
          style={imageStyles.onboardingImage}
        />
      </View>

      {/* Title and Description */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      const nextIndex = currentIndex + 1;
      setPreviousIndex(currentIndex);
      setCurrentIndex(nextIndex);
      carouselRef.current?.scrollTo({ index: nextIndex, animated: true });
    } else {
      // User completed onboarding
      markOnboardingCompleted();
      navigation.navigate('MobileEntry');
    }
  };

  const handleSkip = () => {
    // User skipped onboarding but still mark it as completed
    markOnboardingCompleted();
    navigation.navigate('MobileEntry');
  };

  const getSelectedLanguageName = () => {
    return localSelectedLanguage.name;
  };

  const handleDotPress = (index: number) => {
    setPreviousIndex(currentIndex);
    setCurrentIndex(index);
    carouselRef.current?.scrollTo({ index, animated: true });
  };

  const handleCarouselChange = (index: number) => {
    setPreviousIndex(currentIndex);
    setCurrentIndex(index);
  };

  return (
    <>
      <SafeAreaView 
        style={[
          bottomSheetVisible ? styles.containerBlurred : styles.container, 
          getSafeAreaContainerStyles(insets)
        ]} 
        edges={['top']}
        pointerEvents={bottomSheetVisible ? 'none' : 'auto'}
      >
        {/* Header */}
        <View style={styles.header}>
          <Image 
            source={require('@/assets/images/logo.png')} 
            style={imageStyles.logo}
          />
          <TouchableOpacity style={styles.languageButton} onPress={handleLanguageButtonPress}>
            <ResponsiveIcon name="language" size="sm" color={theme.colors.text} />
            <Text style={styles.languageButtonText}>{getLanguageDisplayName(selectedLanguage)}</Text>
          </TouchableOpacity>
        </View>

        {/* Decorative Background Elements */}
        <View style={styles.decorativeElements}>
          {/* Circle illustrations */}
          <View style={[styles.circleElements, { top: 60, left: -10, width: 50, height: 50, borderRadius: 25, backgroundColor: theme.colors.secondary }]} />
          <View style={[styles.circleElements, { top: 100, right: -5, width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.tertiary }]} />
          <View style={[styles.circleElements, { top: 120, left: screenWidth * 0.3, width: 25, height: 25, borderRadius: 12.5, backgroundColor: theme.colors.primary }]} />
          
          {/* Additional decorative circles */}
          <View style={[styles.circleElements, { top: 150, left: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.primary }]} />
          <View style={[styles.circleElements, { top: 300, right: 30, width: 30, height: 30, borderRadius: 15, backgroundColor: theme.colors.border }]} />
          <View style={[styles.circleElements, { bottom: 100, left: 30, width: 35, height: 35, borderRadius: 17.5, backgroundColor: theme.colors.secondary }]} />
          <View style={[styles.circleElements, { bottom: 200, right: 50, width: 20, height: 20, borderRadius: 10, backgroundColor: theme.colors.tertiary }]} />
        </View>

        {/* Carousel */}
        {!bottomSheetVisible && (
          <View style={styles.carouselContainer}>
            <Carousel
              ref={carouselRef}
              width={screenWidth}
              height={screenHeight * 0.7}
              data={slides}
              renderItem={renderSlide}
              onSnapToItem={handleCarouselChange}
              mode="parallax"
              modeConfig={{
                parallaxScrollingScale: 0.95,
                parallaxScrollingOffset: 50,
              }}
            />
          </View>
        )}
        
        {/* Placeholder when BottomSheet is visible */}
        {bottomSheetVisible && (
          <View style={styles.carouselContainer}>
            <View style={styles.slide}>
              <View style={styles.imageContainer}>
                <Image 
                  source={slides[currentIndex].image} 
                  style={imageStyles.onboardingImage}
                />
              </View>
              <View style={styles.titleContainer}>
                <Text style={styles.title}>{slides[currentIndex].title}</Text>
                <Text style={styles.description}>{slides[currentIndex].description}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Bottom Container */}
        <View style={styles.bottomContainer}>
          {/* Pagination Dots */}
          <View style={styles.pagination}>
            {slides.map((_, index) => {
              const isActive = index === currentIndex;
              
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.dotContainer}
                  onPress={() => handleDotPress(index)}
                  activeOpacity={0.7}
                >
                  <Animated.View 
                    style={[
                      styles.dot, 
                      { 
                        width: dotWidthAnimations[index],
                        height: 8,
                        backgroundColor: isActive ? theme.colors.primary : theme.colors.secondary,
                        opacity: dotOpacityAnimations[index],
                      }
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipText}>{t('common.skip')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>
                {currentIndex === slides.length - 1 ? t('common.getStarted') : t('common.next')}
              </Text>
              <ResponsiveIcon name="forward" size="sm" color={theme.colors.background} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* Language Selection Bottom Sheet - Outside SafeAreaView for proper z-index */}
      <BottomSheet
        isVisible={bottomSheetVisible}
        onClose={() => setBottomSheetVisible(false)}
        title={t('auth.selectLanguage')}
        snapPoints={[40, 60]}
        enableSwipeDown={true}
        backdropOpacity={0.6}
      >
        <View style={styles.sheetContent}>
          {languages.map((language) => (
            <TouchableOpacity
              key={language.code}
              style={styles.languageOption}
              onPress={() => handleLanguageSelect(language)}
            >
              <Text style={styles.languageText}>{language.name}</Text>
              <View
                style={[
                  styles.radioButton,
                  localSelectedLanguage.code === language.code && styles.radioButtonSelected,
                ]}
              >
                {localSelectedLanguage.code === language.code && (
                  <View style={styles.radioButtonInner} />
                )}
              </View>
            </TouchableOpacity>
          ))}
          
          <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
            <Button
              title={t('auth.apply')}
              onPress={handleSubmit}
              fullWidth
              style={{ marginBottom: 10 }}
            />
            <Button
              title={t('auth.cancel')}
              onPress={handleCloseLanguageModal}
              variant="outline"
              fullWidth
            />
          </View>
        </View>
      </BottomSheet>
    </>
  );
};
