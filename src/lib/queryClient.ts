import { QueryClient } from '@tanstack/react-query';

// Shared QueryClient instance for the entire app
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // cache data for 5 minutes by default
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

