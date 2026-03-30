import { useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { useLoginEmail } from '#/hooks/use-auth'
import { useAuthFormStore } from '#/stores/auth-form-store'

export function LoginPasswordStep({ redirectTo }: { redirectTo?: string }) {
  const navigate = useNavigate()
  const email = useAuthFormStore((s) => s.email)
  const goBack = useAuthFormStore((s) => s.goBack)
  const reset = useAuthFormStore((s) => s.reset)

  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const loginMutation = useLoginEmail({
    onSuccess: () => {
      reset()
      void navigate({ to: redirectTo || '/' })
    },
    onError: (err) => {
      setError(err.message || 'Неверный пароль')
      setPassword('')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    loginMutation.mutate({ email, password })
  }

  return (
    <form onSubmit={handleSubmit}>
      <CardHeader className="pb-4">
        <div className="flex items-start gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={goBack}
            aria-label="Вернуться назад"
            className="size-8 shrink-0 -ml-1 mt-0.5"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl">Введите пароль</CardTitle>
            <CardDescription>{email}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 pt-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-password">Пароль</Label>
          <div className="relative">
            <Input
              ref={inputRef}
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
              onClick={() => {
                // TODO: forgot password flow
              }}
            >
              Забыли пароль?
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={!password || loginMutation.isPending}
          className="w-full"
        >
          {loginMutation.isPending && <Loader2 className="animate-spin" />}
          Войти
        </Button>
      </CardContent>
    </form>
  )
}
