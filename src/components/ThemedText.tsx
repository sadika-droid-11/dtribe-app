import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

interface ThemedTextProps extends TextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'button';
  color?: string;
}

export const ThemedText: React.FC<ThemedTextProps> = ({
  children,
  style,
  variant = 'body',
  color,
  ...props
}) => {
  const { theme } = useTheme();

  const getVariantStyle = () => {
    switch (variant) {
      case 'h1':
        return {
          fontSize: theme.typography.fontSizes.xxl,
          fontWeight: '700' as const,
          lineHeight: theme.typography.fontSizes.xxl * 1.2,
        };
      case 'h2':
        return {
          fontSize: theme.typography.fontSizes.xl,
          fontWeight: '600' as const,
          lineHeight: theme.typography.fontSizes.xl * 1.2,
        };
      case 'h3':
        return {
          fontSize: theme.typography.fontSizes.lg,
          fontWeight: '600' as const,
          lineHeight: theme.typography.fontSizes.lg * 1.2,
        };
      case 'body':
        return {
          fontSize: theme.typography.fontSizes.md,
          fontWeight: '400' as const,
          lineHeight: theme.typography.fontSizes.md * 1.4,
        };
      case 'caption':
        return {
          fontSize: theme.typography.fontSizes.sm,
          fontWeight: '400' as const,
          lineHeight: theme.typography.fontSizes.sm * 1.3,
        };
      case 'button':
        return {
          fontSize: theme.typography.fontSizes.md,
          fontWeight: '500' as const,
          lineHeight: theme.typography.fontSizes.md * 1.2,
        };
      default:
        return {
          fontSize: theme.typography.fontSizes.md,
          fontWeight: '400' as const,
          lineHeight: theme.typography.fontSizes.md * 1.4,
        };
    }
  };

  const styles = StyleSheet.create({
    text: {
      color: color || theme.colors.text,
      fontFamily: theme.typography.fontFamilies.primary,
      ...getVariantStyle(),
    },
  });

  return (
    <Text style={[styles.text, style]} {...props}>
      {children}
    </Text>
  );
};
