import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { businessService, MyBusinessListResponse } from '@/services';

// Query Keys
export const businessKeys = {
  all: ['business'] as const,
  myBusinessList: () => ['business', 'myBusinessList'] as const,
  businessDetails: (businessId: string) => ['business', 'businessDetails', businessId] as const,
};

/**
 * React Query hook for fetching user's businesses
 * @param options - React Query options
 */
export const useMyBusinessList = (
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  return useQuery({
    queryKey: businessKeys.myBusinessList(),
    queryFn: () => businessService.getMyBusinessList(),
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    select: (data) => {
      // Return the businesses array from the API response
      return data.data?.discoveryCategories || [];
    },
  });
};

/**
 * Hook for refreshing all Business-related queries
 */
export const useRefreshBusinessQueries = () => {
  const queryClient = useQueryClient();

  const refreshMyBusinessList = () => {
    return queryClient.invalidateQueries({ queryKey: businessKeys.myBusinessList() });
  };

  const refreshAllBusinessQueries = () => {
    return queryClient.invalidateQueries({ queryKey: businessKeys.all });
  };

  return {
    refreshMyBusinessList,
    refreshAllBusinessQueries,
  };
};
