'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'
import { useResetPasswordMutation } from '@/src/hooks/api/useAuth'
import { toast } from 'sonner'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [token, setToken] = useState('')
  const resetMutation = useResetPasswordMutation()

  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const value = new URLSearchParams(window.location.search).get('token') ?? ''
      setToken(value)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await resetMutation.mutateAsync({ token, password })
      setIsSubmitted(true)
      setTimeout(() => router.push('/login'), 1500)
    } catch (error: any) {
      toast.error(error?.message ?? 'Failed to reset password')
    }
  }

  if (isSubmitted) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald/20 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-emerald" />
        </div>
        <h2 className="text-2xl lg:text-3xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
          Password Updated
        </h2>
        <p className="text-muted-foreground">Redirecting to sign in...</p>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="text-center mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
          Reset Password
        </h2>
        <p className="text-muted-foreground">Choose a new password for your account</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">New Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className={cn(
                'w-full h-12 pl-12 pr-12 rounded-xl',
                'bg-card/50 border border-border/50',
                'focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50'
              )}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>
        <AnimatedButton type="submit" glow className="w-full h-12" disabled={resetMutation.isPending || !token}>
          {resetMutation.isPending ? (
            <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" />
          ) : (
            <>
              Update Password
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </AnimatedButton>
      </form>
      <Link href="/login" className="flex items-center justify-center text-muted-foreground mt-8">
        Back to Sign In
      </Link>
    </motion.div>
  )
}
