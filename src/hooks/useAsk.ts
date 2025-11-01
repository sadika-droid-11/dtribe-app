import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { askService } from '@/services';
import { 
  AllQuestionsResponse, 
  MyQuestionsResponse, 
  QuestionDetailsResponse,
  AddQuestionResponse,
  GetAllQuestionsParams,
  AddQuestionParams,
  Question,
  QuestionDetails 
} from '@/services';

// Query Keys
export const askKeys = {
  all: ['ask'] as const,
  allQuestions: (params?: GetAllQuestionsParams) => ['ask', 'allQuestions', params] as const,
  myQuestions: () => ['ask', 'myQuestions'] as const,
  questionDetails: (questionId: string) => ['ask', 'questionDetails', questionId] as const,
};

/**
 * React Query hook for fetching all questions
 * @param params - Parameters for filtering questions
 * @param options - React Query options
 */
export const useAllQuestions = (
  params?: GetAllQuestionsParams,
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  return useQuery({
    queryKey: askKeys.allQuestions(params),
    queryFn: () => askService.getAllQuestions(params),
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    select: (data: AllQuestionsResponse) => {
      // Return the questions array from the API response
      return data.data || [];
    },
  });
};

/**
 * React Query hook for fetching user's own questions
 * @param options - React Query options
 */
export const useMyQuestions = (
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  return useQuery({
    queryKey: askKeys.myQuestions(),
    queryFn: () => askService.getMyQuestions(),
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    select: (data: MyQuestionsResponse) => {
      // Return the questions array from the API response
      return data.data || [];
    },
  });
};

/**
 * React Query hook for fetching question details
 * @param questionId - The ID of the question to fetch
 * @param options - React Query options
 */
export const useQuestionDetails = (
  questionId: string,
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  return useQuery({
    queryKey: askKeys.questionDetails(questionId),
    queryFn: () => askService.getQuestionDetails(questionId),
    enabled: (options?.enabled ?? true) && !!questionId,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    select: (data: QuestionDetailsResponse) => {
      // Return the question data from the API response
      return data.data;
    },
  });
};

/**
 * React Query hook for adding a new question
 */
export const useAddQuestion = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (params: AddQuestionParams) => askService.addQuestion(params),
    onSuccess: (data) => {
      // Invalidate queries to refetch the latest data
      queryClient.invalidateQueries({ queryKey: askKeys.all });
      
      // Optionally focus on myQuestions since the user just added a new question
      queryClient.invalidateQueries({ queryKey: askKeys.myQuestions() });
    },
    onError: (error) => {
      // Handle error
    }
  });
};

/**
 * Hook for refreshing all Ask-related queries
 */
export const useRefreshAskQueries = () => {
  const queryClient = useQueryClient();

  const refreshAllQuestions = () => {
    return queryClient.invalidateQueries({ queryKey: ['ask', 'allQuestions'] });
  };

  const refreshMyQuestions = () => {
    return queryClient.invalidateQueries({ queryKey: askKeys.myQuestions() });
  };

  const refreshQuestionDetails = (questionId: string) => {
    return queryClient.invalidateQueries({ queryKey: askKeys.questionDetails(questionId) });
  };

  const refreshAllAskQueries = () => {
    return queryClient.invalidateQueries({ queryKey: askKeys.all });
  };

  return {
    refreshAllQuestions,
    refreshMyQuestions,
    refreshQuestionDetails,
    refreshAllAskQueries,
  };
};

/**
 * Hook for prefetching question details
 */
export const usePrefetchQuestionDetails = () => {
  const queryClient = useQueryClient();

  const prefetchQuestionDetails = (questionId: string) => {
    return queryClient.prefetchQuery({
      queryKey: askKeys.questionDetails(questionId),
      queryFn: () => askService.getQuestionDetails(questionId),
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  return { prefetchQuestionDetails };
};
