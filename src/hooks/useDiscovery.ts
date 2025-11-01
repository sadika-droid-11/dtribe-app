import { useQuery, useQueryClient } from '@tanstack/react-query';
import { businessService, MyDiscoveryListResponse } from '@/services';

// Query Keys
export const discoveryKeys = {
  all: ['discovery'] as const,
  myDiscoveryList: () => ['discovery', 'myDiscoveryList'] as const,
  discoveryDetails: (discoveryId: string) => ['discovery', 'discoveryDetails', discoveryId] as const,
};

/**
 * React Query hook for fetching user's posted discoveries
 * @param options - React Query options
 */
export const useMyDiscoveryList = (
  options?: {
    enabled?: boolean;
    refetchOnWindowFocus?: boolean;
    staleTime?: number;
  }
) => {
  return useQuery({
    queryKey: discoveryKeys.myDiscoveryList(),
    queryFn: () => businessService.getMyDiscoveryList(),
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: options?.refetchOnWindowFocus ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes
    select: (data) => {
      // Return the discoveries array from the API response
      return data.data?.discoveryCategories || [];
    },
  });
};

/**
 * Hook for refreshing all Discovery-related queries
 */
export const useRefreshDiscoveryQueries = () => {
  const queryClient = useQueryClient();

  const refreshMyDiscoveryList = () => {
    return queryClient.invalidateQueries({ queryKey: discoveryKeys.myDiscoveryList() });
  };

  const refreshAllDiscoveryQueries = () => {
    return queryClient.invalidateQueries({ queryKey: discoveryKeys.all });
  };

  return {
    refreshMyDiscoveryList,
    refreshAllDiscoveryQueries,
  };
};
