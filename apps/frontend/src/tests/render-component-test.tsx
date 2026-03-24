import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { render } from 'vitest-browser-react'

type RenderComponentResult = {
  container: Element
  cleanup: () => void
}

export async function renderComponent(
  ui: React.ReactElement,
): Promise<RenderComponentResult> {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  const rootRoute = createRootRoute({ component: () => ui })
  const router = createRouter({ routeTree: rootRoute })

  queryClient.clear()

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )

  function cleanup() {
    queryClient.clear()
    screen.unmount()
  }

  return {
    container: screen.container,
    cleanup,
  }
}
