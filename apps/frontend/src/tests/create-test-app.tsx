import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render } from 'vitest-browser-react'

import { routeTree } from '../routeTree.gen'

type CreateTestAppOptions = {
  initialRoute?: string
}

type TestApp = {
  container: Element
  navigateTo: (path: string) => Promise<void>
  cleanup: () => Promise<void>
}

export async function createTestApp(options: CreateTestAppOptions = {}): Promise<TestApp> {
  const { initialRoute = '/' } = options

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  const history = createMemoryHistory({ initialEntries: [initialRoute] })
  const router = createRouter({ routeTree, history })

  // Clear the query client cache before rendering
  queryClient.clear()

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )

  await router.load()

  async function navigateTo(path: string) {
    await router.navigate({ to: path })
  }

  async function cleanup() {
    await screen.unmount()
    queryClient.clear()
  }

  return {
    container: screen.container,
    navigateTo,
    cleanup,
  }
}
