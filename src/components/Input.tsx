import React, { useState } from 'react';
import {
  TextInput,
  TextInputProps,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useTheme } from '@/theme';
import { createTypographyStyles } from '@/utils';
import { Typography } from './Typography';
import { ResponsiveIcon } from './ResponsiveIcon';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  fullWidth?: boolean;
  leftIcon?: string; // Icon name for ResponsiveIcon (e.g., 'user', 'mail', 'search')
  showClearIcon?: boolean; // Whether to show clear icon when text is present
  onClear?: () => void; // Custom clear handler
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  fullWidth = true,
  leftIcon,
  showClearIcon = true,
  onClear,
  style,
  value,
  onChangeText,
  ...props
}) => {
  const { theme } = useTheme();
  const typographyStyles = createTypographyStyles(theme);
  const [internalValue, setInternalValue] = useState(value || '');

  // Use controlled or uncontrolled value
  const inputValue = value !== undefined ? value : internalValue;
  const hasValue = inputValue && inputValue.length > 0;

  const handleChangeText = (text: string) => {
    if (value === undefined) {
      setInternalValue(text);
    }
    onChangeText?.(text);
  };

  const handleClear = () => {
    const clearValue = '';
    if (value === undefined) {
      setInternalValue(clearValue);
    }
    onChangeText?.(clearValue);
    onClear?.();
  };

  const styles = StyleSheet.create({
    container: {
      width: fullWidth ? '100%' : undefined,
      marginBottom: theme.spacing.md,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: error ? theme.colors.error : theme.colors.border,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.md,
    },
    leftIconContainer: {
      marginRight: theme.spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },
    input: {
      flex: 1,
      paddingVertical: theme.spacing.md,
      fontSize: theme.typography.fontSizes.md,
      fontFamily: theme.typography.fontFamilies.primary,
      color: theme.colors.text,
      ...typographyStyles.bodyMedium,
    },
    clearIconContainer: {
      marginLeft: theme.spacing.sm,
      padding: theme.spacing.xs,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: theme.borderRadius.sm,
    },
  });

  return (
    <View style={styles.container}>
      {label && (
        <Typography 
          variant="labelLarge" 
          style={{ marginBottom: theme.spacing.sm }}
        >
          {label}
        </Typography>
      )}
      
      <View style={styles.inputContainer}>
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            <ResponsiveIcon 
              name={leftIcon}
              size="sm"
              type={'icon'}
              color={theme.colors.textSecondary}
            />
          </View>
        )}
        
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={theme.colors.textSecondary}
          value={inputValue}
          onChangeText={handleChangeText}
          {...props}
        />
        
        {showClearIcon && hasValue && (
          <TouchableOpacity
            style={styles.clearIconContainer}
            onPress={handleClear}
            activeOpacity={0.7}
          >
            <ResponsiveIcon 
              name="close"
              size="sm"
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      
      {error && (
        <Typography 
          variant="error" 
          style={{ marginTop: theme.spacing.xs }}
        >
          {error}
        </Typography>
      )}
    </View>
  );
};
