import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { BottomSheet, ResponsiveIcon, Button, Header, MenuListItem } from '@/components';
import { useSafeArea, getSafeAreaContainerStyles } from '@/utils';

export const NewComponentsDemo: React.FC = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeArea();
  const [showBasicSheet, setShowBasicSheet] = useState(false);
  const [showSnapSheet, setShowSnapSheet] = useState(false);
  const [showAutoSheet, setShowAutoSheet] = useState(false);
  const [currentSnap, setCurrentSnap] = useState(0);
  const [demoSwitch, setDemoSwitch] = useState(false);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      padding: theme.spacing.lg,
    },
    section: {
      marginBottom: theme.spacing.xl,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSizes.lg,
      fontWeight: theme.typography.fontWeights.bold as any,
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    sectionDescription: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.lg,
      lineHeight: 20,
    },
    buttonContainer: {
      gap: theme.spacing.md,
      marginBottom: theme.spacing.lg,
    },
    iconGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-around',
      gap: theme.spacing.lg,
      marginBottom: theme.spacing.xl,
    },
    iconItem: {
      alignItems: 'center',
      minWidth: 80,
    },
    iconLabel: {
      fontSize: theme.typography.fontSizes.xs,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.sm,
      textAlign: 'center',
    },
    sheetContent: {
      paddingVertical: theme.spacing.lg,
    },
    sheetText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: theme.spacing.lg,
    },
    snapInfo: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: theme.spacing.md,
    },
  });

  return (
    <SafeAreaView style={[styles.container, getSafeAreaContainerStyles(insets)]}>
      <Header
        title="New Components Demo"
        subtitle="BottomSheet & ResponsiveIcon"
        centerAlign
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* ResponsiveIcon Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ResponsiveIcon Component</Text>
          <Text style={styles.sectionDescription}>
            Automatically scales icons based on device resolution and screen size. Supports both vector icons and images.
          </Text>
          
          <View style={styles.iconGrid}>
            <View style={styles.iconItem}>
              <ResponsiveIcon name="home" size="sm" />
              <Text style={styles.iconLabel}>Home (sm)</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon name="user" size="md" color={theme.colors.primary} />
              <Text style={styles.iconLabel}>User (md)</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon 
                name="settings" 
                size="lg" 
                backgroundColor={theme.colors.success}
                borderRadius={8}
              />
              <Text style={styles.iconLabel}>Settings (lg)</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon 
                name="star" 
                size="xl" 
                color={theme.colors.warning}
              />
              <Text style={styles.iconLabel}>Star (xl)</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon 
                name="heart" 
                size={40}
                backgroundColor={theme.colors.error}
                color="#FFFFFF"
              />
              <Text style={styles.iconLabel}>Heart (40px)</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon 
                name="shield" 
                size="lg"
                backgroundColor={theme.colors.surface}
                color={theme.colors.primary}
                borderRadius={0}
              />
              <Text style={styles.iconLabel}>Shield (square)</Text>
            </View>
          </View>
        </View>

        {/* BottomSheet Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BottomSheet Component</Text>
          <Text style={styles.sectionDescription}>
            Smooth animated modal with status bar sync, swipe gestures, and snap points support.
          </Text>
          
          <View style={styles.buttonContainer}>
            <Button
              title="Basic Bottom Sheet"
              onPress={() => setShowBasicSheet(true)}
              variant="primary"
              fullWidth
            />
            
            <Button
              title="Snap Points Sheet"
              onPress={() => setShowSnapSheet(true)}
              variant="secondary"
              fullWidth
            />
            
            <Button
              title="Auto Height Sheet"
              onPress={() => setShowAutoSheet(true)}
              variant="outline"
              fullWidth
            />
          </View>
        </View>

        {/* Icons by Category */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Icon Categories</Text>
          <Text style={styles.sectionDescription}>
            Pre-mapped icons for common use cases. Icons automatically fallback if not found.
          </Text>
          
          <View style={styles.iconGrid}>
            <View style={styles.iconItem}>
              <ResponsiveIcon name="success" size="lg" />
              <Text style={styles.iconLabel}>Success</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon name="error" size="lg" />
              <Text style={styles.iconLabel}>Error</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon name="warning" size="lg" />
              <Text style={styles.iconLabel}>Warning</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon name="info" size="lg" />
              <Text style={styles.iconLabel}>Info</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon name="camera" size="lg" />
              <Text style={styles.iconLabel}>Camera</Text>
            </View>
            
            <View style={styles.iconItem}>
              <ResponsiveIcon name="location" size="lg" />
              <Text style={styles.iconLabel}>Location</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Basic Bottom Sheet */}
      <BottomSheet
        isVisible={showBasicSheet}
        onClose={() => setShowBasicSheet(false)}
        title="Basic Bottom Sheet"
        height={400}
        enableSwipeDown={true}
      >
        <View style={styles.sheetContent}>
          <Text style={styles.sheetText}>
            This is a basic bottom sheet with swipe-to-dismiss functionality and status bar color sync.
          </Text>
          
          <MenuListItem
            icon="notifications-outline"
            title="Enable Notifications"
            rightElement={
              <Switch
                value={demoSwitch}
                onValueChange={setDemoSwitch}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            }
            showArrow={false}
          />
          
          <MenuListItem
            icon="share-outline"
            title="Share App"
            description="Tell your friends about this amazing app"
            onPress={() => {
              Alert.alert('Share', 'Share functionality would be implemented here');
            }}
          />
          
          <Button
            title="Close Sheet"
            onPress={() => setShowBasicSheet(false)}
            variant="outline"
            fullWidth
            style={{ marginTop: theme.spacing.lg }}
          />
        </View>
      </BottomSheet>

      {/* Snap Points Bottom Sheet */}
      <BottomSheet
        isVisible={showSnapSheet}
        onClose={() => setShowSnapSheet(false)}
        title="Snap Points Sheet"
        enableSwipeDown={true}
      >
        <View style={styles.sheetContent}>
          <Text style={styles.sheetText}>
            This sheet has multiple snap points. Swipe up/down to snap between different heights.
          </Text>
          
          <Text style={styles.snapInfo}>
            Current snap: {currentSnap + 1} of 3
          </Text>
          
          <MenuListItem
            icon="resize-outline"
            title="Small Height (200px)"
            description="Swipe down or tap to go to smallest size"
            onPress={() => setCurrentSnap(0)}
          />
          
          <MenuListItem
            icon="expand-outline"
            title="Medium Height (400px)"
            description="Default middle size"
            onPress={() => setCurrentSnap(1)}
          />
          
          <MenuListItem
            icon="arrow-up-outline"
            title="Large Height (600px)"
            description="Swipe up or tap for maximum size"
            onPress={() => setCurrentSnap(2)}
          />
          
          <Button
            title="Close Sheet"
            onPress={() => setShowSnapSheet(false)}
            variant="primary"
            fullWidth
            style={{ marginTop: theme.spacing.lg }}
          />
        </View>
      </BottomSheet>

      {/* Auto Height Bottom Sheet */}
      <BottomSheet
        isVisible={showAutoSheet}
        onClose={() => setShowAutoSheet(false)}
        title="Auto Height Sheet"
        enableSwipeDown={true}
      >
        <View style={styles.sheetContent}>
          <Text style={styles.sheetText}>
            This sheet automatically sizes to fit its content.
          </Text>
          
          <ResponsiveIcon 
            name="success" 
            size="xxl" 
            style={{ alignSelf: 'center', marginVertical: theme.spacing.lg }}
          />
          
          <Text style={[styles.sheetText, { fontSize: theme.typography.fontSizes.sm }]}>
            Perfect for dynamic content that varies in size!
          </Text>
          
          <Button
            title="Got it!"
            onPress={() => setShowAutoSheet(false)}
            variant="primary"
            fullWidth
            style={{ marginTop: theme.spacing.lg }}
          />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
};
