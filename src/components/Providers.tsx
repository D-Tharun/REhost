'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GridStateProvider } from '../hooks/useGridState';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        staleTime: 60 * 1000
      }
    }
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <GridStateProvider>
        {children}
      </GridStateProvider>
    </QueryClientProvider>
  );
}
