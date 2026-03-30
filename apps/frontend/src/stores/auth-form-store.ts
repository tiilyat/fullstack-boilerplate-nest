import { create } from 'zustand'

type AuthMode = 'login' | 'register'
type LoginStep = 1 | 2 | 3
type LoginMethod = 'password' | 'otp'

interface AuthFormState {
  mode: AuthMode
  loginStep: LoginStep
  loginMethod: LoginMethod | null
  email: string
  direction: 1 | -1

  setMode: (mode: AuthMode) => void
  setEmail: (email: string) => void
  goToStep: (step: LoginStep) => void
  setLoginMethod: (method: LoginMethod) => void
  goBack: () => void
  reset: () => void
}

export const useAuthFormStore = create<AuthFormState>((set) => ({
  mode: 'login',
  loginStep: 1,
  loginMethod: null,
  email: '',
  direction: 1,

  setMode: (mode) =>
    set({ mode, loginStep: 1, loginMethod: null }),

  setEmail: (email) => set({ email }),

  goToStep: (step) => set({ loginStep: step, direction: 1 }),

  setLoginMethod: (method) => set({ loginMethod: method }),

  goBack: () =>
    set((state) => ({
      loginStep: Math.max(1, state.loginStep - 1) as LoginStep,
      direction: -1,
    })),

  reset: () =>
    set({
      mode: 'login',
      loginStep: 1,
      loginMethod: null,
      email: '',
      direction: 1,
    }),
}))
