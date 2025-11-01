import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import { Header } from '@/components';
import { MainTabParamList } from '@/types';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

type NotificationsScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Notifications'>;

interface Props {
  navigation: NotificationsScreenNavigationProp;
}

export const NotificationsScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      padding: theme.spacing.lg,
    },
    notificationCard: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    notificationIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: theme.spacing.md,
    },
    notificationContent: {
      flex: 1,
    },
    notificationTitle: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.semiBold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    notificationText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      lineHeight: 20,
      marginBottom: theme.spacing.xs,
    },
    notificationTime: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.textSecondary,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.primary,
      marginLeft: theme.spacing.sm,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    emptyIcon: {
      marginBottom: theme.spacing.lg,
    },
    emptyTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: theme.spacing.sm,
    },
    emptyDescription: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
  });

  const sampleNotifications = [
    {
      id: '1',
      title: 'Welcome to DTribe!',
      message: 'Thanks for joining our community. Explore and connect with others.',
      time: '2 hours ago',
      icon: 'checkmark-circle',
      isRead: false,
    },
    {
      id: '2',
      title: 'New Question Posted',
      message: 'Someone asked about React Native best practices.',
      time: '1 day ago',
      icon: 'help-circle',
      isRead: true,
    },
    {
      id: '3',
      title: 'Profile Updated',
      message: 'Your profile information has been successfully updated.',
      time: '2 days ago',
      icon: 'person',
      isRead: true,
    },
  ];

  const getIconName = (iconType: string): keyof typeof Ionicons.glyphMap => {
    switch (iconType) {
      case 'checkmark-circle':
        return 'checkmark-circle';
      case 'help-circle':
        return 'help-circle';
      case 'person':
        return 'person';
      default:
        return 'notifications';
    }
  };

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]}>
      <Header
        title={t('notifications.title')}
        subtitle={t('notifications.subtitle')}
        centerAlign
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {sampleNotifications.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>{t('notifications.recent')}</Text>
            {sampleNotifications.map((notification) => (
              <TouchableOpacity key={notification.id} style={styles.notificationCard}>
                <View style={styles.notificationIconContainer}>
                  <Ionicons 
                    name={getIconName(notification.icon)} 
                    size={20} 
                    color={theme.colors.background} 
                  />
                </View>
                <View style={styles.notificationContent}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    {!notification.isRead && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.notificationText}>{notification.message}</Text>
                  <Text style={styles.notificationTime}>{notification.time}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons 
              name="notifications-outline" 
              size={80} 
              color={theme.colors.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>{t('notifications.emptyTitle')}</Text>
            <Text style={styles.emptyDescription}>{t('notifications.emptyDescription')}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
