import React from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  ImageSourcePropType,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export interface ResponsiveIconProps {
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

// Icon mapping for common icons
const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  // Navigation
  home: 'home-outline',
  back: 'arrow-back-outline',
  forward: 'arrow-forward-outline',
  up: 'arrow-up-outline',
  down: 'arrow-down-outline',
  menu: 'menu-outline',
  close: 'close-outline',
  undo: 'arrow-undo-outline',

  // Actions
  add: 'add-outline',
  edit: 'create-outline',
  delete: 'trash-outline',
  search: 'search-outline',
  filter: 'filter-outline',
  refresh: 'refresh-outline',
  share: 'share-outline',
  download: 'download-outline',
  upload: 'cloud-upload-outline',
  clear: 'close-circle-outline',
  unlike: 'thumbs-up-outline',
  like: 'thumbs-up',

  // User & Profile
  user: 'person-outline',
  users: 'people-outline',
  profile: 'person-circle-outline',
  login: 'log-in-outline',
  logout: 'log-out-outline',
  
  // Communication
  chat: 'chatbubble-outline',
  call: 'call-outline',
  mail: 'mail-outline',
  notification: 'notifications-outline',
  message: 'mail-outline',
  phone: 'call-outline',
  language: 'language-outline',
  
  // Media
  camera: 'camera-outline',
  image: 'image-outline',
  video: 'videocam-outline',
  music: 'musical-notes-outline',
  
  // Status
  success: 'checkmark-circle-outline',
  error: 'close-circle-outline',
  warning: 'warning-outline',
  info: 'information-circle-outline',
  
  // UI Elements
  star: 'star-outline',
  heart: 'heart-outline',
  bookmark: 'bookmark-outline',
  settings: 'settings-outline',
  help: 'help-circle-outline',
  eye: 'eye-outline',
  'eye-off': 'eye-off-outline',
  check: 'checkmark-outline',
  selected: 'checkmark-circle',
  'chevron-down': 'chevron-down-outline',
  'chevron-up': 'chevron-up-outline',
  sparkles: 'sparkles',
  compass: 'compass-outline',
  'at-circle-outline': 'at-outline', // Changed to a valid Ionicons name
  'ellipsis-vertical': 'ellipsis-vertical',

  // Location & Time
  location: 'location-outline',
  time: 'time-outline',
  calendar: 'calendar-outline',
  
  // File & Document
  document: 'document-outline',
  folder: 'folder-outline',
  file: 'document-text-outline',
  
  // Security
  lock: 'lock-closed-outline',
  unlock: 'lock-open-outline',
  shield: 'shield-checkmark-outline',
  key: 'key-outline',
  
  // Input specific
  password: 'lock-closed-outline',
  email: 'mail-outline',
  username: 'person-outline',
  name: 'person-outline',
  
  // Additional icons with their outline variants for flexibility
  globe: 'globe-outline', 
  business: 'business-outline',
  mic: 'mic-outline',
  locate: 'locate-outline',
  notifications: 'notifications-outline',
  
  // Default fallback
  default: 'help-circle-outline',
};

// Image mapping for common images (you can extend this with your app's assets)
const IMAGE_MAP: Record<string, ImageSourcePropType> = {
  // Add your image mappings here
  logo: require('@/assets/images/logo.png'),
  'logo-black': require('@/assets/images/logo-black.png'),
  location: require('@/assets/images/location.png'),
  welcome: require('@/assets/images/welcome.png'),
  'onboarding-1': require('@/assets/images/onboarding-1.png'),
  'onboarding-2': require('@/assets/images/onboarding-2.png'),
  'onboarding-3': require('@/assets/images/onboarding-3.png'),
  menu: require('@/assets/icons/menu.png'),
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const ResponsiveIcon: React.FC<ResponsiveIconProps> = ({
  name,
  type = 'auto',
  size = 'md',
  color,
  backgroundColor,
  borderRadius,
  style,
  resizeMode = 'cover',
  tintColor,
  fallbackIcon = 'help-circle-outline',
  onPress,
  accessibilityLabel,
}) => {
  const { theme } = useTheme();

  // Calculate responsive size based on screen width and device pixel ratio
  const getResponsiveSize = (): number => {
    const baseSize = typeof size === 'number' ? size : getSizeValue(size);
    const pixelRatio = Dimensions.get('window').scale;
    const screenWidthFactor = SCREEN_WIDTH / 375; // Base on iPhone X width
    
    return Math.round(baseSize * screenWidthFactor * pixelRatio) / pixelRatio;
  };

  const getSizeValue = (sizeKey: string): number => {
    const sizeMap = {
      xs: 12,
      sm: 16,
      md: 24,
      lg: 32,
      xl: 40,
      xxl: 48,
    };
    return sizeMap[sizeKey as keyof typeof sizeMap] || 24;
  };

  const responsiveSize = getResponsiveSize();
  const iconColor = color || theme.colors.text;

  // Determine if it's an icon or image
  const isImage = type === 'image' || (type === 'auto' && IMAGE_MAP[name]);
  const isIcon = type === 'icon' || (type === 'auto' && ICON_MAP[name]);

  // Check if it's a URL
  const isUrl = name.startsWith('http') || name.startsWith('data:');

  const containerStyle: ViewStyle = {
    width: responsiveSize,
    height: responsiveSize,
    backgroundColor,
    borderRadius: borderRadius !== undefined ? borderRadius : (backgroundColor ? responsiveSize / 2 : 0),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  };

  const styles = StyleSheet.create({
    container: containerStyle,
    image: {
      width: responsiveSize,
      height: responsiveSize,
      tintColor,
    },
  });

  const renderContent = () => {
    // Render URL image
    if (isUrl) {
      return (
        <Image
          source={{ uri: name }}
          style={styles.image}
          resizeMode={resizeMode}
          accessibilityLabel={accessibilityLabel || `Image: ${name}`}
          onError={() => {
            // Could implement fallback logic here
          }}
        />
      );
    }

    // Render local image
    if (isImage && IMAGE_MAP[name]) {
      return (
        <Image
          source={IMAGE_MAP[name]}
          style={styles.image}
          resizeMode={resizeMode}
          accessibilityLabel={accessibilityLabel || `Image: ${name}`}
        />
      );
    }

  // Render icon
  if (isIcon || ICON_MAP[name]) {
    // Check if the name directly exists in Ionicons.glyphMap
    const isDirectIonicon = Object.keys(Ionicons.glyphMap).includes(name);
    
    let iconName: keyof typeof Ionicons.glyphMap;
    if (ICON_MAP[name]) {
      iconName = ICON_MAP[name];
    } else if (isDirectIonicon) {
      iconName = name as keyof typeof Ionicons.glyphMap;
    } else {
      iconName = fallbackIcon;
    }
    
    return (
      <Ionicons
        name={iconName}
        size={responsiveSize}
        color={iconColor}
        accessibilityLabel={accessibilityLabel || `Icon: ${name}`}
      />
    );
  }    // Fallback to default icon
    return (
      <Ionicons
        name={fallbackIcon}
        size={responsiveSize}
        color={iconColor}
        accessibilityLabel={accessibilityLabel || `Icon: ${name} (fallback)`}
      />
    );
  };

  const ContainerComponent = onPress ? 
    ({ children, ...props }: any) => (
      <View {...props} onTouchEnd={onPress}>
        {children}
      </View>
    ) : View;

  return (
    <ContainerComponent
      style={[styles.container, style]}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={accessibilityLabel}
    >
      {renderContent()}
    </ContainerComponent>
  );
};

// Export utility functions for external use
export const addIconMapping = (key: string, iconName: keyof typeof Ionicons.glyphMap) => {
  ICON_MAP[key] = iconName;
};

export const addImageMapping = (key: string, imageSource: ImageSourcePropType) => {
  IMAGE_MAP[key] = imageSource;
};

export const getAvailableIcons = () => Object.keys(ICON_MAP);
export const getAvailableImages = () => Object.keys(IMAGE_MAP);
