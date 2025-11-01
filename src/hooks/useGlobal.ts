import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  globalService, 
  SectionItem, 
  UserPostedListParams, 
  DiscoveryCategory, 
  SocialCategory, 
  DistanceType,
  CityItem 
} from '@/services';
import * as Location from 'expo-location';
import { useState, useEffect } from 'react';
import { apiService } from '@/services';

// Category types exported for reuse
export interface CategoryItem {
  sectionID: string;
  categoryID: string;
  categoryName: string;
  thumbnailImageURL: string | null;
}

interface CategoriesResponse {
  status: number;
  message: string | null;
  data: CategoryItem[];
  errors: string[];
}

// Query Keys
export const globalKeys = {
  all: ['global'] as const,
  sectionList: () => ['global', 'sectionList'] as const,
  cityList: () => ['global', 'cityList'] as const,
  categoryList: (sectionId?: string) => ['global', 'categoryList', sectionId] as const,
  userPostedList: (params: Partial<UserPostedListParams>) => 
    ['global', 'userPostedList', params] as const,
};

/**
 * React Query hook for fetching all sections
 * @param options - React Query options
 */
export const useGlobalSectionList = (
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  return useQuery({
    queryKey: globalKeys.sectionList(),
    queryFn: () => globalService.getSectionList(),
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    select: (data) => {
      // Return the sections array from the API response
      return data.data || null;
    },
  });
};

/**
 * React Query hook for fetching user posted list
 * @param params - Query parameters for the API
 * @param options - React Query options
 */
export const useUserPostedList = (
  params: Partial<UserPostedListParams> = {},
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  // Get the current location
  useEffect(() => {
    const getLocation = async () => {
      try {
        setIsLocationLoading(true);
        
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== 'granted') {
          setLocationError('Permission to access location was denied');
          setIsLocationLoading(false);
          return;
        }
        
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
      } catch (error) {
        setLocationError('Error getting location');
      } finally {
        setIsLocationLoading(false);
      }
    };

    getLocation();
  }, []);

  // Build the API parameters
  const apiParams: UserPostedListParams = {
    distanceType: params.distanceType || DistanceType.NEARBY,
    latitude: params.latitude !== undefined ? params.latitude : (location?.coords.latitude ?? 0),
    longitude: params.longitude !== undefined ? params.longitude : (location?.coords.longitude ?? 0),
    pageNumber: params.pageNumber || 1,
    sectionId: params.sectionId || '', // Always include sectionId with empty string as default
    cityId: params.cityId, // Include cityId if provided
  };

  // Automatically switch to nationwide if location is not available for nearby queries
  if (apiParams.distanceType === DistanceType.NEARBY && locationError && !params.latitude && !params.longitude) {
    apiParams.distanceType = DistanceType.NATIONWIDE;
  }

  return useQuery({
    queryKey: globalKeys.userPostedList(params),
    queryFn: async () => {
      try {
        return await globalService.getUserPostedList(apiParams);
      } catch (error) {
        // If we get a 500 error and were using nearby, try with nationwide
        if (apiParams.distanceType === DistanceType.NEARBY && error instanceof Error && error.message.includes('500')) {
          apiParams.distanceType = DistanceType.NATIONWIDE;
          return await globalService.getUserPostedList(apiParams);
        }
        throw error;
      }
    },
    enabled: options?.enabled ?? !isLocationLoading,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000), // Exponential backoff
    select: (data) => {
      return data.data || null;
    },
  });
};

/**
 * React Query hook for fetching all cities
 * @param options - React Query options
 */
export const useGlobalCityList = (
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  return useQuery({
    queryKey: globalKeys.cityList(),
    queryFn: () => globalService.getCityList(),
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    select: (data) => {
      // Return the cities array from the API response
      return data.data || null;
    },
  });
};

/**
 * Hook for refreshing all Global-related queries
 */
export const useRefreshGlobalQueries = () => {
  const queryClient = useQueryClient();

  const refreshSectionList = () => {
    return queryClient.invalidateQueries({ queryKey: globalKeys.sectionList() });
  };

  const refreshUserPostedList = (params: Partial<UserPostedListParams> = {}) => {
    return queryClient.invalidateQueries({ queryKey: globalKeys.userPostedList(params) });
  };

  const refreshCityList = () => {
    return queryClient.invalidateQueries({ queryKey: globalKeys.cityList() });
  };
  
  const refreshCategoryList = (sectionId?: string) => {
    return queryClient.invalidateQueries({ queryKey: globalKeys.categoryList(sectionId) });
  };

  const refreshAllGlobalQueries = () => {
    // Invalidate all global queries and ensure sectionId is empty
    queryClient.invalidateQueries({ queryKey: globalKeys.sectionList() });
    queryClient.invalidateQueries({ queryKey: globalKeys.cityList() });
    queryClient.invalidateQueries({ queryKey: globalKeys.categoryList() });
    
    // Invalidate user posted list with explicitly empty sectionId and using the enum
    return queryClient.invalidateQueries({ 
      queryKey: globalKeys.userPostedList({ 
        sectionId: '', // Empty string instead of undefined
        distanceType: DistanceType.NEARBY 
      }) 
    });
  };

  return {
    refreshSectionList,
    refreshUserPostedList,
    refreshCityList,
    refreshCategoryList,
    refreshAllGlobalQueries,
  };
};

/**
 * React Query hook for fetching categories by section ID
 * @param options - Options including sectionId and whether the query is enabled
 */
export const useGlobalCategoryList = (options: { sectionId?: string; enabled?: boolean } = {}) => {
  const { sectionId, enabled = true } = options;
  
  return useQuery<CategoryItem[], Error>({
    queryKey: globalKeys.categoryList(sectionId),
    queryFn: async () => {
      // Constructing the proper endpoint with SectionID parameter
      const endpoint = sectionId 
        ? `Global/SectionWise/Categories/List?SectionID=${encodeURIComponent(sectionId)}`
        : 'Global/SectionWise/Categories/List';
        
      const response = await apiService.get<CategoriesResponse>(endpoint);
      // Make sure we're accessing the correct property and handling the case when it might be null/undefined
      return Array.isArray(response?.data) ? response.data : [];
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
