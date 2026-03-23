import { Button } from '#/components/ui/button'
import { CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { useAuthFormStore } from '#/stores/auth-form-store'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function LoginEmailStep() {
  const email = useAuthFormStore((s) => s.email)
  const setEmail = useAuthFormStore((s) => s.setEmail)
  const goToStep = useAuthFormStore((s) => s.goToStep)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isValidEmail(email)) {
      goToStep(2)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">Войти</CardTitle>
        <CardDescription>Введите email, чтобы продолжить</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 pt-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-email">Email</Label>
          <Input
            ref={inputRef}
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <Button type="submit" disabled={!isValidEmail(email)} className="w-full">
          Продолжить
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Нет аккаунта?{' '}
          <Link to="/sign-up" className="text-primary font-medium hover:underline">
            Зарегистрироваться
          </Link>
        </p>
      </CardContent>
    </form>
  )
}
