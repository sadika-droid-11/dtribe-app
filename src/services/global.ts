import { apiService } from './api';
import { ApiResponse } from '@/types';

// City data from API
export interface CityItem {
  idx: string;
  cityId: string;
  cityName: string;
}

export interface CityListResponse {
  status: number;
  message: null;
  data: CityItem[];
  errors: any[];
}

// Enum for distance types
export enum DistanceType {
  NEARBY = 'nearby',
  NATIONWIDE = 'nationwide',
  CITYWIDE = 'citywide'
}

// Types for Section API responses
export interface SectionItem {
  sectionID: string;
  sectionName: string;
  description: string;
  thumbnailImageURL: string;
}

export interface SectionListResponse {
  status: number;
  message: null;
  data: SectionItem[];
  errors: any[];
}

// Types for Category User Posted List API
export interface DiscoveryCategory {
  discoverId: string;
  sectionId: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  distanceInKm: number | null;
  rating: number;
  latitude: number;
  longitude: number;
  cityLocationId: string | null;
  thumbnailImageURL: string | null;
  userImageURL: string | null;
  lastUpdated: string;
  postType: string | null;
  postedby: string;
  isbookmark: boolean;
  startTime: string;
  endTime: string;
  hasTags: string[] | null;
  discoveryType: string;
  emailId: string | null;
  phoneNumber: string | null;
  website: string | null;
  createdDate: string;
}

export interface SocialCategory {
  socialId: string;
  sectionId: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  distanceInKm: number | null;
  latitude: number;
  longitude: number;
  cityLocationId: string | null;
  thumbnailImageURL: string | null;
  userImageURL: string | null;
  lastUpdated: string;
  postType: string | null;
  postedby: string;
  createdDate: string;
}

export interface UserPostedListResponse {
  status: number;
  message: null;
  data: {
    hasNextPage: boolean;
    discoveryCategories: DiscoveryCategory[];
    socialCategories: SocialCategory[];
  };
  errors: any[];
}

// Parameters for Category/UserPostedList API
export interface UserPostedListParams {
  sectionId: string; // No longer optional, but can be empty string
  distanceType: DistanceType;
  latitude: number;
  longitude: number;
  pageNumber: number;
  cityId?: string; // Optional city ID for citywide filtering
}

// Global service methods
class GlobalService {
  /**
   * Get the list of all sections
   */
  async getSectionList(): Promise<ApiResponse<SectionItem[]>> {
    return apiService.get<SectionItem[]>('/Global/Section/List');
  }

  /**
   * Get user posted list for all or specific section
   * @param params - Query parameters
   */
  async getUserPostedList(params: UserPostedListParams): Promise<ApiResponse<UserPostedListResponse['data']>> {
    try {
      const queryParams = new URLSearchParams();
      
      // Always append sectionId (empty string or value)
      queryParams.append('sectionId', params.sectionId);
      
      queryParams.append('distanceType', params.distanceType);
      queryParams.append('latitude', params.latitude.toString());
      queryParams.append('longitude', params.longitude.toString());
      queryParams.append('pageNumber', params.pageNumber.toString());
      
      // Add cityId if provided
      if (params.cityId) {
        queryParams.append('cityId', params.cityId);
      }
      
      const url = `/Category/UserPostedList?${queryParams.toString()}`;
      
      // Handle the case where lat/long might be 0 or invalid
      if (params.distanceType === DistanceType.NEARBY && 
          (isNaN(params.latitude) || isNaN(params.longitude) || 
           (params.latitude === 0 && params.longitude === 0))) {
        // Invalid coordinates for nearby search
      }
      
      return await apiService.get<UserPostedListResponse['data']>(url);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get the list of cities
   */
  async getCityList(): Promise<ApiResponse<CityItem[]>> {
    return apiService.get<CityItem[]>('/Global/City/List');
  }
}

export const globalService = new GlobalService();
