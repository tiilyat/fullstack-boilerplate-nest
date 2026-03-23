import { createSession } from '#/tests/factories/session'
import { http, HttpResponse } from 'msw'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const getSessionURL = `${baseURL}/api/auth/get-session`
export const signInEmailURL = `${baseURL}/api/auth/sign-in/email`
export const signUpEmailURL = `${baseURL}/api/auth/sign-up/email`
export const signOutURL = `${baseURL}/api/auth/sign-out`
export const sendOtpURL = `${baseURL}/api/auth/email-otp/send-verification-otp`
export const signInOtpURL = `${baseURL}/api/auth/sign-in/email-otp`

export const authHandlers = [
  http.get(getSessionURL, () => {
    return HttpResponse.json(createSession())
  }),

  http.post(signInEmailURL, () => {
    return HttpResponse.json(createSession())
  }),

  http.post(signUpEmailURL, () => {
    return HttpResponse.json(createSession())
  }),

  http.post(signOutURL, () => {
    return new HttpResponse(null, { status: 200 })
  }),

  http.post(sendOtpURL, () => {
    return HttpResponse.json({ success: true })
  }),

  http.post(signInOtpURL, () => {
    return HttpResponse.json(createSession())
  }),
]
