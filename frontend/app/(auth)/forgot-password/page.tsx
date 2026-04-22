'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'
import { useForgotPasswordMutation } from '@/src/hooks/api/useAuth'
import { toast } from 'sonner'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const forgotPasswordMutation = useForgotPasswordMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await forgotPasswordMutation.mutateAsync(email)
      setIsSubmitted(true)
    } catch (error: any) {
      toast.error(error?.message ?? 'Failed to send reset instructions')
    }
  }

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald/20 flex items-center justify-center"
        >
          <CheckCircle className="w-10 h-10 text-emerald" />
        </motion.div>
        
        <h2 className="text-2xl lg:text-3xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
          Check Your Email
        </h2>
        <p className="text-muted-foreground mb-8">
          {"We've sent password reset instructions to"}
          <br />
          <span className="text-foreground font-medium">{email}</span>
        </p>
        
        <Link href="/login">
          <AnimatedButton variant="outline" className="w-full h-12">
            <ArrowLeft className="w-5 h-5" />
            Back to Sign In
          </AnimatedButton>
        </Link>
        
        <p className="text-sm text-muted-foreground mt-6">
          {"Didn't receive an email?"}{' '}
          <button 
            onClick={() => setIsSubmitted(false)}
            className="text-cyan hover:text-cyan/80 transition-colors"
          >
            Try again
          </button>
        </p>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
          Forgot Password?
        </h2>
        <p className="text-muted-foreground">
          {"No worries, we'll send you reset instructions"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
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

        {/* Submit Button */}
        <AnimatedButton 
          type="submit" 
          glow 
          className="w-full h-12" 
          disabled={forgotPasswordMutation.isPending}
        >
          {forgotPasswordMutation.isPending ? (
            <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" />
          ) : (
            <>
              Send Reset Link
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </AnimatedButton>
      </form>

      {/* Back Link */}
      <Link 
        href="/login" 
        className="flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground transition-colors mt-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Sign In
      </Link>
    </motion.div>
  )
}
