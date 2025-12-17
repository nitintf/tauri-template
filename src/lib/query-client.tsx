import { QueryClient } from '@tanstack/react-query'

import { ONE_SECOND } from './constants/time'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
      staleTime: ONE_SECOND * 5,
    },
  },
})
