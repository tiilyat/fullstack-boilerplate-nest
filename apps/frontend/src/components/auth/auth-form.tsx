import { Card } from '#/components/ui/card'
import { useAuthFormStore } from '#/stores/auth-form-store'

import { LoginFlow } from './login-flow'
import { RegisterForm } from './register-form'

export function AuthForm({ redirectTo }: { redirectTo?: string }) {
  const mode = useAuthFormStore((s) => s.mode)

  return (
    <Card className="w-full">
      {mode === 'login' ? (
        <LoginFlow redirectTo={redirectTo} />
      ) : (
        <RegisterForm />
      )}
    </Card>
  )
}
