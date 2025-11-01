import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '@/components';
import { useTheme } from '@/theme';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';
import { MainTabParamList } from '@/types';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { DrawerActions } from '@react-navigation/native';

type ExploreScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Explore'>;

interface Props {
  navigation: ExploreScreenNavigationProp;
}

export const ExploreScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();
  const [searchQuery, setSearchQuery] = useState('');

  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.background,
      ...getSafeAreaContainerStyles(insets),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.surface,
    },
    headerTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
    },
    menuButton: {
      padding: theme.spacing.sm,
    },
    content: {
      flex: 1,
      padding: theme.spacing.lg,
      paddingBottom: 120, // Added extra padding for bottom content
    },
    sectionContainer: {
      marginBottom: theme.spacing.xl,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    categoriesContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.md,
    },
    categoryCard: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      alignItems: 'center',
      minWidth: 100,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    categoryIcon: {
      fontSize: 30,
      marginBottom: theme.spacing.sm,
    },
    categoryText: {
      fontSize: theme.typography.fontSizes.sm,
      fontWeight: theme.typography.fontWeights.medium as any,
      color: theme.colors.text,
      textAlign: 'center',
    },
    trendingCard: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      shadowColor: theme.colors.text,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    trendingTitle: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: theme.typography.fontWeights.medium as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
    },
    trendingDescription: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
    },
    trendingBadge: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.sm,
      alignSelf: 'flex-start',
      marginTop: theme.spacing.sm,
    },
    trendingBadgeText: {
      fontSize: theme.typography.fontSizes.xs,
      color: '#FFFFFF',
      fontWeight: theme.typography.fontWeights.bold as any,
    },
  });

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const categories = [
    { id: '1', icon: '🍽️', name: t('explore.categoryTypes.restaurants') || 'Restaurants' },
    { id: '2', icon: '🎭', name: t('explore.categoryTypes.events') || 'Events' },
    { id: '3', icon: '🏪', name: t('explore.categoryTypes.shopping') || 'Shopping' },
    { id: '4', icon: '🏃', name: t('explore.categoryTypes.sports') || 'Sports' },
    { id: '5', icon: '🎨', name: t('explore.categoryTypes.arts') || 'Arts' },
    { id: '6', icon: '🌳', name: t('explore.categoryTypes.nature') || 'Nature' },
  ];

  const trendingItems = [
    {
      id: '1',
      title: t('explore.events.summerFoodFestival'),
      description: t('explore.events.summerFoodFestivalDesc'),
      trending: 'HOT',
    },
    {
      id: '2',
      title: t('explore.events.downtownArtWalk'),
      description: t('explore.events.downtownArtWalkDesc'),
      trending: 'TRENDING',
    },
    {
      id: '3',
      title: t('explore.events.techMeetup'),
      description: t('explore.events.techMeetupDesc'),
      trending: 'NEW',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('explore.title')}</Text>
        <TouchableOpacity style={styles.menuButton} onPress={openDrawer}>
          <Ionicons 
            name="menu" 
            size={24} 
            color={theme.colors.text} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Input
          placeholder={t('explore.searchPlaceholder')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon="search"
          showClearIcon={true}
          style={{ marginBottom: theme.spacing.xl }}
        />

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('explore.categories')}</Text>
          <View style={styles.categoriesContainer}>
            {categories.map((category) => (
              <TouchableOpacity key={category.id} style={styles.categoryCard}>
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={styles.categoryText}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('explore.trending')}</Text>
          {trendingItems.map((item) => (
            <TouchableOpacity key={item.id} style={styles.trendingCard}>
              <Text style={styles.trendingTitle}>{item.title}</Text>
              <Text style={styles.trendingDescription}>{item.description}</Text>
              <View style={styles.trendingBadge}>
                <Text style={styles.trendingBadgeText}>{item.trending}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
