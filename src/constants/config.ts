import { Dimensions } from 'react-native';

// API configuration
export const API_BASE_URL = 'https://dtribe.net/api/';

// App configuration
export const APP_CONFIG = {
  // General
  DevMode: true,  
  appName: 'Dtribe',
  appVersion: '1.0.0',

  // API
  apiTimeout: 15000, // 15 seconds

  // Auth
  tokenRefreshThreshold: 5 * 60 * 1000, // 5 minutes in milliseconds

  // Cache
  cacheTime: 30 * 60 * 1000, // 30 minutes in milliseconds

  // Pagination
  defaultPageSize: 10,

  // Location
  defaultLocation: {
    latitude: 37.7749,
    longitude: -122.4194,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
};

const { width, height } = Dimensions.get('window');

export const WINDOW_WIDTH = width;

export const WINDOW_HEIGHT = height;
