# Layout System (Common Styles)

This document outlines the comprehensive layout system (formerly common styles) implemented for the DTribe app to ensure consistent styling across all components and screens.

## Overview

The layout system provides a centralized way to handle consistent styling patterns throughout the application. It includes standardized containers, layouts, spacing, cards, shadows, and more.

## Usage

### Import the Hook

```tsx
import { useLayout } from '@/hooks';

// In your component
const layout = useLayout();
```

### Basic Example

```tsx
import React from 'react';
import { View, SafeAreaView } from 'react-native';
import { useLayout } from '@/hooks';

export const MyScreen = () => {
  const layout = useLayout();
  
  return (
    <SafeAreaView style={layout.container}>
      <View style={layout.centeredContent}>
        <View style={layout.headerContainer}>
          {/* Header content */}
        </View>
        <View style={layout.formContainer}>
          {/* Form content */}
        </View>
        <View style={layout.buttonContainer}>
          {/* Button content */}
        </View>
      </View>
    </SafeAreaView>
  );
};
```

## Available Styles

### Container Styles

- `container` - Basic full-screen container with theme background
- `safeContainer` - Safe area container
- `scrollContainer` - Container for scrollable content
- `centeredContainer` - Full-screen container with centered content
- `keyboardContainer` - Container for keyboard avoiding views

### Content Styles

- `content` - Basic content container with horizontal padding
- `centeredContent` - Centered content with horizontal padding
- `paddedContent` - Content with all-around padding
- `scrollContent` - Content for scroll views

### Layout Styles

- `row` - Horizontal flex layout
- `rowCentered` - Horizontal flex layout with centered items
- `rowSpaceBetween` - Horizontal flex with space between items
- `column` - Vertical flex layout
- `columnCentered` - Vertical flex layout with centered items

### Form Styles

- `headerContainer` - Standard header spacing
- `headerCentered` - Centered header container
- `formContainer` - Form wrapper with standard spacing
- `inputContainer` - Individual input spacing
- `buttonContainer` - Button wrapper with top margin
- `buttonRow` - Horizontal button layout with gaps

### Card Styles

- `card` - Basic card with surface background and border radius
- `cardElevated` - Card with shadow/elevation
- `cardBordered` - Card with border instead of shadow

### Spacing Utilities

#### Gaps
- `spacingXS` to `spacingXL` - Different gap sizes for flex containers

#### Margins
- `marginTopXS` to `marginTopXL` - Top margins
- `marginBottomXS` to `marginBottomXL` - Bottom margins
- `marginHorizontalXS` to `marginHorizontalXL` - Horizontal margins
- `marginVerticalXS` to `marginVerticalXL` - Vertical margins

#### Paddings
- `paddingXS` to `paddingXL` - All-around padding
- `paddingHorizontalXS` to `paddingHorizontalXL` - Horizontal padding
- `paddingVerticalXS` to `paddingVerticalXL` - Vertical padding

### Visual Effects

#### Border Radius
- `borderRadius` to `borderRadiusXL` - Different border radius sizes

#### Shadows
- `shadowSM` - Small shadow
- `shadowMD` - Medium shadow
- `shadowLG` - Large shadow

#### Position
- `absolute` - Absolute positioning
- `absoluteTop` - Absolute positioned at top
- `absoluteBottom` - Absolute positioned at bottom
- `absoluteCenter` - Absolute positioned and centered

### Flex Utilities

- `flex1` - flex: 1
- `flexGrow` - flexGrow: 1
- `flexShrink` - flexShrink: 1

### Alignment Utilities

- `alignCenter`, `alignStart`, `alignEnd` - alignItems values
- `justifyCenter`, `justifyStart`, `justifyEnd` - justifyContent values
- `justifySpaceBetween`, `justifySpaceAround`, `justifySpaceEvenly` - justify distributions

## Migration Guide

### From Custom Styles to Layout System

**Before:**
```tsx
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  headerContainer: {
    marginBottom: theme.spacing.xl,
  },
  buttonContainer: {
    marginTop: theme.spacing.lg,
  },
});
```

**After:**
```tsx
const layout = useLayout();

// Use directly in JSX:
<SafeAreaView style={layout.container}>
  <View style={layout.centeredContent}>
    <View style={layout.headerContainer}>
    <View style={layout.buttonContainer}>
```

### Combining Styles

You can combine layout styles with custom styles:

```tsx
const styles = StyleSheet.create({
  customHeader: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
  },
});

// In JSX:
<View style={[layout.headerContainer, styles.customHeader]}>
```

### Custom Spacing

For spacing that's not covered by standard utilities:

```tsx
<View style={[layout.headerContainer, { marginBottom: theme.spacing.xl * 2 }]}>
```

## Benefits

1. **Consistency** - Ensures consistent spacing, layouts, and visual patterns
2. **Maintainability** - Changes to common patterns can be made in one place
3. **Developer Experience** - Faster development with pre-built style patterns
4. **Theme Integration** - Automatically adapts to theme changes
5. **Type Safety** - Full TypeScript support with intellisense

## Best Practices

1. **Use Layout System First** - Always check if a layout style exists before creating custom styles
2. **Combine When Needed** - Use array syntax to combine layout and custom styles
3. **Keep Custom Minimal** - Only create custom styles for truly unique styling needs
4. **Follow Naming** - Use descriptive names that match the layout system pattern
5. **Document Exceptions** - Comment when you need to deviate from layout patterns

## Examples

### Auth Screen Pattern
```tsx
<SafeAreaView style={layout.container}>
  <KeyboardAvoidingView style={layout.keyboardContainer}>
    <View style={layout.centeredContent}>
      <View style={layout.headerContainer}>
        <Header title="Welcome" />
      </View>
      <View style={layout.formContainer}>
        <Input label="Email" />
        <Input label="Password" />
      </View>
      <View style={layout.buttonContainer}>
        <Button title="Sign In" />
      </View>
    </View>
  </KeyboardAvoidingView>
</SafeAreaView>
```

### List Screen Pattern
```tsx
<SafeAreaView style={layout.container}>
  <ScrollView style={layout.paddedContent}>
    <View style={layout.headerContainer}>
      <Typography variant="h2">Settings</Typography>
    </View>
    {items.map(item => (
      <TouchableOpacity key={item.id} style={layout.cardBordered}>
        <Typography variant="labelLarge">{item.title}</Typography>
      </TouchableOpacity>
    ))}
  </ScrollView>
</SafeAreaView>
```

### Modal/Dialog Pattern
```tsx
<View style={layout.centeredContainer}>
  <View style={[layout.card, layout.shadowLG]}>
    <View style={layout.headerContainer}>
      <Typography variant="h4">Confirm Action</Typography>
    </View>
    <Typography variant="bodyMedium">Are you sure?</Typography>
    <View style={layout.buttonRow}>
      <Button title="Cancel" variant="outline" />
      <Button title="Confirm" />
    </View>
  </View>
</View>
```

## Implementation Status

### ✅ Completed
- Layout system created (renamed from common styles)
- useLayout hook implemented (renamed from useCommonStyles)
- AccountCreationScreen migrated to use layout
- GetStartedScreen migrated to use layout
- HomeScreen migrated to use layout
- Documentation updated

### 🔄 In Progress
- Migrating remaining screens to use layout system
- Component library updates

### 📋 Todo
- Profile screen migration
- Settings screen migration
- Explore screen migration
- All remaining auth screens
- Navigation components migration
- Bottom sheet components migration

This system ensures that all screens and components follow consistent design patterns while maintaining flexibility for unique design requirements.
