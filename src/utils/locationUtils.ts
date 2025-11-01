import * as Location from 'expo-location';

export interface LocationData {
  latitude: number;
  longitude: number;
}

export interface LocationResult {
  success: boolean;
  location?: LocationData;
  error?: string;
}

export interface AddressData {
  street?: string;
  city?: string;
  region?: string;
  country?: string;
  postalCode?: string;
  formattedAddress?: string;
}

export interface AddressResult {
  success: boolean;
  address?: AddressData;
  error?: string;
}

/**
 * Check if location permissions are granted
 */
export const checkLocationPermissions = async (): Promise<boolean> => {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    return false;
  }
};

/**
 * Request location permissions
 */
export const requestLocationPermissions = async (): Promise<boolean> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    return false;
  }
};

/**
 * Get current device location
 */
export const getCurrentLocation = async (): Promise<LocationResult> => {
  try {
    // Check if location services are enabled
    const isLocationEnabled = await Location.hasServicesEnabledAsync();
    if (!isLocationEnabled) {
      return {
        success: false,
        error: 'Location services are disabled. Please enable location services.'
      };
    }

    // Check permissions
    const hasPermission = await checkLocationPermissions();
    if (!hasPermission) {
      const permissionGranted = await requestLocationPermissions();
      if (!permissionGranted) {
        return {
          success: false,
          error: 'Location permission denied. Please allow location access to continue.'
        };
      }
    }

    // Get current position
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      timeInterval: 10000, // 10 seconds timeout
    });

    return {
      success: true,
      location: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get location'
    };
  }
};

/**
 * Check if location services are available and get location
 * Returns null if location is not available
 */
export const getLocationIfAvailable = async (): Promise<LocationData | null> => {
  try {
    // Do not request permissions here. This helper should be non-interactive and
    // only return a location if services are enabled and permissions are already granted.
    const isLocationEnabled = await Location.hasServicesEnabledAsync();
    if (!isLocationEnabled) return null;

    const hasPermission = await checkLocationPermissions();
    if (!hasPermission) return null;

    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch (error) {
    return null;
  }
};

/**
 * Get address from coordinates using reverse geocoding
 */
export const getAddressFromCoordinates = async (
  latitude: number,
  longitude: number
): Promise<AddressResult> => {
  try {
    const result = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (result && result.length > 0) {
      const address = result[0];
      const formattedAddress = [
        address.name,
        address.street,
        address.city,
        address.region,
      ].filter(Boolean).join(', ');

      return {
        success: true,
        address: {
          street: address.street || undefined,
          city: address.city || undefined,
          region: address.region || undefined,
          country: address.country || undefined,
          postalCode: address.postalCode || undefined,
          formattedAddress: formattedAddress || 'Current Location',
        },
      };
    }

    return {
      success: false,
      error: 'No address found for these coordinates',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get address',
    };
  }
};

/**
 * Get current location with address
 */
export const getCurrentLocationWithAddress = async (): Promise<{
  success: boolean;
  location?: LocationData;
  address?: AddressData;
  error?: string;
}> => {
  try {
    const locationResult = await getCurrentLocation();
    
    if (!locationResult.success || !locationResult.location) {
      return {
        success: false,
        error: locationResult.error,
      };
    }

    const addressResult = await getAddressFromCoordinates(
      locationResult.location.latitude,
      locationResult.location.longitude
    );

    return {
      success: true,
      location: locationResult.location,
      address: addressResult.success ? addressResult.address : undefined,
      error: addressResult.success ? undefined : addressResult.error,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get location and address',
    };
  }
};
