import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button, Header, TextInput, Calendar, PictureUploader, Dropdown, Typography, ResponsiveIcon, Input } from '@/components';
import { useTheme } from '@/theme';
import { useAuth } from '@/context';
import { useLayout } from '@/hooks';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import { AuthStackParamList } from '@/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { DropdownItem } from '@/components/Dropdown';
import { checkUsernameAvailability, validateUsernameFormat } from '@/services/user';

type AccountCreationScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'AccountCreation'>;

interface Props {
  navigation: AccountCreationScreenNavigationProp;
}

export const AccountCreationScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { updateUser, state, markGetStartedNeeded } = useAuth();
  const layout = useLayout();
  const insets = useSafeArea();

  const [fullName, setFullName] = useState('');
  const [userName, setUserName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [gender, setGender] = useState<string | number | (string | number)[]>();
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    fullName: '',
    userName: '',
    birthdate: '',
    gender: '',
  });

  // Username validation states
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailability, setUsernameAvailability] = useState<{
    isAvailable: boolean | null;
    message: string;
  }>({ isAvailable: null, message: '' });
  const usernameCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const genderOptions: DropdownItem[] = [
    { id: 1, label: t('common.gender.male'), value: 'male' },
    { id: 2, label: t('common.gender.female'), value: 'female' },
    { id: 3, label: t('common.gender.notSpecified'), value: 'not-specified' },
  ];

  // Debounced username availability check
  const checkUsernameAvailabilityDebounced = useCallback(async (username: string) => {
    if (usernameCheckTimeoutRef.current) {
      clearTimeout(usernameCheckTimeoutRef.current);
    }

    usernameCheckTimeoutRef.current = setTimeout(async () => {
      if (!username || username.trim().length < 3) {
        setUsernameAvailability({ isAvailable: null, message: '' });
        setIsCheckingUsername(false);
        return;
      }

      // First validate format
      const formatValidation = validateUsernameFormat(username);
      if (!formatValidation.isValid) {
        setUsernameAvailability({ 
          isAvailable: false, 
          message: formatValidation.message || 'Invalid username format' 
        });
        setIsCheckingUsername(false);
        return;
      }

      try {
        setIsCheckingUsername(true);
        setUsernameAvailability({ isAvailable: null, message: t('auth.errors.userNameChecking') });

        const response = await checkUsernameAvailability(username);
        
        if (response.isAvailable) {
          setUsernameAvailability({ 
            isAvailable: true, 
            message: t('auth.errors.userNameAvailable') 
          });
        } else {
          setUsernameAvailability({ 
            isAvailable: false, 
            message: response.message || t('auth.errors.userNameExists') 
          });
        }
      } catch (error) {
        
        // Check if it's an authentication error
        if (error instanceof Error && error.message.includes('Authentication token missing')) {
          // Authentication token missing - user will be automatically logged out
          setUsernameAvailability({ 
            isAvailable: false, 
            message: t('auth.errors.sessionExpired') 
          });
        } else if (error instanceof Error && error.message.includes('Unauthorized')) {
          // 401 error - authentication failed, automatic logout will happen
          setUsernameAvailability({ 
            isAvailable: false, 
            message: t('auth.errors.sessionExpired') 
          });
        } else {
          // Other errors
          setUsernameAvailability({ 
            isAvailable: false, 
            message: t('auth.errors.userNameCheckFailed') 
          });
        }
      } finally {
        setIsCheckingUsername(false);
      }
    }, 800); // 800ms debounce
  }, [t]);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (usernameCheckTimeoutRef.current) {
        clearTimeout(usernameCheckTimeoutRef.current);
      }
    };
  }, []);

  // Debug: Log auth state when component mounts
  useEffect(() => {

    // If user is authenticated but profile is not complete, they should be here
    // If user is authenticated and profile is complete, navigate to GetStarted
    if (state.isAuthenticated && state.user?.isProfileComplete && !loading) {
      navigation.navigate('GetStarted');
    }
  }, [state, loading, navigation]);

  // Auto-navigate to GetStartedScreen when profile becomes complete
  useEffect(() => {
    if (state.isAuthenticated && state.user?.isProfileComplete && !loading) {


      // Navigate to GetStarted screen after successful account creation
      const timer = setTimeout(() => {
        navigation.navigate('GetStarted');
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [state.user?.isProfileComplete, loading, navigation]);

  const validateField = (field: string, value: string) => {
    switch (field) {
      case 'fullName':
        const trimmedFullName = value.trim();
        
        // Required check
        if (!trimmedFullName) {
          return t('auth.errors.fullNameRequired');
        }
        
        // Length check (3-100 characters)
        if (trimmedFullName.length < 3) {
          return t('auth.errors.fullNameMinLength');
        }
        if (trimmedFullName.length > 100) {
          return t('auth.errors.fullNameMaxLength');
        }
        
        // Character validation: letters, spaces, hyphens, apostrophes only
        const fullNameRegex = /^[a-zA-Z\s'-]+$/;
        if (!fullNameRegex.test(trimmedFullName)) {
          return t('auth.errors.fullNameInvalidCharacters');
        }
        
        // Check for consecutive spaces
        if (/\s{2,}/.test(trimmedFullName)) {
          return t('auth.errors.fullNameConsecutiveSpaces');
        }
        
        // Check for numbers or special characters
        if (/[0-9@#%!&*+=<>{}[\]|\\/:;"?,.$^`~]/.test(trimmedFullName)) {
          return t('auth.errors.fullNameNoNumbers');
        }
        
        return '';
      
      case 'userName':
        const trimmedUserName = value.trim();
        
        // Required check
        if (!trimmedUserName) {
          return t('auth.errors.userNameRequired');
        }
        
        // Use the username format validation from the service
        const formatValidation = validateUsernameFormat(trimmedUserName);
        if (!formatValidation.isValid) {
          return formatValidation.message || t('auth.errors.userNameCheckFailed');
        }
        
        // Check availability status
        if (usernameAvailability.isAvailable === false) {
          return usernameAvailability.message || t('auth.errors.userNameExists');
        }
        
        return '';
      
      case 'birthdate':
        if (!value) {
          return t('auth.errors.birthdateRequired');
        }
        return '';
      
      case 'gender':
        if (!value) {
          return t('auth.errors.genderRequired');
        }
        return '';
      
      default:
        return '';
    }
  };

  const validateForm = () => {
    const newErrors = {
      fullName: validateField('fullName', fullName),
      userName: validateField('userName', userName),
      birthdate: validateField('birthdate', birthdate),
      gender: validateField('gender', String(gender || '')),
    };

    // Additional check for username availability
    const isUsernameAvailable = usernameAvailability.isAvailable === true;
    const isUsernameEmpty = !userName.trim();
    
    // If username is not empty and availability is not confirmed as true, it's invalid
    if (!isUsernameEmpty && !isUsernameAvailable) {
      if (usernameAvailability.isAvailable === false) {
        newErrors.userName = usernameAvailability.message || t('auth.errors.userNameExists');
      } else if (usernameAvailability.isAvailable === null) {
        newErrors.userName = t('auth.errors.userNameValidating');
      }
    }

    const isValid = !newErrors.fullName && !newErrors.userName && !newErrors.birthdate && !newErrors.gender && isUsernameAvailable;

    setErrors(newErrors);
    return isValid;
  };

  const handleCreateAccount = async () => {
    if (!validateForm() || !termsAccepted) {
      return;
    }

    // Check if user is authenticated
    if (!state.isAuthenticated || !state.user) {
      Alert.alert(
        t('auth.errors.authenticationRequired'),
        t('auth.errors.phoneVerificationFirst'),
        [
          {
            text: t('auth.errors.goBack'),
            onPress: () => navigation.navigate('MobileEntry')
          }
        ]
      );
      return;
    }

    setLoading(true);

    try {
      // Update the existing user with profile information
      await updateUser({
        name: fullName.trim(),
        email: `${userName.trim()}@dtribe.com`, // Create email from username for now
        avatar: profilePicture || undefined,
        isProfileComplete: true, // Mark profile as complete after account creation
      });

      // Mark that user needs to see GetStarted screen
      await markGetStartedNeeded();

      // The useEffect hook will handle navigation to GetStarted screen

    } catch (error) {

      Alert.alert(
        t('common.error'),
        t('auth.errors.profileCompletionError')
      );
    } finally {
      setLoading(false);
    }
  };

  const TermsCheckbox = ({
    checked,
    onPress,
    label,
  }: {
    checked: boolean;
    onPress: () => void;
    label: React.ReactNode;
  }) => (
    <TouchableWithoutFeedback onPress={onPress}>
      <View style={styles.checkboxContainer}>
        <View
          style={[
            styles.checkbox,
            checked ? styles.checkboxChecked : null,
            { borderColor: theme.colors.primary },
          ]}
        >
          {checked && <ResponsiveIcon name="check" size={14} color={theme.colors.background} />}
        </View>
        <View style={styles.checkboxLabel}>{label}</View>
      </View>
    </TouchableWithoutFeedback>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    keyboardAvoidingView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingBottom: 24,
    },
    header: {
      paddingTop: 40,
      paddingBottom: 24,
      alignItems: 'center',
    },
    title: {
      fontSize: theme.typography.fontSizes.xl,
      marginTop: 16,
      marginBottom: 8,
      textAlign: 'center',
      fontWeight: '700' as const,
    },
    subtitle: {
      fontSize: theme.typography.fontSizes.md,
      textAlign: 'center',
      marginBottom: 16,
      fontWeight: '400' as const,
    },
    flexContainer: {
      flex: 1,
    },
    termsContainer: {
      marginTop: 16,
      marginBottom: 24,
      marginRight: 16,
    },
    checkboxContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 4,
      borderWidth: 1.5,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxChecked: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    checkboxLabel: {
      flex: 1,
    },
    footer: {
      paddingTop: 16,
    },
    availabilityText: {
      marginTop: -theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      marginLeft: theme.spacing.xs,
    },
  });

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar style="auto" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <ResponsiveIcon name="user" size={40} color={theme.colors.primary} />
              <Header
                title={t('auth.accountTitle')}
                subtitle={t('auth.accountSubtitle')}
                centerAlign
              />
            </View>

            <View style={styles.flexContainer}>
              <PictureUploader
                value={profilePicture}
                onChange={setProfilePicture}
              />
              <Input
                label={t('auth.fullName')}
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  const error = validateField('fullName', text);
                  setErrors({ ...errors, fullName: error });
                }}
                placeholder={t('auth.fullNamePlaceholder') || 'Enter your full name'}
                leftIcon="user"
                showClearIcon={true}
                error={errors.fullName}
                autoCapitalize="words"
                maxLength={100}
              />

              <View>
                <Input
                  label={t('auth.userName')}
                  value={userName}
                  onChangeText={(text) => {
                    const cleanText = text.toLowerCase().trim();
                    setUserName(cleanText);
                    
                    // Clear previous availability status
                    setUsernameAvailability({ isAvailable: null, message: '' });
                    
                    // Start debounced availability check
                    checkUsernameAvailabilityDebounced(cleanText);
                    
                    // Update local validation errors
                    const error = validateField('userName', cleanText);
                    setErrors({ ...errors, userName: error });
                  }}
                  onBlur={() => {
                    // Trigger immediate check on blur if username is valid format
                    const formatValidation = validateUsernameFormat(userName);
                    if (formatValidation.isValid && userName.trim().length >= 3) {
                      checkUsernameAvailabilityDebounced(userName);
                    }
                  }}
                  placeholder={t('auth.userNamePlaceholder') || 'Enter your username'}
                  leftIcon={isCheckingUsername ? "refresh" : "user"}
                  showClearIcon={true}
                  error={errors.userName}
                  autoCapitalize="none"
                  maxLength={30}
                />
                
                {/* Username availability status */}
                {(isCheckingUsername || usernameAvailability.isAvailable !== null) && !errors.userName && (
                  <Typography 
                    variant="caption"
                    style={[
                      styles.availabilityText,
                      {
                        color: isCheckingUsername 
                          ? theme.colors.text
                          : usernameAvailability.isAvailable === true 
                            ? theme.colors.success
                            : theme.colors.error
                      }
                    ]}
                  >
                    {isCheckingUsername 
                      ? t('auth.errors.userNameChecking')
                      : usernameAvailability.message
                    }
                  </Typography>
                )}
              </View>

              <Calendar
                label={t('auth.birthdate') || 'Date of Birth'}
                placeholder={t('auth.birthdatePlaceholder') || 'Select your date of birth'}
                value={birthdate}
                onChange={(date) => {
                  setBirthdate(date);
                  const error = validateField('birthdate', date);
                  setErrors({ ...errors, birthdate: error });
                }}
                error={errors.birthdate}
                maxDate={new Date().toISOString().split('T')[0]} // Today's date
              />

              <Dropdown
                label={t('auth.gender') || 'Gender'}
                placeholder={t('auth.genderPlaceholder') || 'Select your gender'}
                items={genderOptions}
                value={gender}
                onChange={(value) => {
                  setGender(value);
                  const error = validateField('gender', String(value || ''));
                  setErrors({ ...errors, gender: error });
                }}
                error={errors.gender}
              />

              <View style={styles.termsContainer}>
                <TermsCheckbox
                  checked={termsAccepted}
                  onPress={() => setTermsAccepted(!termsAccepted)}
                  label={
                    <>
                      <Typography variant="labelSmall">
                        {t('auth.termsPart1') || 'By using this app, you agree to our '}
                      </Typography>
                      <TouchableOpacity onPress={() => navigation.navigate('Terms', { url: 'https://dtribe.net/TermsConditions/T&C.pdf' })}>
                        <Typography variant="labelSmall" style={{ color: theme.colors.primary }}>
                          {t('auth.terms') || t('auth.termsAgree')}
                        </Typography>
                      </TouchableOpacity>
                      <Typography variant="labelSmall">{` ${t('auth.and') || 'and'} `}</Typography>
                      <TouchableOpacity onPress={() => navigation.navigate('Terms', { url: 'https://dtribe.net/TermsConditions/PrivacyPolicy.pdf' })}>
                        <Typography variant="labelSmall" style={{ color: theme.colors.primary }}>
                          {t('auth.privacyPolicy') || 'Privacy Policy'}
                        </Typography>
                      </TouchableOpacity>
                    </>
                  }
                />
              </View>
            </View>

            <View style={styles.footer}>
              <Button
                title={t('auth.createAccount')}
                onPress={handleCreateAccount}
                disabled={
                  !fullName ||
                  !userName ||
                  !birthdate ||
                  !gender ||
                  !profilePicture ||
                  !termsAccepted ||
                  loading ||
                  isCheckingUsername ||
                  usernameAvailability.isAvailable !== true
                }
                loading={loading}
                fullWidth
                size="medium"
              />
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
