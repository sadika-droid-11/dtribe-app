import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { useTheme } from '@/theme';
import { createTypographyStyles } from '@/utils';

type TypographyVariant = 
  | 'h1' 
  | 'h2' 
  | 'h3' 
  | 'h4' 
  | 'bodyLarge' 
  | 'bodyMedium' 
  | 'bodySmall'
  | 'labelLarge'
  | 'labelMedium'
  | 'labelSmall'
  | 'caption'
  | 'helperText'
  | 'error'
  | 'buttonLarge'
  | 'buttonMedium'
  | 'buttonSmall';

interface TypographyProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  children: React.ReactNode;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'bodyMedium',
  color,
  style,
  children,
  ...props
}) => {
  const { theme } = useTheme();
  const typographyStyles = createTypographyStyles(theme);

  const variantStyle = typographyStyles[variant];
  const colorStyle = color ? { color } : {};

  return (
    <Text
      style={[
        variantStyle,
        colorStyle,
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};
