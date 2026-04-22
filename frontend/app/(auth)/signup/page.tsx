'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Github, ArrowRight, User, Check } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'
import { useLoginMutation, useSignupMutation } from '@/src/hooks/api/useAuth'
import { toast } from 'sonner'

const passwordRequirements = [
  { label: 'At least 8 characters', regex: /.{8,}/ },
  { label: 'One uppercase letter', regex: /[A-Z]/ },
  { label: 'One number', regex: /[0-9]/ },
  { label: 'One special character', regex: /[!@#$%^&*]/ },
]

export default function SignupPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const signupMutation = useSignupMutation()
  const loginMutation = useLoginMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await signupMutation.mutateAsync({ name, email, password })
      await loginMutation.mutateAsync({ email, password })
      toast.success('Account created successfully')
      router.push('/dashboard')
    } catch (error: any) {
      toast.error(error?.message ?? 'Signup failed')
    }
  }

  const getPasswordStrength = () => {
    const met = passwordRequirements.filter(req => req.regex.test(password)).length
    if (met === 0) return { width: '0%', color: 'bg-muted' }
    if (met === 1) return { width: '25%', color: 'bg-destructive' }
    if (met === 2) return { width: '50%', color: 'bg-amber' }
    if (met === 3) return { width: '75%', color: 'bg-cyan' }
    return { width: '100%', color: 'bg-emerald' }
  }

  const strength = getPasswordStrength()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
          Create Account
        </h2>
        <p className="text-muted-foreground">
          Start your journey with CodeSage AI
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Full Name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className={cn(
                'w-full h-12 pl-12 pr-4 rounded-xl',
                'bg-card/50 border border-border/50',
                'text-foreground placeholder:text-muted-foreground',
                'focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50',
                'transition-all duration-200'
              )}
              required
            />
          </div>
        </div>

        {/* Email Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={cn(
                'w-full h-12 pl-12 pr-4 rounded-xl',
                'bg-card/50 border border-border/50',
                'text-foreground placeholder:text-muted-foreground',
                'focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50',
                'transition-all duration-200'
              )}
              required
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className={cn(
                'w-full h-12 pl-12 pr-12 rounded-xl',
                'bg-card/50 border border-border/50',
                'text-foreground placeholder:text-muted-foreground',
                'focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50',
                'transition-all duration-200'
              )}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          
          {/* Password Strength */}
          {password && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-3 pt-2"
            >
              <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: strength.width }}
                  className={cn('h-full rounded-full transition-all', strength.color)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {passwordRequirements.map((req) => (
                  <div key={req.label} className="flex items-center gap-2 text-xs">
                    <Check className={cn(
                      'w-3.5 h-3.5',
                      req.regex.test(password) ? 'text-emerald' : 'text-muted-foreground'
                    )} />
                    <span className={cn(
                      req.regex.test(password) ? 'text-foreground' : 'text-muted-foreground'
                    )}>
                      {req.label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Submit Button */}
        <AnimatedButton 
          type="submit" 
          glow 
          className="w-full h-12" 
          disabled={signupMutation.isPending || loginMutation.isPending}
        >
          {signupMutation.isPending || loginMutation.isPending ? (
            <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" />
          ) : (
            <>
              Create Account
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </AnimatedButton>

        {/* Divider */}
        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border/50" />
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 text-sm text-muted-foreground bg-background">
              Or continue with
            </span>
          </div>
        </div>

        {/* Social Login */}
        <AnimatedButton 
          type="button" 
          variant="outline" 
          className="w-full h-12"
        >
          <Github className="w-5 h-5" />
          Continue with GitHub
        </AnimatedButton>
      </form>

      {/* Terms */}
      <p className="text-center text-xs text-muted-foreground mt-6">
        By creating an account, you agree to our{' '}
        <Link href="/terms" className="text-cyan hover:text-cyan/80">Terms</Link>
        {' '}and{' '}
        <Link href="/privacy" className="text-cyan hover:text-cyan/80">Privacy Policy</Link>
      </p>

      {/* Sign In Link */}
      <p className="text-center text-muted-foreground mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-cyan hover:text-cyan/80 transition-colors font-medium">
          Sign in
        </Link>
      </p>
    </motion.div>
  )
}
