import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { ConfirmationDialog, Header } from '@/components';
import { changeLanguage, getCurrentLanguage } from '@/localization';
import { useSafeArea, getSafeAreaContainerStyles, showToast } from '@/utils';
import { MainStackParamList } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';
import Slider from '@react-native-community/slider';
import { getFontFamily } from '@/utils/fonts';
import { APP_CONFIG } from '@/constants/config';
import { useFocusEffect } from '@react-navigation/native';

// Define navigation prop types
type SettingsScreenNavigationProp = StackNavigationProp<MainStackParamList, 'Settings'>;

// Define component props interface
interface SettingsScreenProps {
  navigation: SettingsScreenNavigationProp;
}

export function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { t } = useTranslation();
  const { theme, isDark, themeMode, setThemeMode } = useTheme();
  const { signOut } = useAuth();
  const insets = useSafeArea();
  
  // State for settings
  const [distance, setDistance] = useState(15); // Default to 15km (middle value)
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);
  const [showLanguageSheet, setShowLanguageSheet] = useState(false);
  const [showThemeSheet, setShowThemeSheet] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Set status bar color when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle(theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content');
      StatusBar.setBackgroundColor(theme.colors.primary, true);
    }, [theme.colors.background, theme.colors.primary])
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
    },
    section: {
      marginBottom: theme.spacing.lg,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      textTransform: 'uppercase',
      fontFamily: getFontFamily('primary', 'bold'),
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      backgroundColor: theme.colors.card,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    menuItemIcon: {
      marginRight: theme.spacing.md,
    },
    menuItemContent: {
      flex: 1,
    },
    menuItemTitle: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      color: theme.colors.text,
      fontFamily: getFontFamily('primary', 'medium'),
    },
    menuItemSubtitle: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
      fontFamily: getFontFamily('secondary', 'regular'),
    },
    menuItemArrow: {
      marginLeft: theme.spacing.sm,
    },
    switchContainer: {
      marginLeft: theme.spacing.sm,
    },
    logoutItem: {
      backgroundColor: theme.colors.error + '10',
    },
    logoutText: {
      color: theme.colors.error,
    },
    sliderContainer: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.card,
    },
    sliderHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.sm,
    },
    sliderTitle: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      color: theme.colors.text,
      fontFamily: getFontFamily('primary', 'medium'),
    },
    sliderValue: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      color: theme.colors.primary,
      fontFamily: getFontFamily('primary', 'medium'),
    },
    sliderRow: {
      marginVertical: theme.spacing.sm,
    },
    sliderLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: theme.spacing.xs,
    },
    sliderLabel: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      fontFamily: getFontFamily('secondary', 'regular'),
    },
    versionText: {
      textAlign: 'center',
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginVertical: theme.spacing.md,
      fontFamily: getFontFamily('secondary', 'regular'),
    },
    bottomSheetContent: {
      padding: theme.spacing.md,
    },
    bottomSheetTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
      textAlign: 'center',
      fontFamily: getFontFamily('primary', 'bold'),
    },
    optionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    optionItemSelected: {
      backgroundColor: theme.colors.primary + '20',
    },
    optionText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      flex: 1,
      fontFamily: getFontFamily('primary', 'medium'),
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  const goBack = () => {
    navigation.goBack();
  };

  const handleThemePress = () => {
    setShowThemeSheet(true);
  };

  const handleLanguagePress = () => {
    setShowLanguageSheet(true);
  };

  const handleLogout = () => {
    setShowLogoutConfirmation(true);
  };

  const confirmLogout = () => {
    setIsLoading(true);
    setTimeout(() => {
      setShowLogoutConfirmation(false);
      setIsLoading(false);
      signOut();
    }, 500);
  };

  const cancelLogout = () => {
    setShowLogoutConfirmation(false);
  };

  const getThemeText = () => {
    switch (themeMode) {
      case 'light': return t('theme.light');
      case 'dark': return t('theme.dark');
      case 'system': return t('theme.system');
      default: return t('theme.system');
    }
  };

  const getLanguageText = () => {
    const currentLang = getCurrentLanguage();
    const displayNames: { [key: string]: string } = {
      en: 'English',
      hi: 'हिन्दी',
      ta: 'தமிழ்',
      te: 'తెలుగు',
    };
    return displayNames[currentLang] || 'English';
  };

  const accountSettings = [
    {
      id: '1',
      icon: 'location-outline',
      title: t('settings.distance', 'Distance'),
      subtitle: `${distance} ${t('settings.km', 'km')}`,
      component: 'distance',
    },
    {
      id: '2',
      icon: 'language-outline',
      title: t('settings.language'),
      subtitle: getLanguageText(),
      onPress: handleLanguagePress,
    },
    {
      id: '3',
      icon: 'color-palette-outline',
      title: t('settings.theme'),
      subtitle: getThemeText(),
      onPress: handleThemePress,
    },
  ];

  const appSettings = [
    {
      id: '4',
      icon: 'share-social-outline',
      title: t('settings.invite', 'Invite Friends'),
      subtitle: t('settings.inviteSubtitle', 'Share DTribe with your friends'),
      onPress: () => {
        showToast({ type: 'info', message: t('settings.comingSoon', 'Share functionality coming soon!') });
      },
    },
    {
      id: '5',
      icon: 'notifications-outline',
      title: t('settings.notifications'),
      subtitle: t('settings.notificationsSubtitle'),
      onPress: () => {
        showToast({ type: 'info', message: t('settings.comingSoon', 'Notifications settings coming soon!') });
      },
    },
    {
      id: '6',
      icon: 'shield-outline',
      title: t('settings.privacy', 'Privacy'),
      subtitle: t('settings.privacySubtitle', 'Manage your privacy settings'),
      onPress: () => {
        showToast({ type: 'info', message: t('settings.comingSoon', 'Privacy settings coming soon!') });
      },
    },
  ];

  const supportSettings = [
    {
      id: '7',
      icon: 'help-circle-outline',
      title: t('settings.help'),
      subtitle: t('settings.helpSubtitle'),
      onPress: () => {
        showToast({ type: 'info', message: t('settings.comingSoon', 'Help & Support coming soon!') });
      },
    },
    {
      id: '8',
      icon: 'star-outline',
      title: t('settings.rateApp', 'Rate My App'),
      subtitle: t('settings.rateAppSubtitle', 'Rate DTribe on the App Store'),
      onPress: () => {
        showToast({ type: 'info', message: t('settings.comingSoon', 'Rating functionality coming soon!') });
      },
    },
    {
      id: '9',
      icon: 'information-circle-outline',
      title: t('settings.about', 'About'),
      subtitle: t('settings.aboutSubtitle', 'App information and credits'),
      onPress: () => {
        showToast({ type: 'info', message: t('settings.comingSoon', 'About page coming soon!') });
      },
    },
  ];

  const renderMenuItem = (item: any, isLast: boolean = false) => {
    if (item.component === 'distance') {
      return (
        <View key={item.id} style={[styles.sliderContainer, isLast && { borderBottomWidth: 0 }]}>
          <View style={styles.sliderHeader}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Ionicons
                name={item.icon}
                size={24}
                color={theme.colors.primary}
                style={styles.menuItemIcon}
              />
              <Text style={styles.sliderTitle}>{item.title}</Text>
            </View>
            <Text style={styles.sliderValue}>{distance} {t('settings.km', 'km')}</Text>
          </View>
          
          <View style={styles.sliderRow}>
            <Slider
              style={{width: '100%', height: 40}}
              minimumValue={0}
              maximumValue={30}
              step={5}
              minimumTrackTintColor={theme.colors.primary}
              maximumTrackTintColor={theme.colors.border}
              thumbTintColor={theme.colors.primary}
              value={distance}
              onValueChange={setDistance}
            />
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>0 {t('settings.km', 'km')}</Text>
              <Text style={styles.sliderLabel}>30 {t('settings.km', 'km')}</Text>
            </View>
          </View>
        </View>
      );
    }
    
    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.menuItem,
          isLast && { borderBottomWidth: 0 }
        ]}
        onPress={item.onPress}
      >
        <Ionicons
          name={item.icon}
          size={24}
          color={theme.colors.primary}
          style={styles.menuItemIcon}
        />
        <View style={styles.menuItemContent}>
          <Text style={styles.menuItemTitle}>{item.title}</Text>
          <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={20}
          color={theme.colors.textSecondary}
          style={styles.menuItemArrow}
        />
      </TouchableOpacity>
    );
  };

  const renderLanguageBottomSheet = () => {
    const languages = [
      { id: 'en', label: 'English' },
      { id: 'hi', label: 'हिन्दी' },
      { id: 'ta', label: 'தமிழ்' },
      { id: 'te', label: 'తెలుగు' },
    ];
    
    const currentLang = getCurrentLanguage();
    
    return (
      <Modal
        transparent
        visible={showLanguageSheet}
        animationType="slide"
        onRequestClose={() => setShowLanguageSheet(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <TouchableOpacity 
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} 
            onPress={() => setShowLanguageSheet(false)}
          />
          <View style={{ 
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 20,
            maxHeight: '60%',
          }}>
            <View style={{ width: 40, height: 5, backgroundColor: theme.colors.border, borderRadius: 10, alignSelf: 'center', marginBottom: 10 }} />
            <Text style={styles.bottomSheetTitle}>{t('settings.selectLanguage', 'Select Language')}</Text>
            
            <ScrollView>
              {languages.map(lang => (
                <TouchableOpacity
                  key={lang.id}
                  style={[
                    styles.optionItem,
                    currentLang === lang.id && styles.optionItemSelected,
                  ]}
                  onPress={() => {
                    changeLanguage(lang.id);
                    setShowLanguageSheet(false);
                  }}
                >
                  <Text style={styles.optionText}>{lang.label}</Text>
                  {currentLang === lang.id && (
                    <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const renderThemeBottomSheet = () => {
    const themes = [
      { id: 'light', label: t('theme.light') },
      { id: 'dark', label: t('theme.dark') },
      { id: 'system', label: t('theme.system') },
    ];
    
    return (
      <Modal
        transparent
        visible={showThemeSheet}
        animationType="slide"
        onRequestClose={() => setShowThemeSheet(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <TouchableOpacity 
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} 
            onPress={() => setShowThemeSheet(false)}
          />
          <View style={{ 
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 20,
            maxHeight: '50%',
          }}>
            <View style={{ width: 40, height: 5, backgroundColor: theme.colors.border, borderRadius: 10, alignSelf: 'center', marginBottom: 10 }} />
            <Text style={styles.bottomSheetTitle}>{t('settings.theme', 'Theme')}</Text>
            
            {themes.map(themeOption => (
              <TouchableOpacity
                key={themeOption.id}
                style={[
                  styles.optionItem,
                  themeMode === themeOption.id && styles.optionItemSelected,
                ]}
                onPress={() => {
                  setThemeMode(themeOption.id as any);
                  setShowThemeSheet(false);
                }}
              >
                <Text style={styles.optionText}>{themeOption.label}</Text>
                {themeMode === themeOption.id && (
                  <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar 
          barStyle={theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content'}
          backgroundColor={theme.colors.background}
          translucent={false}
        />
        
        <Header
          title={t('settings.title')}
          centerAlign
          leftIcon="arrow-back"
          leftIconType='icon'
          onLeftPress={goBack}
        />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]} edges={['top', 'left', 'right']}>
      <StatusBar 
        barStyle={theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content'}
        backgroundColor={theme.colors.background}
        translucent={false}
      />
      
      <Header
        title={t('settings.title')}
        subtitle={t('settings.preferences')}
        centerAlign
        leftIcon="arrow-back"
        leftIconType='icon'
        onLeftPress={goBack}
      />

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.preferences', 'Preferences')}</Text>
          {accountSettings.map((item, index) => 
            renderMenuItem(item, index === accountSettings.length - 1)
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.appSettings', 'App Settings')}</Text>
          {appSettings.map((item, index) => 
            renderMenuItem(item, index === appSettings.length - 1)
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.support', 'Support')}</Text>
          {supportSettings.map((item, index) => 
            renderMenuItem(item, index === supportSettings.length - 1)
          )}
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.menuItem, styles.logoutItem]}
            onPress={handleLogout}
          >
            <Ionicons
              name="log-out-outline"
              size={24}
              color={theme.colors.error}
              style={styles.menuItemIcon}
            />
            <View style={styles.menuItemContent}>
              <Text style={[styles.menuItemTitle, styles.logoutText]}>
                {t('settings.logout')}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>
          {t('drawer.version', 'Version')} {APP_CONFIG.appVersion}
        </Text>
      </ScrollView>

      {renderLanguageBottomSheet()}
      {renderThemeBottomSheet()}

      <ConfirmationDialog
        visible={showLogoutConfirmation}
        title={t('settings.logoutConfirmTitle')}
        message={t('settings.logoutConfirmMessage')}
        confirmText={t('settings.logoutConfirmButton')}
        cancelText={t('settings.staySignedIn')}
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
      />
    </SafeAreaView>
  );
}
