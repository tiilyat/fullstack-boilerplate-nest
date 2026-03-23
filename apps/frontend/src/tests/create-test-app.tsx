import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'

import { routeTree } from '../routeTree.gen'

type CreateTestAppOptions = {
  initialRoute?: string
}

type TestApp = {
  container: Element
  getByRole: typeof page.getByRole
  getByText: typeof page.getByText
  getByTestId: typeof page.getByTestId
  getByLabelText: typeof page.getByLabelText
  getByPlaceholder: typeof page.getByPlaceholder
  navigateTo: (path: string) => Promise<void>
  cleanup: () => void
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

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )

  await router.load()

  async function navigateTo(path: string) {
    await router.navigate({ to: path })
  }

  function cleanup() {
    queryClient.clear()
    screen.unmount()
  }

  return {
    container: screen.container,
    getByRole: page.getByRole.bind(page),
    getByText: page.getByText.bind(page),
    getByTestId: page.getByTestId.bind(page),
    getByLabelText: page.getByLabelText.bind(page),
    getByPlaceholder: page.getByPlaceholder.bind(page),
    navigateTo,
    cleanup,
  }
}
