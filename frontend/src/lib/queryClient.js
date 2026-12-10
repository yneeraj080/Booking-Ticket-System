import { QueryClient } from '@tanstack/react-query';

/** Retry only when a retry could help: network failures (status 0) and server errors. */
const retryTransientErrors = (failureCount, error) => {
  const status = error?.status ?? 0;
  return (status === 0 || status >= 500) && failureCount < 2;
};

export function createQueryClient({ retry = retryTransientErrors } = {}) {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, retry },
      mutations: { retry: false },
    },
  });
}
