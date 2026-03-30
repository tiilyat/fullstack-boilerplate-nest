import { useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { AuthForm } from '#/components/auth'
import { useAuthFormStore } from '#/stores/auth-form-store'

export const Route = createFileRoute('/_auth/sign-in')({
  validateSearch: (search: Record<string, unknown>) => ({
    redirectTo: (search.redirectTo as string) || '',
  }),
  component: SignInPage,
})

function SignInPage() {
  const { redirectTo } = Route.useSearch()

  useEffect(() => {
    useAuthFormStore.getState().setMode('login')
  }, [])

  return <AuthForm redirectTo={redirectTo} />
}
