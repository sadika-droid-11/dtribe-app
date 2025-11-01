# ScreenHeader Component

A flexible and reusable header component for React Native screens with support for navigation, customizable content, and shadow effects.

## Features

- ✅ Customizable title and subtitle
- ✅ Left and right content areas
- ✅ Built-in navigation buttons (back, menu, search, settings)
- ✅ Automatic drawer navigation integration
- ✅ Shadow effect at the bottom
- ✅ Safe area handling
- ✅ StatusBar configuration
- ✅ Theme integration

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | - | **Required**. Header title |
| `subtitle` | `string` | - | Optional subtitle below the title |
| `showBackButton` | `boolean` | `false` | Show back arrow button |
| `showMenuButton` | `boolean` | `false` | Show hamburger menu button |
| `showSearchButton` | `boolean` | `false` | Show search icon button |
| `showSettingsButton` | `boolean` | `false` | Show settings icon button |
| `leftContent` | `React.ReactNode` | - | Custom content for the left section |
| `rightContent` | `React.ReactNode` | - | Custom content for the right section |
| `backgroundColor` | `string` | `theme.colors.primary` | Header background color |
| `textColor` | `string` | `theme.colors.background` | Header text color |
| `onBackPress` | `() => void` | - | Back button press handler |
| `onMenuPress` | `() => void` | - | Menu button press handler |
| `onSearchPress` | `() => void` | - | Search button press handler |
| `onSettingsPress` | `() => void` | - | Settings button press handler |
| `statusBarStyle` | `'default' \| 'light-content' \| 'dark-content'` | `'light-content'` | StatusBar style |
| `navigation` | `any` | - | Navigation prop for automatic drawer handling |
| `showShadow` | `boolean` | `true` | Whether to show shadow at the bottom |

## Usage Examples

### Basic Header with Title
```tsx
<ScreenHeader title="My Screen" />
```

### Header with Menu and Search
```tsx
<ScreenHeader
  title="Ask Local"
  showMenuButton={true}
  showSearchButton={true}
  navigation={navigation}
  onSearchPress={() => console.log('Search pressed')}
/>
```

### Header with Custom Left and Right Content
```tsx
<ScreenHeader
  title="Ask Local"
  showMenuButton={true}
  showSearchButton={true}
  navigation={navigation}
  leftContent={
    <View style={styles.leftContent}>
      <ResponsiveIcon name="location" size={20} color={theme.colors.background} />
    </View>
  }
  rightContent={
    <View style={styles.pointsContainer}>
      <ResponsiveIcon name="star" size={16} color={theme.colors.background} />
      <Text style={styles.points}>120 pts</Text>
    </View>
  }
/>
```

### Header with Back Button
```tsx
<ScreenHeader
  title="Detail Screen"
  showBackButton={true}
  onBackPress={() => navigation.goBack()}
/>
```

### Header with Custom Colors and No Shadow
```tsx
<ScreenHeader
  title="Custom Header"
  backgroundColor="#FF6B6B"
  textColor="#FFFFFF"
  showShadow={false}
  statusBarStyle="light-content"
/>
```

## Automatic Drawer Navigation

When you pass the `navigation` prop and set `showMenuButton={true}`, the component will automatically handle opening the drawer when the menu button is pressed. You don't need to provide an `onMenuPress` handler in this case.

```tsx
<ScreenHeader
  title="My Screen"
  showMenuButton={true}
  navigation={navigation} // Automatically handles drawer opening
/>
```

## Styling

The component uses the theme system for consistent styling. The main styles include:

- **Shadow Effect**: Configurable shadow at the bottom of the header
- **Safe Area**: Automatic handling of device safe areas
- **Icon Buttons**: Consistent touch target sizes and padding
- **Typography**: Uses theme typography settings

## Integration with Existing Screens

The ScreenHeader component is designed to replace existing custom header implementations. It provides a consistent look and feel across the entire application while offering flexibility for customization.

### Migration Example

**Before:**
```tsx
<View style={styles.header}>
  <Text style={styles.headerTitle}>{t('screen.title')}</Text>
  <TouchableOpacity onPress={openDrawer}>
    <Ionicons name="menu" size={24} color={theme.colors.text} />
  </TouchableOpacity>
</View>
```

**After:**
```tsx
<ScreenHeader
  title={t('screen.title')}
  showMenuButton={true}
  navigation={navigation}
/>
```
