# DTribe App - Reusable Components

This document describes the reusable components created for the DTribe mobile application.

## BottomSheet Component

A smooth, animated modal component that slides up from the bottom with comprehensive gesture support and status bar synchronization.

### Features

- **Smooth Animations**: Fluid slide-up/down animations with customizable duration
- **Status Bar Sync**: Automatically adjusts status bar color to match sheet background
- **Swipe Gestures**: Built-in swipe-to-dismiss with configurable threshold
- **Snap Points**: Multiple height positions with smooth snapping
- **Auto Height**: Dynamic sizing based on content
- **Backdrop Interaction**: Tap outside to close with customizable backdrop opacity
- **Theme Integration**: Fully integrated with the app's theming system
- **Accessibility**: Proper accessibility handling and screen reader support

### Props

```typescript
interface BottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  height?: number | 'auto';
  showHandle?: boolean;
  enableSwipeDown?: boolean;
  backdropOpacity?: number;
  animationDuration?: number;
  snapPoints?: number[];
  initialSnapIndex?: number;
  onSnapChange?: (index: number) => void;
}
```

### Usage Examples

```tsx
// Basic bottom sheet
<BottomSheet
  isVisible={showSheet}
  onClose={() => setShowSheet(false)}
  title="Settings"
  height={400}
>
  <MenuListItem icon="notifications" title="Notifications" />
</BottomSheet>

// Auto-height sheet
<BottomSheet
  isVisible={showSheet}
  onClose={() => setShowSheet(false)}
  height="auto"
  enableSwipeDown={false}
>
  <Text>Dynamic content that sizes automatically!</Text>
</BottomSheet>

// Snap points sheet
<BottomSheet
  isVisible={showSheet}
  onClose={() => setShowSheet(false)}
  snapPoints={[200, 400, 600]}
  initialSnapIndex={1}
  onSnapChange={(index) => console.log('Snapped to:', index)}
>
  <ScrollView>
    <Text>Swipe up/down to snap between heights</Text>
  </ScrollView>
</BottomSheet>
```

## ResponsiveIcon Component

An intelligent icon/image wrapper that automatically scales based on device resolution and provides a consistent interface for displaying both vector icons and images.

### Features

- **Auto-Scaling**: Automatically adjusts size based on device pixel ratio and screen width
- **Dual Support**: Handles both vector icons (Ionicons) and images (local/remote)
- **Icon Mapping**: Pre-configured mapping for common UI icons
- **Fallback System**: Graceful fallback to default icons when resources fail to load
- **Custom Styling**: Background colors, border radius, and tint color support
- **Responsive Sizes**: Predefined size scales (xs through xxl) plus custom pixel values
- **Shape Variants**: Support for different container shapes
- **Accessibility**: Built-in accessibility labels and touch targets

### Props

```typescript
interface ResponsiveIconProps {
  name: string;
  type?: 'icon' | 'image' | 'auto';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | number;
  color?: string;
  backgroundColor?: string;
  borderRadius?: number;
  style?: ViewStyle;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  tintColor?: string;
  fallbackIcon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  accessibilityLabel?: string;
}
```

### Pre-mapped Icons

The component includes pre-mapped icons for common use cases:

- **Navigation**: home, back, forward, menu, close
- **Actions**: add, edit, delete, search, share, download
- **User**: user, users, profile, login, logout
- **Communication**: chat, call, mail, notification
- **Media**: camera, image, video, music
- **Status**: success, error, warning, info
- **UI Elements**: star, heart, bookmark, settings, help

### Usage Examples

```tsx
// Basic icon
<ResponsiveIcon name="home" size="md" />

// Icon with background
<ResponsiveIcon 
  name="user" 
  size="lg" 
  backgroundColor={theme.colors.primary}
  color="#FFFFFF"
/>

// Custom size with styling
<ResponsiveIcon 
  name="settings" 
  size={32}
  backgroundColor={theme.colors.surface}
  borderRadius={8}
/>

// Remote image
<ResponsiveIcon 
  name="https://example.com/avatar.jpg"
  size="xl"
  borderRadius={20}
/>

// Interactive icon
<ResponsiveIcon 
  name="heart" 
  size="lg"
  onPress={() => toggleFavorite()}
  accessibilityLabel="Toggle favorite"
/>
```

## MenuListItem Component

A customizable menu item component that provides a consistent interface for navigation and action items throughout the app.

### Features

- **Flexible Icon Support**: Uses Expo vector icons with customizable colors
- **Rich Content**: Supports title and description text
- **Multiple Variants**: Default, success, and danger variants with appropriate styling
- **Size Options**: Small, medium, and large sizes
- **Interactive Elements**: Custom right elements (switches, buttons, etc.) with optional arrow
- **Accessibility**: Built-in accessibility labels and roles
- **Theme Integration**: Fully integrated with the app's theming system

### Props

```typescript
interface MenuListItemProps extends TouchableOpacityProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  showArrow?: boolean;
  iconColor?: string;
  rightElement?: React.ReactNode;
  variant?: 'default' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
}
```

### Usage Examples

```tsx
// Basic menu item
<MenuListItem
  icon="person-outline"
  title="Profile Settings"
  description="Manage your personal information"
  onPress={() => navigate('Profile')}
/>

// Menu item with switch
<MenuListItem
  icon="notifications-outline"
  title="Notifications"
  rightElement={<Switch value={enabled} onValueChange={setEnabled} />}
  showArrow={false}
/>

// Danger variant for destructive actions
<MenuListItem
  icon="log-out-outline"
  title="Sign Out"
  variant="danger"
  onPress={handleSignOut}
/>
```

## UserAvatar Component

A flexible avatar component for displaying user profile pictures or initials with various customization options.

### Features

- **Automatic Initials**: Generates initials from user names when no image is provided
- **Multiple Sizes**: Small (40px), medium (60px), large (80px), xlarge (120px)
- **Shape Variants**: Circle, rounded, and square variants
- **Badge Support**: Optional status badges with customizable colors
- **Edit Functionality**: Optional edit icon with callback for avatar changes
- **Image Support**: Displays user images when provided
- **Customizable Styling**: Custom colors, borders, and backgrounds
- **Accessibility**: Proper accessibility labels and roles

### Props

```typescript
interface UserAvatarProps extends TouchableOpacityProps {
  name?: string;
  imageUri?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  showBadge?: boolean;
  badgeColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderWidth?: number;
  borderColor?: string;
  showEditIcon?: boolean;
  onEditPress?: () => void;
  variant?: 'circle' | 'rounded' | 'square';
}
```

### Usage Examples

```tsx
// Basic avatar with initials
<UserAvatar
  name="John Doe"
  size="medium"
  onPress={() => navigate('Profile')}
/>

// Avatar with image and edit capability
<UserAvatar
  name="Jane Smith"
  imageUri="https://example.com/avatar.jpg"
  size="large"
  showEditIcon
  onEditPress={() => openImagePicker()}
/>

// Avatar with badge and custom styling
<UserAvatar
  name="Alex Johnson"
  size="medium"
  showBadge
  badgeColor={theme.colors.success}
  borderWidth={2}
  borderColor={theme.colors.primary}
  variant="rounded"
/>
```

## Integration with Existing Screens

All components have been integrated into the ProfileScreen to demonstrate their usage:

- **UserAvatar**: Replaces the custom avatar implementation with a reusable component
- **MenuListItem**: Replaces the manual menu item styling with consistent, reusable items
- **BottomSheet**: Provides smooth modal experiences for edit profile and component demos
- **ResponsiveIcon**: Used throughout the demo to showcase automatic scaling

## Theme Integration

All components are fully integrated with the DTribe app's theming system:

- Automatic light/dark mode support
- Consistent spacing, colors, and typography
- Responsive to theme changes
- Support for custom theme overrides

## Accessibility

All components include comprehensive accessibility features:

- Proper accessibility roles and labels
- Screen reader support
- Touch target sizing compliance
- High contrast support

## Performance Considerations

### BottomSheet
- Uses native driver for smooth 60fps animations
- Minimal re-renders with proper state management
- Efficient gesture handling with PanResponder

### ResponsiveIcon
- Automatic size calculation cached for performance
- Fallback system prevents render failures
- Efficient icon mapping with minimal lookups

## Future Enhancements

Potential improvements for these components:

### BottomSheet
- Multiple sheet support with z-index management
- Keyboard avoidance
- Spring animations
- Custom gesture recognizers

### ResponsiveIcon
- Image caching for remote URLs
- SVG support
- Icon animation support
- Batch icon loading optimization

### MenuListItem
- Animation support for interactions
- Loading states
- Custom icon components beyond Ionicons
- Nested menu support

### UserAvatar
- Image caching and optimization
- Placeholder images
- Group avatar support
- Animation effects

These components follow the established patterns in the DTribe app and can be easily extended or customized for specific use cases while maintaining consistency across the application.
