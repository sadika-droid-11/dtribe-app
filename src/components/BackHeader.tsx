import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useTheme } from '@/theme';
import { ResponsiveIcon } from './ResponsiveIcon';

interface BackHeaderProps {
  onBackPress: () => void;
  showLogo?: boolean;
}

export const BackHeader: React.FC<BackHeaderProps> = ({ 
  onBackPress, 
  showLogo = true 
}) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    customHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoContainer: {
      flex: 1,
      alignItems: 'flex-start',
    },
    logo: {
      width: 80,
      height: 32,
      resizeMode: 'contain',
    },
    spacer: {
      width: 40, // Same width as back button to center the logo
    },
  });

  return (
    <View style={styles.customHeader}>
      <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
        <ResponsiveIcon name="back" size="md" color={theme.colors.text} />
      </TouchableOpacity>
      
      {showLogo && (
        <View style={styles.logoContainer}>
          <Image 
            source={require('@/assets/images/logo.png')} 
            style={styles.logo}
          />
        </View>
      )}
    </View>
  );
};
