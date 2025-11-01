import React from 'react';
import {
  View,
  Text,
  TextInput as RNTextInput,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { useTheme } from '@/theme';

interface CustomTextInputProps extends TextInputProps {
  label: string;
  error?: string;
}

export const TextInput: React.FC<CustomTextInputProps> = ({
  label,
  error,
  style,
  ...props
}) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      marginBottom: theme.spacing.md,
    },
    label: {
      fontSize: theme.typography.fontSizes.md,
      fontWeight: '600' as const,
      color: theme.colors.text,
      fontFamily: theme.typography.fontFamilies.primary,
      marginBottom: theme.spacing.md,
    },
    input: {
      borderWidth: 1,
      borderColor: error ? theme.colors.error : theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
      fontFamily: theme.typography.fontFamilies.primary,
    },
    errorText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.error,
      marginTop: theme.spacing.xs,
      fontFamily: theme.typography.fontFamilies.primary,
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <RNTextInput
        style={[styles.input, style]}
        placeholderTextColor={theme.colors.textSecondary}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};
