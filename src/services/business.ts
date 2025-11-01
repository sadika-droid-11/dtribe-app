import { apiService } from './api';
import { ApiResponse } from '@/types';

// Types for Business API responses
export interface BusinessItem {
  discoverId: string;
  sectionId: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  distanceInKm: number;
  rating: number;
  latitude: number;
  longitude: number;
  cityLocationId: string;
  thumbnailImageURL: string | null;
  userImageURL: string | null;
  lastUpdated: string;
  postType: string;
  postedby: string;
  isbookmark: boolean | null;
  startTime: string;
  endTime: string;
  hasTags: string | null;
  discoveryType: string;
  emailId: string | null;
  phoneNumber: string | null;
  website: string | null;
  createdDate: string;
}

export interface MyBusinessListResponse {
  hasNextPage: boolean;
  discoveryCategories: BusinessItem[];
}

export interface MyDiscoveryListResponse {
  hasNextPage: boolean;
  discoveryCategories: BusinessItem[];
}

// Business service methods
class BusinessService {
  /**
   * Get the list of user's businesses
   */
  async getMyBusinessList(): Promise<ApiResponse<MyBusinessListResponse>> {
    return apiService.get<MyBusinessListResponse>('/Discover/MyBussiness/List');
  }

  /**
   * Get the list of user's posted discoveries
   */
  async getMyDiscoveryList(): Promise<ApiResponse<MyDiscoveryListResponse>> {
    return apiService.get<MyDiscoveryListResponse>('/Discover/MyPosted/List');
  }

  /**
   * Add a new business (placeholder - implement when needed)
   */
  async addBusiness(businessData: any): Promise<ApiResponse<any>> {
    return apiService.post('/Discover/MyBussiness/Add', businessData);
  }

  /**
   * Update an existing business (placeholder - implement when needed)
   */
  async updateBusiness(businessId: string, businessData: any): Promise<ApiResponse<any>> {
    return apiService.put(`/Discover/MyBussiness/Update/${businessId}`, businessData);
  }

  /**
   * Delete a business (placeholder - implement when needed)
   */
  async deleteBusiness(businessId: string): Promise<ApiResponse<any>> {
    return apiService.delete(`/Discover/MyBussiness/Delete/${businessId}`);
  }
}

export const businessService = new BusinessService();
