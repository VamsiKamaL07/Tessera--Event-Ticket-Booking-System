import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { loginSchema } from '../../utils/validation'
import { PageTransition } from '../../components/common/MotionPrimitives'
import { Button } from '../../components/common/Button'

export function LoginPage() {
  const { login, isAuthLoading, isMockMode } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState(null)

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/events'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values) => {
    setApiError(null)
    try {
      const result = await login(values)
      showToast({
        type: 'success',
        title: 'Signed in successfully',
        description: `Welcome back, ${result.user?.fullName || values.email}.`,
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setApiError(err.message || 'Invalid email or password.')
    }
  }

  return (
    <PageTransition className="flex min-h-[calc(100vh-14rem)] items-center justify-center bg-[#F7FAFF] px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-[#E8EEF7] bg-white p-7 shadow-[0_12px_32px_rgba(23,37,84,0.06)] sm:p-9">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Welcome Back
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172554]">
            Sign in to TESSERA
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Access your reservations and book upcoming events.
          </p>
        </div>

        {isMockMode && (
          <div className="mt-5 rounded-xl border border-[#DBEAFE] bg-[#F7FAFF] px-3.5 py-2.5 text-xs text-[#64748B]">
            Running in local Development Mock Mode. Connect <code className="font-mono">VITE_API_BASE_URL</code> for live JWT authentication.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          {apiError && (
            <div
              role="alert"
              className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 px-4 py-3 text-sm text-[#DC2626]"
            >
              {apiError}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#172554]">
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`h-11 w-full rounded-xl border pr-4 pl-10 text-sm text-[#172554] focus:outline-none ${
                  errors.email
                    ? 'border-[#DC2626] bg-[#DC2626]/[0.02]'
                    : 'border-[#E8EEF7] bg-[#F7FAFF]/50 focus:border-[#2563EB] focus:bg-white'
                }`}
                {...register('email')}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-semibold text-[#172554]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={`h-11 w-full rounded-xl border pr-11 pl-10 text-sm text-[#172554] focus:outline-none ${
                  errors.password
                    ? 'border-[#DC2626] bg-[#DC2626]/[0.02]'
                    : 'border-[#E8EEF7] bg-[#F7FAFF]/50 focus:border-[#2563EB] focus:bg-white'
                }`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#64748B] hover:text-[#172554]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" isLoading={isAuthLoading} className="mt-2 w-full">
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          New to Tessera?{' '}
          <Link to="/register" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]">
            Create an account
          </Link>
        </p>
      </div>
    </PageTransition>
  )
}
