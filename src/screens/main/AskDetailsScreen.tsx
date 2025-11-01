import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  StatusBar,
  TextInput,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { useSafeArea } from '@/utils';
import { ResponsiveIcon, Header, BottomSheet, Button, UserAvatar } from '@/components';
import { useNetworkErrorToast } from '@/utils/networkErrorToast';
import { useNetworkErrorNavigation } from '@/utils/networkErrorHandler';
import { showToast } from '@/utils/toast';
import { AskStackParamList } from '@/types';
import { Question, QuestionDetails, Answer, askService, AddAnswerParams } from '@/services';
import { useQuestionDetails } from '@/hooks';
import { useCurrentLocationAddress } from '@/hooks/useReverseGeocode';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/constants/config';

type AskDetailsScreenNavigationProp = StackNavigationProp<AskStackParamList, 'AskDetails'>;
type AskDetailsScreenRouteProp = RouteProp<AskStackParamList, 'AskDetails'>;

interface Props {
  navigation: AskDetailsScreenNavigationProp;
  route: AskDetailsScreenRouteProp;
}

export const AskDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { t } = useTranslation();
  // Use network error toast for question details error
  // (do not redeclare questionDetails, isLoading, error if already declared below)
  // If already declared, just use: useNetworkErrorToast(error);
  const { theme } = useTheme();
  const insets = useSafeArea();
  // Get auth context for user data
  const { state: authState } = useAuth();
  
  // Answer bottom sheet state
  const [isAnswerSheetVisible, setIsAnswerSheetVisible] = useState(false);
  const [answerText, setAnswerText] = useState('');
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [coordinates, setCoordinates] = useState<{latitude: number, longitude: number}>({
    latitude: 0,
    longitude: 0
  });
  
  // Location state
  const {
    getCurrentLocation,
  } = useCurrentLocationAddress();
  
  // Handle getting current location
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

      return true;
    } catch (error) {
      showToast({
        type: 'error',
        message: t('createSocial.locationError', 'Could not get your current location. Please try again.')
      });
      return false;
    }
  };
  
  // Get location when component mounts
  useEffect(() => {
    handleGetCurrentLocation();
  }, []);
  
  // Handler functions
  const handleSearch = () => {
    // Implement search functionality here
  };
  
  const handleShare = () => {
    // Implement share functionality here
  };

  const handleSettingsPress = () => {
    // Navigate to settings screen
    // Navigate to the Settings screen in the MainStack navigator
    navigation.getParent()?.getParent()?.navigate('MainTabs', {
      screen: 'Settings'
    });
  };
  
  // Get questionId from route params
  const questionId = route.params?.questionId;
  
  // Early return if no questionId is provided
  useEffect(() => {
    if (!questionId) {
      showToast({
        type: 'error',
        message: t('ask.missingQuestionId', 'Question ID is missing. Please try again.')
      });
      navigation.goBack();
    }
  }, [questionId, navigation]);
  
  // Use React Query hook for fetching question details
  const { 
    data: questionDetails, 
    isLoading: loading, 
    error: queryError,
    refetch 
  } = useQuestionDetails(questionId || '', {
    enabled: !!questionId // Only run the query if questionId is available
  });

  // Client-side state for optimistic updates
  const [optimisticAnswers, setOptimisticAnswers] = useState<Record<string, { 
    isLiked?: boolean;
    isDisliked?: boolean;
    likeCount: number;
    dislikeCount: number;
  }>>({});

  // Convert error to string format for existing error handling
  const error = queryError ? (queryError as Error).message : null;
  
  // Apply network error navigation hook
  useNetworkErrorToast(queryError);
  useNetworkErrorNavigation(queryError);

  // Set status bar color when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle(theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content');
      StatusBar.setBackgroundColor(theme.colors.primary, true);
    }, [theme.colors.background, theme.colors.primary])
  );

  const handleBack = () => {
    navigation.goBack();
  };

  const handleDeleteQuestion = async () => {
    // Check if this question belongs to the current user
    if (!authState.user || !questionDetails || authState.user.id !== questionDetails.userId) {
      showToast({
        type: 'error',
        message: t('ask.cannotDeleteQuestion', 'You can only delete your own questions.')
      });
      return;
    }

    // Confirm with the user before deleting
    Alert.alert(
      t('ask.confirmDeleteQuestionTitle', 'Delete Question'),
      t('ask.confirmDeleteQuestionMessage', 'Are you sure you want to delete this question? This action cannot be undone.'),
      [
        {
          text: t('common.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('common.delete', 'Delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              // Call the API to delete the question
              await askService.deleteQuestion(questionId);
              
              // Show success message
              showToast({
                type: 'success',
                message: t('ask.questionDeleted', 'Question deleted successfully')
              });
              
              // Navigate back
              navigation.goBack();
            } catch (error) {
              showToast({
                type: 'error',
                message: error instanceof Error 
                  ? error.message 
                  : t('ask.deleteQuestionError', 'Failed to delete the question. Please try again.')
              });
            }
          },
        },
      ]
    );
  };

  const handleAnswerReaction = async (
    answerId: string, 
    reactionType: 'like' | 'dislike', 
    isCurrentlyActive: boolean
  ) => {
    try {
      // Toggle the reaction status
      const newStatus = !isCurrentlyActive;
      
      // Update optimistic state immediately for better UX
      if (questionDetails) {
        const answer = questionDetails.answers.find(a => a.answerId === answerId);
        
        if (answer) {
          const updatedOptimisticAnswers = {
            ...optimisticAnswers,
            [answerId]: {
              isLiked: reactionType === 'like' ? newStatus : answer.isLiked,
              isDisliked: reactionType === 'dislike' ? newStatus : answer.isDisliked,
              likeCount: reactionType === 'like' 
                ? (newStatus 
                  ? (answer.likeCount || 0) + 1 
                  : Math.max((answer.likeCount || 0) - 1, 0))
                : (answer.likeCount || 0),
              dislikeCount: reactionType === 'dislike'
                ? (newStatus 
                  ? (answer.dislikeCount || 0) + 1 
                  : Math.max((answer.dislikeCount || 0) - 1, 0))
                : (answer.dislikeCount || 0),
            }
          };
          
          setOptimisticAnswers(updatedOptimisticAnswers);
        }
      }
      
      // Call the consolidated API method
      await askService.reactToAnswer(answerId, reactionType, newStatus);
      
      // Show feedback to the user with appropriate message
      let message = '';
      if (reactionType === 'like') {
        message = newStatus 
          ? t('ask.answerLiked', 'Answer liked') 
          : t('ask.answerUnliked', 'Like removed');
      } else {
        message = newStatus 
          ? t('ask.answerDisliked', 'Answer disliked') 
          : t('ask.answerUndisliked', 'Dislike removed');
      }
      
      showToast({
        type: 'success',
        message: message,
      });
      
      // Refresh the data from the server
      refetch();
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error 
          ? error.message 
          : t(reactionType === 'like' ? 'ask.likeError' : 'ask.dislikeError', 
             `Failed to process your ${reactionType}. Please try again.`)
      });
      
      // Revert optimistic update on error
      if (questionDetails) {
        const answer = questionDetails.answers.find(a => a.answerId === answerId);
        
        if (answer) {
          const updatedOptimisticAnswers = {
            ...optimisticAnswers,
            [answerId]: {
              isLiked: answer.isLiked || false,
              isDisliked: answer.isDisliked || false,
              likeCount: answer.likeCount || 0,
              dislikeCount: answer.dislikeCount || 0,
            }
          };
          
          setOptimisticAnswers(updatedOptimisticAnswers);
        }
      }
    }
  };

  const handleDeleteAnswer = async (answerId: string) => {
    // Confirm with the user before deleting
    Alert.alert(
      t('ask.confirmDeleteTitle', 'Delete Answer'),
      t('ask.confirmDeleteMessage', 'Are you sure you want to delete this answer? This action cannot be undone.'),
      [
        {
          text: t('common.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('common.delete', 'Delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              // Call the API to delete the answer
              await askService.deleteAnswer(answerId);
              
              // Refresh the question details to update the UI
              refetch();
              
              // Show success message
              showToast({
                type: 'success',
                message: t('ask.answerDeleted', 'Answer deleted successfully'),
              });
            } catch (error) {
              showToast({
                type: 'error',
                message: error instanceof Error 
                  ? error.message 
                  : t('ask.deleteError', 'Failed to delete the answer. Please try again.')
              });
            }
          },
        },
      ]
    );
  };

  const handleReplyToAnswer = (answerId: string) => {
    // TODO: Implement reply functionality
    showToast({
      type: 'info',
      message: t('ask.replyComingSoon', 'Reply functionality coming soon!')
    });
  };

  const handleAddAnswer = () => {
    setAnswerText('');
    setIsAnswerSheetVisible(true);
  };
  
  const handleCloseAnswerSheet = () => {
    setIsAnswerSheetVisible(false);
    setAnswerText('');
  };
  
  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      showToast({
        type: 'error',
        message: t('createAsk.errorEmptyAnswer', 'Please enter your answer.')
      });
      return;
    }
    
    // Make sure we have the user's location
    const hasLocation = coordinates.latitude !== 0 && coordinates.longitude !== 0;
    if (!hasLocation) {
      const locationSuccess = await handleGetCurrentLocation();
      if (!locationSuccess) return;
    }
    
    try {
      setIsSubmittingAnswer(true);
      
      // Create the request payload
      const params: AddAnswerParams = {
        questionId: questionId,
        answers: answerText.trim(),
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      };
      
      // Call the API
      const response = await askService.addAnswer(params);
      
      // Check the response status
      if (response.status === 1) {
        // This is an error response
        showToast({
          type: 'error',
          message: response.message || t('createAsk.errorMessage', 'Failed to submit your answer.')
        });
        return;
      }
      
      // Show success message
      showToast({
        type: 'success',
        message: t('createAsk.answerSuccessMessage', 'Your answer has been submitted successfully!')
      });
      
      // Close the bottom sheet and refresh the question details
      setIsAnswerSheetVisible(false);
      setAnswerText('');
      refetch();
      
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error 
          ? error.message 
          : t('createAsk.errorMessage', 'Failed to submit your answer. Please try again.')
      });
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  // Helper function to check if we should show default icon
    const shouldShowDefaultIcon = (imageURL: string | undefined | null) => {
      return !imageURL || imageURL === `${API_BASE_URL}Storage/GetFile/` || imageURL.trim() === '';
    };

  const renderAnswer = (answer: Answer, index: number) => {
    // Check if this answer belongs to the current user
    const isCurrentUserAnswer = authState.user && authState.user.id === answer.userId;
    
    // Get optimistic state or fall back to server state
    const optimisticData = optimisticAnswers[answer.answerId];
    const isLiked = optimisticData?.isLiked !== undefined ? optimisticData.isLiked : (answer.isLiked || false);
    const isDisliked = optimisticData?.isDisliked !== undefined ? optimisticData.isDisliked : (answer.isDisliked || false);
    const likeCount = optimisticData?.likeCount !== undefined ? optimisticData.likeCount : (answer.likeCount || 0);
    const dislikeCount = optimisticData?.dislikeCount !== undefined ? optimisticData.dislikeCount : (answer.dislikeCount || 0);
    
    
    return (
      <View key={answer.answerId} style={styles.answerCard}>
        <View style={styles.answerHeader}>
          <UserAvatar 
            name={answer.userName || 'User'}
            imageUri={answer.userImageURL || ''}
            size="medium"
            style={styles.answerAvatar}
          />
          <View style={styles.answerUserInfo}>
            <Text style={styles.answerUserName}>
              {answer.userName || 'Anonymous User'}
            </Text>
            <Text style={styles.answerTime}>{answer.postedTime}</Text>
          </View>
          
          {isCurrentUserAnswer && (
            <TouchableOpacity
              style={styles.actionIcon}
              onPress={() => handleDeleteAnswer(answer.answerId)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityLabel={t('ask.delete', 'Delete')}
            >
              <ResponsiveIcon name="trash" size={18} color={theme.colors.error} type="icon" />
            </TouchableOpacity>
          )}
        </View>
        
        <Text style={styles.answerText}>{answer.answers}</Text>
        
        <View style={styles.answerActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleAnswerReaction(answer.answerId, 'like', isLiked)}
          >
            <ResponsiveIcon 
              name={isLiked ? "heart" : "unlike"} 
              size={16}
              type='icon'
              color={isLiked ? theme.colors.primary : theme.colors.textSecondary} 
            />
            <Text style={[
              styles.actionText,
              isLiked && { color: theme.colors.primary }
            ]}>
              {likeCount}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleAnswerReaction(answer.answerId, 'dislike', isDisliked)}
          >
            <ResponsiveIcon 
              name={isDisliked ? "thumbs-down" : "thumbs-down-outline"} 
              size={16} 
              type='icon'
              color={isDisliked ? theme.colors.error : theme.colors.textSecondary} 
            />
            <Text style={[
              styles.actionText,
              isDisliked && { color: theme.colors.error }
            ]}>
              {dislikeCount}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleReplyToAnswer(answer.answerId)}
          >
            <ResponsiveIcon name="undo" size={16} color={theme.colors.textSecondary} />
            <Text style={styles.actionText}>Reply</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    keyboardContainer: {
      flex: 1,
    },
    scrollContainer: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: insets.bottom + theme.spacing.xl,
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
      paddingHorizontal: theme.spacing.xl,
    },
    errorText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.error,
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
    },
    retryButton: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
    },
    retryButtonText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
    },
    questionCard: {
      backgroundColor: theme.colors.card,
      margin: theme.spacing.lg,
      padding: theme.spacing.lg,
      borderRadius: theme.borderRadius.lg,
      elevation: 2,
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    questionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    questionAvatar: {
      width: 50,
      height: 50,
      borderRadius: theme.borderRadius.full,
      marginRight: theme.spacing.md,
    },
    questionUserInfo: {
      flex: 1,
    },
    questionUserName: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    questionTime: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
    },
    questionBadge: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.sm,
    },
    questionBadgeText: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.background,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
    questionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
      lineHeight: 24,
    },
    questionText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      lineHeight: 22,
      marginBottom: theme.spacing.md,
    },
    questionStats: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: theme.spacing.lg,
    },
    statText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginLeft: theme.spacing.xs,
    },
    answersSection: {
      marginHorizontal: theme.spacing.lg,
    },
    answersHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
    },
    answersTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
    },
    addAnswerButton: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      flexDirection: 'row',
      alignItems: 'center',
    },
    addAnswerText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium as any,
      marginLeft: theme.spacing.xs,
    },
    answerCard: {
      backgroundColor: theme.colors.card,
      padding: theme.spacing.lg,
      borderRadius: theme.borderRadius.lg,
      marginBottom: theme.spacing.md,
      elevation: 1,
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    answerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    answerAvatar: {
      width: 40,
      height: 40,
      borderRadius: theme.borderRadius.full,
      marginRight: theme.spacing.sm,
    },
    answerUserInfo: {
      flex: 1,
    },
    answerUserName: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    answerTime: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
    },
    answerText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      lineHeight: 20,
      marginBottom: theme.spacing.md,
    },
    answerActions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: theme.spacing.lg,
    },
    actionText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginLeft: theme.spacing.xs,
    },
    actionIcon: {
      padding: theme.spacing.xs,
    },
    noAnswersContainer: {
      padding: theme.spacing.xl,
      alignItems: 'center',
    },
    noAnswersText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
    },
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar 
          barStyle={theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content'}
          backgroundColor={theme.colors.background}
          translucent={false}
        />
        
        <Header
          title={t('ask.title')}
          centerAlign
          leftIcon="arrow-back"
          leftIconType='icon'
          rightIconType='icon'
          rightIcon="settings-outline"
          onLeftPress={handleBack}
          onRightPress={handleSettingsPress}
        />
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.statText, { marginTop: theme.spacing.md }]}>
            {t('common.loading')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar 
          barStyle={theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content'}
          backgroundColor={theme.colors.background}
          translucent={false}
        />
        
        <Header
          title={t('ask.title')}
          centerAlign
          leftIcon="arrow-back"
          rightIcon="settings-outline"
          leftIconType='icon'
          rightIconType='icon'
          onLeftPress={handleBack}
          onRightPress={handleSettingsPress}
        />
        
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!questionDetails) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar 
          barStyle={theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content'}
          backgroundColor={theme.colors.background}
          translucent={false}
        />
        
        <Header
          title={t('ask.title')}
          centerAlign
          leftIcon="arrow-back"
          rightIcon="settings-outline"
          leftIconType='icon'
          rightIconType='icon'
          onLeftPress={handleBack}
          onRightPress={handleSettingsPress}
        />
        
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t('ask.questionNotFound')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar 
        barStyle={theme.colors.background === '#ffffff' ? 'dark-content' : 'light-content'}
        backgroundColor={theme.colors.background}
        translucent={false}
      />
      
      <Header
        title={t('ask.title')}
        subtitle={t('ask.subtitle')}
        centerAlign
        leftIcon="arrow-back"
        rightIcon="settings-outline"
        leftIconType='icon'
        rightIconType='icon'
        onLeftPress={handleBack}
        onRightPress={handleSettingsPress}
      />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView 
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Question Card */}
            <View style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <UserAvatar 
                  name={questionDetails.userName || 'User'}
                  imageUri={questionDetails.userImageURL || ''}
                  size="large"
                  style={styles.questionAvatar}
                />
                <View style={styles.questionUserInfo}>
                  <Text style={styles.questionUserName}>{questionDetails.userName}</Text>
                  <Text style={styles.questionTime}>{questionDetails.postedTime}</Text>
                </View>
                <View style={styles.questionBadge}>
                  <Text style={styles.questionBadgeText}>
                    {questionDetails.replyCount} {t('ask.responses')}
                  </Text>
                </View>
                
                {/* Add Delete button if the question belongs to the current user */}
                {authState.user && authState.user.id === questionDetails.userId && (
                  <TouchableOpacity
                    style={styles.actionIcon}
                    onPress={handleDeleteQuestion}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityLabel={t('ask.delete', 'Delete')}
                  >
                    <ResponsiveIcon name="trash" size={18} color={theme.colors.error} type="icon" />
                  </TouchableOpacity>
                )}
              </View>
              
              {questionDetails.title && (
                <Text style={styles.questionTitle}>{questionDetails.title}</Text>
              )}
              
              <Text style={styles.questionText}>{questionDetails.question}</Text>
              
              <View style={styles.questionStats}>
                <View style={styles.statItem}>
                  <ResponsiveIcon name="chat" size={16} color={theme.colors.textSecondary} />
                  <Text style={styles.statText}>
                    {questionDetails.replyCount} {t('ask.replies')}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <ResponsiveIcon name="time" size={16} color={theme.colors.textSecondary} />
                  <Text style={styles.statText}>{questionDetails.postedTime}</Text>
                </View>
              </View>
            </View>

            {/* Answers Section */}
            <View style={styles.answersSection}>
              <View style={styles.answersHeader}>
                <Text style={styles.answersTitle}>
                  {t('ask.answers')} ({questionDetails.answers.length})
                </Text>
                <TouchableOpacity style={styles.addAnswerButton} onPress={handleAddAnswer}>
                  <ResponsiveIcon name="add" size={16} color={theme.colors.background} />
                  <Text style={styles.addAnswerText}>{t('ask.addAnswer')}</Text>
                </TouchableOpacity>
              </View>
              
              {questionDetails.answers.length > 0 ? (
                questionDetails.answers.map((answer, index) => renderAnswer(answer, index))
              ) : (
                <View style={styles.noAnswersContainer}>
                  <Text style={styles.noAnswersText}>{t('ask.noAnswers')}</Text>
                  <TouchableOpacity style={styles.addAnswerButton} onPress={handleAddAnswer}>
                    <ResponsiveIcon name="add" size={16} color={theme.colors.background} />
                    <Text style={styles.addAnswerText}>{t('ask.beFirstToAnswer')}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
      
      {/* Answer Bottom Sheet */}
      <BottomSheet
        isVisible={isAnswerSheetVisible}
        onClose={handleCloseAnswerSheet}
        title={t('ask.addAnswer', 'Add Answer')}
        height={400}
      >
        <View style={{ padding: theme.spacing.md, flex: 1 }}>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.borderRadius.md,
              padding: theme.spacing.md,
              height: 150,
              textAlignVertical: 'top',
              fontSize: theme.typography.fontSizes.md,
              color: theme.colors.text,
              marginBottom: theme.spacing.lg,
            }}
            multiline
            placeholder={t('createAsk.answerPlaceholder', 'Write your answer here...')}
            value={answerText}
            onChangeText={setAnswerText}
          />
          
          <Button
            title={isSubmittingAnswer ? t('common.submitting', 'Submitting...') : t('common.submit', 'Submit')}
            onPress={handleSubmitAnswer}
            variant="primary"
            size="medium"
            fullWidth
            loading={isSubmittingAnswer}
            disabled={isSubmittingAnswer || !answerText.trim()}
          />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
};
