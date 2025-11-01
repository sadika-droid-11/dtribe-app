import React, { useState } from 'react';
import { Image, ImageProps, View } from 'react-native';

/**
 * Safely processes a URL to ensure it's valid for React Native Image components
 * - Handles null/undefined values
 * - Ensures HTTPS is used instead of HTTP
 * - Properly formats URLs
 */
export const safeImageUrl = (url: string | null | undefined): string => {
  // Handle null/undefined case
  if (url === null || url === undefined) return '';
  
  // Trim the string
  const trimmedUrl = url.trim();
  
  // If empty after trimming, return empty string
  if (trimmedUrl === '') return '';
  
  // Force HTTPS if the URL starts with HTTP
  if (trimmedUrl.toLowerCase().startsWith('http:')) {
    return trimmedUrl.replace(/^http:/i, 'https:');
  }
  
  // Ensure URL has a protocol
  if (!trimmedUrl.includes('://')) {
    return `https://${trimmedUrl}`;
  }
  
  return trimmedUrl;
};

/**
 * Enhanced Image component with built-in error handling and placeholder support
 */
export const SafeImage: React.FC<ImageProps & {
  fallbackSource?: any;
}> = ({ source, style, fallbackSource, ...props }) => {
  const [hasError, setHasError] = useState(false);
  
  // Handle string sources
  if (typeof source === 'string') {
    source = { uri: safeImageUrl(source) };
  }
  
  // Handle object sources with uri
  if (source && typeof source === 'object' && 'uri' in source) {
    const sourceUri = source.uri;
    
    // If URI is empty or invalid, show fallback
    if (!sourceUri || hasError) {
      return fallbackSource ? (
        <Image source={fallbackSource} style={style} {...props} />
      ) : null;
    }
    
    // Otherwise use the processed URI
    return (
      <Image 
        source={{ 
          ...source, 
          uri: safeImageUrl(sourceUri),
          cache: 'force-cache'
        }}
        onError={() => setHasError(true)}
        defaultSource={fallbackSource}
        style={style}
        {...props}
      />
    );
  }
  
  // For require() sources or fallbacks when there's an error
  return <Image source={source} style={style} {...props} />;
};

/**
 * Check if an image URL is valid and should be displayed
 */
export const isValidImageUrl = (url: string | null | undefined): boolean => {
  if (url === null || url === undefined) return false;
  
  const trimmedUrl = url.trim();
  if (trimmedUrl === '') return false;
  
  // Check for specific invalid URL patterns
  if (trimmedUrl.endsWith('/Storage/GetFile/')) return false;
  
  return true;
};

export default {
  safeImageUrl,
  SafeImage,
  isValidImageUrl
};
