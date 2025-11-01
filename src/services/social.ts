import apiService from './api';

export interface AddSocialPostRequest {
  categoryId: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  hasTags: string; // This could be a comma-separated string of tags
}

export interface SocialPostResponse {
  id: string;
  userId: string;
  categoryId: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  hasTags: string;
  createdAt: string;
  updatedAt: string;
}

class SocialService {
  /**
   * Create a new social post
   * @param data Post data to be submitted
   * @returns Response from API
   */
  async createPost(data: AddSocialPostRequest) {
    try {
      return await apiService.post<SocialPostResponse>('/Social/Add', data);
    } catch (error) {
      throw error;
    }
  }
}

export const socialService = new SocialService();
export default socialService;
