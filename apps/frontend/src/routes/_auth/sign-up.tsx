import { useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import { AuthForm } from '#/components/auth'
import { useAuthFormStore } from '#/stores/auth-form-store'

export const Route = createFileRoute('/_auth/sign-up')({
  component: SignUpPage,
})

function SignUpPage() {
  useEffect(() => {
    useAuthFormStore.getState().setMode('register')
  }, [])

  return <AuthForm />
}
