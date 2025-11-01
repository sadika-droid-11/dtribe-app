# DTribe Typography System

The DTribe app uses a comprehensive typography system that ensures consistent font usage throughout the application.

## Font Families

- **Primary Font**: Montserrat (used for headings, labels, buttons)
- **Secondary Font**: Roboto (used for body text, descriptions, captions)

## Typography Variants

### Headers
- `h1`: Montserrat Bold, 32px - Main page titles
- `h2`: Montserrat Bold, 24px - Section headers  
- `h3`: Montserrat Medium, 18px - Subsection headers
- `h4`: Montserrat Medium, 16px - Card titles

### Body Text
- `bodyLarge`: Roboto Regular, 18px - Large body text
- `bodyMedium`: Roboto Regular, 16px - Standard body text
- `bodySmall`: Roboto Regular, 14px - Small body text

### Labels
- `labelLarge`: Montserrat Medium, 16px - Form labels, menu items
- `labelMedium`: Montserrat Medium, 14px - Small labels
- `labelSmall`: Montserrat Medium, 12px - Tiny labels

### Buttons
- `buttonLarge`: Montserrat Medium, 16px - Large buttons
- `buttonMedium`: Montserrat Medium, 14px - Regular buttons
- `buttonSmall`: Montserrat Medium, 12px - Small buttons

### Utility
- `caption`: Roboto Regular, 12px - Image captions, timestamps
- `helperText`: Roboto Regular, 14px - Helper/hint text
- `error`: Roboto Regular, 14px - Error messages

## Usage

### 1. Typography Component (Recommended)

```tsx
import { Typography } from '@/components';

// Headers
<Typography variant="h1">Main Title</Typography>
<Typography variant="h2">Section Title</Typography>

// Body text
<Typography variant="bodyMedium">Regular paragraph text</Typography>
<Typography variant="bodySmall" color={theme.colors.textSecondary}>
  Small text with custom color
</Typography>

// Labels
<Typography variant="labelLarge">Form Label</Typography>

// Error text
<Typography variant="error">This field is required</Typography>
```

### 2. useTypography Hook

```tsx
import { useTypography } from '@/hooks';

const Component = () => {
  const typography = useTypography();
  
  const styles = StyleSheet.create({
    title: {
      ...typography.h2,
      marginBottom: 16,
    },
    description: {
      ...typography.bodyMedium,
      color: '#666',
    },
  });
  
  return (
    <View>
      <Text style={styles.title}>Title</Text>
      <Text style={styles.description}>Description</Text>
    </View>
  );
};
```

### 3. Direct Font Family Access

```tsx
import { getFontFamily } from '@/utils';

const styles = StyleSheet.create({
  customText: {
    fontFamily: getFontFamily('primary', 'bold'), // Montserrat Bold
    fontSize: 20,
  },
  customBody: {
    fontFamily: getFontFamily('secondary', 'regular'), // Roboto Regular
    fontSize: 16,
  },
});
```

## Component Updates

All core components have been updated to use the typography system:

- ✅ **Typography Component**: New universal text component
- ✅ **Button**: Uses `buttonLarge/Medium/Small` variants
- ✅ **Input**: Uses `labelLarge` for labels, `error` for error text
- ✅ **Header**: Uses `h1` for titles, `bodyLarge` for subtitles
- ✅ **MenuListItem**: Uses appropriate label variants

## Theme Integration

The typography system is fully integrated with the theme system:

```tsx
// Typography styles automatically use theme colors
<Typography variant="h1">Uses theme.colors.text</Typography>
<Typography variant="error">Uses theme.colors.error</Typography>

// Custom colors can be applied
<Typography variant="bodyMedium" color={theme.colors.primary}>
  Custom colored text
</Typography>
```

## Font Loading

Fonts are automatically loaded in `App.tsx` using Expo Google Fonts:

```tsx
// Montserrat variants
Montserrat_300Light
Montserrat_400Regular
Montserrat_500Medium  
Montserrat_700Bold

// Roboto variants
Roboto_300Light
Roboto_400Regular
Roboto_500Medium
Roboto_700Bold
```

## Best Practices

1. **Use Typography Component**: Prefer `<Typography>` over `<Text>` for consistency
2. **Semantic Variants**: Choose variants based on content hierarchy (h1 for main titles, bodyMedium for paragraphs)
3. **Color Consistency**: Use theme colors when possible
4. **Responsive Text**: Typography automatically adapts to theme changes (light/dark mode)
5. **Accessibility**: All typography includes proper line heights for readability

## Migration Guide

To update existing components to use the new typography system:

### Before:
```tsx
<Text style={{
  fontSize: 16,
  fontWeight: 'bold',
  color: theme.colors.text
}}>
  Title
</Text>
```

### After:
```tsx
<Typography variant="labelLarge">
  Title
</Typography>
```

This ensures consistency, automatic theme integration, and proper font family usage throughout the app.
