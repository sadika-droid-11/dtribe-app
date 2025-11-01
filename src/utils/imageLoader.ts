import { ImageSourcePropType } from 'react-native';

/**
 * Safely loads an image resource with error handling
 * Returns default placeholder image if the requested image cannot be loaded
 * 
 * @param imagePath - Path to the image resource
 * @param defaultImage - Default image to use if loading fails
 * @returns The image source
 */
export const safeImageLoader = (
  imagePath: any, 
  defaultImage: ImageSourcePropType
): ImageSourcePropType => {
  try {
    // For require() static imports
    if (typeof imagePath === 'number') {
      return imagePath;
    }
    
    // For dynamic imports or network images (as objects with uri)
    if (imagePath && typeof imagePath === 'object' && 'uri' in imagePath) {
      return imagePath.uri ? imagePath : defaultImage;
    }
    
    // For string URIs
    if (typeof imagePath === 'string' && imagePath.trim() !== '') {
      return { uri: imagePath };
    }
    
    // Default fallback
    return defaultImage;
  } catch (error) {
    console.warn('Error loading image:', error);
    return defaultImage;
  }
};

/**
 * Validates if an image source is valid and not empty
 * 
 * @param source - The image source to validate
 * @returns boolean indicating if the source is valid
 */
export const isValidImageSource = (source: any): boolean => {
  if (!source) return false;
  
  // For require() static imports (number type)
  if (typeof source === 'number') return true;
  
  // For objects with uri property (remote images)
  if (typeof source === 'object' && 'uri' in source) {
    return !!source.uri;
  }
  
  // For string URIs
  if (typeof source === 'string') {
    return source.trim() !== '';
  }
  
  return false;
};
