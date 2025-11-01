import { ApiResponse } from '@/types';
import { apiService } from './api';
import { Ionicons } from '@expo/vector-icons';

// Interface for sort options in the Ask screen
export interface SortOption {
  id: string;
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
}

// Interface for Question data from API
export interface Question {
  userId: string;
  questionId: string;
  title: string | null;
  question: string;
  latitude: number;
  longitude: number;
  askAnonymous: boolean;
  userImageURL: string;
  postedTime: string;
  replies: number;
  viewed: string | null;
}

// Interface for Answer data in question details
export interface Answer {
  userId: string;
  userName: string | null;
  questionId: string;
  answerId: string;
  userImageURL: string;
  answers: string;
  postedTime: string;
  likeCount: number;
  isLiked?: boolean; // Whether the current user has liked this answer
  dislikeCount?: number; // Number of dislikes for this answer
  isDisliked?: boolean; // Whether the current user has disliked this answer
}

// Interface for detailed question data with answers
export interface QuestionDetails {
  userId: string;
  userName: string;
  questionId: string;
  title: string | null;
  question: string;
  userImageURL: string;
  postedTime: string;
  replyCount: number;
  answers: Answer[];
}

// API Response types for Ask endpoints
export type AllQuestionsResponse = ApiResponse<Question[]>;
export type MyQuestionsResponse = ApiResponse<Question[]>;
export type QuestionDetailsResponse = ApiResponse<QuestionDetails>;
export type AddQuestionResponse = ApiResponse<string>; // QuestionId is returned as string

// Request parameters for getting questions
export interface GetAllQuestionsParams {
  unAnswered?: boolean;
}

// Request parameters for adding a new question
export interface AddQuestionParams {
  title: string;
  question: string;
  latitude: number;
  longitude: number;
  askAnonymous: boolean;
  mediaUrls?: string[]; // Optional array of media URLs to attach
}

// Request parameters for adding an answer to a question
export interface AddAnswerParams {
  questionId: string;
  answers: string;
  latitude: number;
  longitude: number;
}

export type AddAnswerResponse = ApiResponse<string>; // AnswerId is returned as string

// Export default sort options
export const defaultSortOptions: SortOption[] = [
  {
    id: 'newest',
    label: 'Newest First',
    value: 'newest',
    icon: 'time-outline',
  },
  {
    id: 'oldest',
    label: 'Oldest First', 
    value: 'oldest',
    icon: 'time',
  },
  {
    id: 'most-replies',
    label: 'Most Replies',
    value: 'most-replies',
    icon: 'chatbubbles-outline',
  },
  {
    id: 'least-replies',
    label: 'Least Replies',
    value: 'least-replies', 
    icon: 'chatbubble-outline',
  },
];

/**
 * Ask service class for handling AskALocal API endpoints
 */
export class AskService {
  /**
   * Get all questions from the community
   * @param params - Parameters for filtering questions
   * @returns Promise<AllQuestionsResponse>
   */
  async getAllQuestions(params?: GetAllQuestionsParams): Promise<AllQuestionsResponse> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      const queryParams = new URLSearchParams();
      if (params?.unAnswered !== undefined) {
        queryParams.append('unAnswered', params.unAnswered.toString());
      }

      const url = `/AskALocal/GetAllQuestions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

      const response = await apiService.get<Question[]>(url);
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get questions created by the current user
   * @returns Promise<MyQuestionsResponse>
   */
  async getMyQuestions(): Promise<MyQuestionsResponse> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      const response = await apiService.get<Question[]>('/AskALocal/MyQuestions');
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get question details by ID
   * @param questionId - The ID of the question to fetch
   * @returns Promise<QuestionDetailsResponse>
   */
  async getQuestionDetails(questionId: string): Promise<QuestionDetailsResponse> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      const response = await apiService.get<QuestionDetails>(`/AskALocal/QuestionIdWiseAnswers/${questionId}`);
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Add a new question
   * @param params - The question data to submit
   * @returns Promise<AddQuestionResponse> - Returns the new question ID
   */
  async addQuestion(params: AddQuestionParams): Promise<AddQuestionResponse> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      const response = await apiService.post<string>('/AskALocal/AddQuestion', params);
      
      return response;
    } catch (error) {
      throw error;
    }
  }
  
  /**
   * Add an answer to a question
   * @param params - The answer data to submit
   * @returns Promise<AddAnswerResponse> - Returns the new answer ID
   */
  async addAnswer(params: AddAnswerParams): Promise<AddAnswerResponse> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      const response = await apiService.post<string>('/AskALocal/AddAnswers', params);
      
      return response;
    } catch (error) {
      throw error;
    }
  }
  
  /**
   * Delete an answer
   * @param answerId - The ID of the answer to delete
   * @returns Promise<ApiResponse<boolean>> - Returns success status
   */
  async deleteAnswer(answerId: string): Promise<ApiResponse<boolean>> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      const response = await apiService.post<boolean>(`/AskALocal/AnswerDelete/${answerId}`);
      
      return response;
    } catch (error) {
      throw error;
    }
  }
  
  /**
   * Delete a question
   * @param questionId - The ID of the question to delete
   * @returns Promise<ApiResponse<boolean>> - Returns success status
   */
  async deleteQuestion(questionId: string): Promise<ApiResponse<boolean>> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      const response = await apiService.post<boolean>(`/AskALocal/QuestionDelete/${questionId}`);
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * React to an answer (like, unlike, dislike, or un-dislike)
   * @param answerId - The ID of the answer to react to
   * @param reactionType - The type of reaction: 'like' or 'dislike'
   * @param isActive - True to activate the reaction, false to deactivate it
   * @returns Promise<ApiResponse<boolean>> - Returns success status
   */
  async reactToAnswer(
    answerId: string, 
    reactionType: 'like' | 'dislike', 
    isActive: boolean
  ): Promise<ApiResponse<boolean>> {
    try {
      // Verify that auth token is set
      if (!apiService.hasAuthToken()) {
        throw new Error('Authentication token missing - please sign in again');
      }

      // Include the reaction type as a query parameter
      const endpoint = `/AskALocal/LikeOrUnlikeAnswer/${answerId}/${isActive}`;
      const config = {
        params: {
          reactionType: reactionType
        }
      };

      // Pass the config to the API service post method
      const response = await apiService.post<boolean>(endpoint, null, config);
      
      return response;
    } catch (error) {
      throw error;
    }
  }
  
  /**
   * Get the current user ID
   * Note: This is a simplified approach. In a production app, this would 
   * get the user ID from authentication state.
   * @returns string | null - The current user ID or null if not available
   */
  getCurrentUserId(): string | null {
    // This is a placeholder implementation
    // In a real app, this would get the user ID from auth context or a secure store
    
    // Get the user ID from the auth token 
    // (in a real app, this would be implemented to extract user ID from JWT or get it from context)
    // For now, just return null as we'll check this in the component
    return null;
  }
}

// Create and export a singleton instance
export const askService = new AskService();
export default askService;
