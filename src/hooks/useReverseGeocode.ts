import { useState } from 'react';
import * as Location from 'expo-location';
import { useQuery, useQueryClient } from '@tanstack/react-query';

interface Address {
  street?: string;
  streetNumber?: string;
  district?: string;
  city?: string;
  region?: string;
  country?: string;
  postalCode?: string;
  name?: string;
  formattedAddress?: string;
}

// Query Keys
export const geocodeKeys = {
  all: ['geocode'] as const,
  location: (lat?: number, lng?: number) => 
    lat && lng ? ['geocode', 'location', lat.toString(), lng.toString()] as const : null,
};

// Function to perform reverse geocoding
const reverseGeocodeCoordinates = async (lat: number, lng: number): Promise<Address> => {
  if (!lat || !lng) {
    throw new Error('Invalid coordinates provided');
  }

  // Check if location services are enabled
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission not granted');
  }

  // Perform reverse geocoding with timeout and retry logic
  const MAX_RETRIES = 2;
  const TIMEOUT_MS = 5000; // 5 seconds timeout
  
  let retries = 0;
  let geocodeResult: Location.LocationGeocodedAddress | null = null;
  
  while (retries <= MAX_RETRIES && !geocodeResult) {
    try {
      // Create a promise that will reject after the timeout
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Reverse geocoding timeout')), TIMEOUT_MS);
      });
      
      // Race between the actual geocoding and the timeout
      const reverseGeocode = await Promise.race([
        Location.reverseGeocodeAsync({
          latitude: lat,
          longitude: lng,
        }),
        timeoutPromise
      ]) as Location.LocationGeocodedAddress[];
      
      if (reverseGeocode && reverseGeocode.length > 0) {
        geocodeResult = reverseGeocode[0];
      } else {
        throw new Error('No address found');
      }
    } catch (error) {
      retries++;
      
      // If we've tried the maximum number of times, use a fallback approach
      if (retries > MAX_RETRIES) {
        
        // Fallback: Create a basic location string with coordinates
        geocodeResult = {
          city: `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          region: 'Unknown Area',
          country: 'Unknown',
          name: 'Current Location',
          street: '',
          streetNumber: '',
          district: '',
          postalCode: '',
          timezone: '',
          isoCountryCode: '',
          subregion: '',
          formattedAddress: `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        };
      }
      
      // Small delay before retrying
      if (retries <= MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  if (geocodeResult) {
    // Format the address object
    const formattedAddress: Address = {
      street: geocodeResult.street || undefined,
      streetNumber: geocodeResult.streetNumber || undefined,
      district: geocodeResult.district || undefined,
      city: geocodeResult.city || undefined,
      region: geocodeResult.region || undefined,
      country: geocodeResult.country || undefined,
      postalCode: geocodeResult.postalCode || undefined,
      name: geocodeResult.name || undefined,
    };

    // Create a formatted address string
    const addressParts = [
      geocodeResult.streetNumber,
      geocodeResult.street,
      geocodeResult.district,
      geocodeResult.city,
      geocodeResult.region,
      geocodeResult.country,
      geocodeResult.postalCode,
    ].filter(Boolean);

    formattedAddress.formattedAddress = addressParts.length > 0 
      ? addressParts.join(', ')
      : `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

    return formattedAddress;
  } else {
    return {
      formattedAddress: `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      city: 'Unknown Location'
    };
  }
};

/**
 * React Query hook for reverse geocoding
 */
export const useReverseGeocode = (
  latitude?: number, 
  longitude?: number,
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
    cacheTime?: number;
  }
) => {
  const queryClient = useQueryClient();
  const queryKey = geocodeKeys.location(latitude, longitude);
  
  const query = useQuery({
    queryKey: queryKey || ['geocode', 'disabled'],
    queryFn: () => reverseGeocodeCoordinates(latitude!, longitude!),
    enabled: options?.enabled ?? (!!latitude && !!longitude && !!queryKey),
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 1000 * 60 * 60, // 1 hour by default
    gcTime: options?.cacheTime ?? 1000 * 60 * 60 * 24, // 24 hours by default
  });

  // Manual refetch function that takes new coordinates
  const refetch = async (lat: number, lng: number) => {
    if (!lat || !lng) return null;
    
    const newQueryKey = geocodeKeys.location(lat, lng);
    if (!newQueryKey) return null;

    return queryClient.fetchQuery({
      queryKey: newQueryKey,
      queryFn: () => reverseGeocodeCoordinates(lat, lng),
      staleTime: options?.staleTime ?? 1000 * 60 * 60, // 1 hour
    });
  };

  return {
    ...query,
    refetch,
    // For backward compatibility, make address immediately available
    address: query.data,
    loading: query.isLoading,
    error: query.error ? (query.error as Error).message : null,
  };
};

// Alternative hook for getting current location address
export const useCurrentLocationAddress = (
  options?: {
    staleTime?: number;
    cacheTime?: number;
  }
) => {
  const [coordinates, setCoordinates] = useState<{lat: number; lng: number} | null>(null);
  const queryClient = useQueryClient();
  
  const {
    data: address,
    isLoading: reverseLoading,
    error: reverseError,
    refetch,
  } = useReverseGeocode(
    coordinates?.lat, 
    coordinates?.lng,
    { 
      enabled: !!coordinates,
      staleTime: options?.staleTime,
      cacheTime: options?.cacheTime 
    }
  );

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      setLocationError(null);

      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission denied');
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };

      setCoordinates(coords);
      
      // Fetch address for current location if coordinates are valid
      if (coords.lat && coords.lng) {
        await refetch(coords.lat, coords.lng);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get current location';
      setLocationError(errorMessage);
    } finally {
      setLocationLoading(false);
    }
  };

  return {
    address,
    loading: reverseLoading || locationLoading,
    error: reverseError ? String(reverseError) : locationError,
    refetch,
    getCurrentLocation,
  };
};

// Utility function for one-time address fetching with React Query
export const getAddressFromCoordinates = async (
  latitude: number,
  longitude: number,
  queryClient?: ReturnType<typeof useQueryClient>
): Promise<Address> => {
  try {
    // If queryClient is provided, try to use cached data first
    if (queryClient) {
      const queryKey = geocodeKeys.location(latitude, longitude);
      if (queryKey) {
        const cachedData = queryClient.getQueryData<Address>(queryKey);
        if (cachedData) {
          return cachedData;
        }

        // If not in cache, fetch and store in cache
        return queryClient.fetchQuery({
          queryKey,
          queryFn: () => reverseGeocodeCoordinates(latitude, longitude),
          staleTime: 1000 * 60 * 60, // 1 hour
        });
      }
    }

    // If no queryClient or queryKey couldn't be created, fallback to direct fetch
    return reverseGeocodeCoordinates(latitude, longitude);
  } catch (error) {
    // Provide a fallback instead of throwing to avoid app crashes
    return {
      formattedAddress: `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
      city: 'Unknown Location'
    };
  }
};
