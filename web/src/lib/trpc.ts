import { createTRPCClient, httpBatchLink } from '@trpc/client'
import { createTRPCReact } from '@trpc/react-query'
import type { AppRouter } from '@repo/functions/router'

const apiUrl = import.meta.env.PROD
  ? '/api/trpc'
  : import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/trpc'

export const trpc = createTRPCReact<AppRouter>()

export const trpcClient = trpc.createClient({
  links: [httpBatchLink({ url: apiUrl })],
})

export const trpcStandalone = createTRPCClient<AppRouter>({
  links: [httpBatchLink({ url: apiUrl })],
})
