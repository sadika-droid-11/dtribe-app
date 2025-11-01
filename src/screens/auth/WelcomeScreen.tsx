import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  ScrollView,
  ImageStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components';
import { useTheme } from '@/theme';
import { AuthStackParamList } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { changeLanguage, getCurrentLanguage, getLanguageDisplayName } from '@/localization';

type WelcomeScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Welcome'>;

interface Props {
  navigation: WelcomeScreenNavigationProp;
}

const { width, height } = Dimensions.get('window');

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const [selectedLanguage, setSelectedLanguage] = useState(getCurrentLanguage());
  const [tempSelectedLanguage, setTempSelectedLanguage] = useState(getCurrentLanguage());

  const languages = [
    { name: 'English', code: 'en' },
    { name: 'Hindi', code: 'hi' },
    { name: 'Tamil', code: 'ta' },
    { name: 'Telugu', code: 'te' },
  ];

  useEffect(() => {
    // Update selected language when component mounts
    const currentLang = getCurrentLanguage();
    setSelectedLanguage(currentLang);
    setTempSelectedLanguage(currentLang);
  }, []);

  // Listen to language changes
  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      setSelectedLanguage(lng);
      setTempSelectedLanguage(lng);
    };

    i18n.on('languageChanged', handleLanguageChange);
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContainer: {
      flex: 1,
    },
    header: {
      alignItems: 'center',
      paddingTop: theme.spacing.xl
    },
    contentContainer: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: 280, // Space for fixed bottom section (matches languageSection height)
    },
    welcomeImageContainer: {
      width: width - (theme.spacing.lg * 2), // 48px total horizontal padding
      height: 300,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleText: {
      fontSize: theme.typography.fontSizes.xxl,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: theme.spacing.md,
      lineHeight: 40,
    },
    subtitleText: {
      fontSize: theme.typography.fontSizes.md,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: theme.spacing.xl + theme.spacing.sm, // 40px
      paddingHorizontal: theme.spacing.md + theme.spacing.xs, // 20px
    },
    languageSection: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 280, // Fixed height
      backgroundColor: theme.colors.primary,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: theme.spacing.lg,
    },
    languageScrollContainer: {
      flex: 1,
      marginBottom: theme.spacing.md + theme.spacing.xs, // 20px for continue button space
    },
    languageSectionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      marginBottom: theme.spacing.md + theme.spacing.xs, // 20px
    },
    languageOption: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: `${theme.colors.text}1A`, // 10% opacity
    },
    lastLanguageOption: {
      borderBottomWidth: 0,
    },
    languageText: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: theme.borderRadius.full,
      borderWidth: 2,
      borderColor: theme.colors.text,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioButtonSelected: {
      backgroundColor: theme.colors.text,
    },
    radioButtonInner: {
      width: 8,
      height: 8,
      borderRadius: theme.borderRadius.sm,
      backgroundColor: theme.colors.primary,
    },
    continueButton: {
      width: '100%',
      backgroundColor: theme.colors.background,
      borderRadius: 25,
      paddingVertical: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    continueButtonText: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
    },
  });

  const imageStyles = StyleSheet.create({
    logo: {
      width: 120,
      height: 40,
      resizeMode: 'contain',
    } as ImageStyle,
    welcomeImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'contain',
    } as ImageStyle,
  });

  const handleLanguageSelect = (languageCode: string) => {
    // Only update the temporary selection, don't change the actual language yet
    setTempSelectedLanguage(languageCode);
  };

  const handleContinue = async () => {
    try {
      // Only change the language when Continue button is pressed
      if (tempSelectedLanguage !== selectedLanguage) {
        await changeLanguage(tempSelectedLanguage);
        setSelectedLanguage(tempSelectedLanguage);
      }
      navigation.navigate('Onboarding');
    } catch (error) {
      // Continue navigation even if language change fails
      navigation.navigate('Onboarding');
    }
  };

  const getSelectedLanguageName = () => {
    const selected = languages.find(lang => lang.code === tempSelectedLanguage);
    return selected ? selected.name : getLanguageDisplayName(tempSelectedLanguage);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.scrollContainer}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          {/* Header with Logo */}
          <View style={styles.header}>
            <Image 
              source={require('@/assets/images/logo.png')} 
              style={imageStyles.logo}
            />
          </View>

          {/* Content */}
          <View style={styles.contentContainer}>
            {/* Welcome Illustration */}
            <View style={styles.welcomeImageContainer}>
              <Image 
                source={require('@/assets/images/welcome.png')} 
                style={imageStyles.welcomeImage}
              />
            </View>

            {/* Title */}
            <Text style={styles.titleText}>{t('welcome.title')}</Text>
            
            {/* Subtitle */}
            <Text style={styles.subtitleText}>
              {t('welcome.subtitle')}
            </Text>
          </View>
        </ScrollView>

        {/* Fixed Language Selection Section at Bottom */}
        <View style={styles.languageSection}>
          <Text style={styles.languageSectionTitle}>{t('settings.language')}</Text>
          
          {/* Scrollable Language Options */}
          <ScrollView 
            style={styles.languageScrollContainer}
            showsVerticalScrollIndicator={false}
          >
            {languages.map((language, index) => (
              <TouchableOpacity
                key={language.code}
                style={[
                  styles.languageOption,
                  index === languages.length - 1 && styles.lastLanguageOption
                ]}
                onPress={() => handleLanguageSelect(language.code)}
              >
                <Text style={styles.languageText}>{language.name}</Text>
                <View style={[
                  styles.radioButton,
                  tempSelectedLanguage === language.code && styles.radioButtonSelected
                ]}>
                  {tempSelectedLanguage === language.code && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Fixed Continue Button */}
          <TouchableOpacity 
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={styles.continueButtonText}>{t('common.continue')} in {getSelectedLanguageName()} </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};
